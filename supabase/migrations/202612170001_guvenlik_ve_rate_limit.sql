-- ============================================================================
-- Dijital Hediye Platformu — Aşama 3.1 Güvenlik ve Atomik Hız Sınırı Geçişi
-- 1. site-yayinla için IP (hash) bazlı kalıcı hız sınırı tablosu
-- 2. site-yayinla ve site-erisim için atomik PostgreSQL RPC fonksiyonları
-- 3. Rate limit tabloları ve SECURITY DEFINER fonksiyonları için sıkı yetkiler
-- ============================================================================

-- 1. Yayınlama başlatma hız sınırlama tablosu (yalnızca SHA-256 hash anahtarı saklanır)
create table if not exists public.yayinlama_denemeleri (
  anahtar text primary key,
  istek_sayisi integer not null default 0,
  pencere_baslangici timestamptz not null default now(),
  kilit_bitis timestamptz,
  guncellenme_tarihi timestamptz not null default now()
);

create index if not exists idx_yayinlama_denemeleri_guncelleme
  on public.yayinlama_denemeleri (guncellenme_tarihi);

-- İstemciden doğrudan tablo erişimini tamamen kapat
alter table public.hediye_siteleri enable row level security;
alter table public.hediye_medyalari enable row level security;
alter table public.erisim_denemeleri enable row level security;
alter table public.yayinlama_denemeleri enable row level security;

revoke all on table public.hediye_siteleri from public, anon, authenticated;
revoke all on table public.hediye_medyalari from public, anon, authenticated;
revoke all on table public.erisim_denemeleri from public, anon, authenticated;
revoke all on table public.yayinlama_denemeleri from public, anon, authenticated;

grant select, insert, update, delete on table
  public.hediye_siteleri,
  public.hediye_medyalari,
  public.erisim_denemeleri,
  public.yayinlama_denemeleri
  to service_role;

-- 2. site-yayinla için atomik IP bazlı hız sınırı kontrolü (varsayılan: 15 dk / 10 istek)
create or replace function public.yayinlama_hiz_siniri_kontrol(
  p_anahtar text,
  p_maks_istek integer default 10,
  p_pencere_saniye integer default 900
)
returns table (
  izinli_mi boolean,
  kalan_saniye integer,
  kalan_hak integer,
  istek_sayisi integer
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_simdi timestamptz := clock_timestamp();
  v_maks integer := greatest(1, coalesce(p_maks_istek, 10));
  v_pencere interval := make_interval(secs => greatest(1, coalesce(p_pencere_saniye, 900)));
  v_kayit public.yayinlama_denemeleri%rowtype;
begin
  if p_anahtar is null or length(trim(p_anahtar)) = 0 then
    raise exception 'Gecersiz hiz siniri anahtari';
  end if;

  insert into public.yayinlama_denemeleri as yd (
    anahtar,
    istek_sayisi,
    pencere_baslangici,
    kilit_bitis,
    guncellenme_tarihi
  )
  values (
    p_anahtar,
    1,
    v_simdi,
    null,
    v_simdi
  )
  on conflict (anahtar) do update set
    istek_sayisi = case
      when yd.kilit_bitis is not null and yd.kilit_bitis > v_simdi then yd.istek_sayisi
      when yd.kilit_bitis is not null and yd.kilit_bitis <= v_simdi then 1
      when v_simdi - yd.pencere_baslangici >= v_pencere then 1
      when yd.istek_sayisi >= v_maks then yd.istek_sayisi
      else yd.istek_sayisi + 1
    end,
    pencere_baslangici = case
      when yd.kilit_bitis is not null and yd.kilit_bitis > v_simdi then yd.pencere_baslangici
      when yd.kilit_bitis is not null and yd.kilit_bitis <= v_simdi then v_simdi
      when v_simdi - yd.pencere_baslangici >= v_pencere then v_simdi
      else yd.pencere_baslangici
    end,
    kilit_bitis = case
      when yd.kilit_bitis is not null and yd.kilit_bitis > v_simdi then yd.kilit_bitis
      when yd.kilit_bitis is not null and yd.kilit_bitis <= v_simdi then null
      when v_simdi - yd.pencere_baslangici >= v_pencere then null
      when yd.istek_sayisi >= v_maks then yd.pencere_baslangici + v_pencere
      else null
    end,
    guncellenme_tarihi = v_simdi
  returning * into v_kayit;

  return query select
    (v_kayit.kilit_bitis is null) as izinli_mi,
    case
      when v_kayit.kilit_bitis is not null and v_kayit.kilit_bitis > v_simdi
        then ceil(extract(epoch from (v_kayit.kilit_bitis - v_simdi)))::integer
      else 0
    end as kalan_saniye,
    case
      when v_kayit.kilit_bitis is not null then 0
      else greatest(0, v_maks - v_kayit.istek_sayisi)::integer
    end as kalan_hak,
    v_kayit.istek_sayisi::integer as istek_sayisi;
end;
$$;

-- 3. site-erisim için atomik deneme rezervasyonu (varsayılan: 15 dk / 5 deneme, 15 dk kilit)
-- Eşzamanlı isteklerde lost-update ve kilit aşımını önler.
create or replace function public.erisim_denemesi_rezerve_et(
  p_anahtar text,
  p_maks_deneme integer default 5,
  p_pencere_saniye integer default 900,
  p_kilit_saniye integer default 900
)
returns table (
  izinli_mi boolean,
  kilitlendi_mi boolean,
  kalan_saniye integer,
  kalan_deneme integer,
  basarisiz_sayisi integer
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_simdi timestamptz := clock_timestamp();
  v_maks integer := greatest(1, coalesce(p_maks_deneme, 5));
  v_pencere interval := make_interval(secs => greatest(1, coalesce(p_pencere_saniye, 900)));
  v_kilit interval := make_interval(secs => greatest(1, coalesce(p_kilit_saniye, 900)));
  v_kayit public.erisim_denemeleri%rowtype;
begin
  if p_anahtar is null or length(trim(p_anahtar)) = 0 then
    raise exception 'Gecersiz erisim deneme anahtari';
  end if;

  insert into public.erisim_denemeleri as ed (
    anahtar,
    basarisiz_sayisi,
    pencere_baslangici,
    kilit_bitis,
    guncellenme_tarihi
  )
  values (
    p_anahtar,
    1,
    v_simdi,
    case when v_maks <= 1 then v_simdi + v_kilit else null end,
    v_simdi
  )
  on conflict (anahtar) do update set
    basarisiz_sayisi = case
      -- Zaten aktif kilit varsa sayacı v_maks + 1'e sabitle (eşzamanlı 6.+ istek reddedilir)
      when ed.kilit_bitis is not null and ed.kilit_bitis > v_simdi then v_maks + 1
      -- Süresi dolmuş kilit veya süresi dolmuş pencere sonrası sıfırla
      when ed.kilit_bitis is not null and ed.kilit_bitis <= v_simdi then 1
      when v_simdi - ed.pencere_baslangici >= v_pencere then 1
      when ed.basarisiz_sayisi >= v_maks then v_maks + 1
      else ed.basarisiz_sayisi + 1
    end,
    pencere_baslangici = case
      when ed.kilit_bitis is not null and ed.kilit_bitis > v_simdi then ed.pencere_baslangici
      when ed.kilit_bitis is not null and ed.kilit_bitis <= v_simdi then v_simdi
      when v_simdi - ed.pencere_baslangici >= v_pencere then v_simdi
      else ed.pencere_baslangici
    end,
    kilit_bitis = case
      when ed.kilit_bitis is not null and ed.kilit_bitis > v_simdi then ed.kilit_bitis
      when ed.kilit_bitis is not null and ed.kilit_bitis <= v_simdi then
        case when v_maks <= 1 then v_simdi + v_kilit else null end
      when v_simdi - ed.pencere_baslangici >= v_pencere then
        case when v_maks <= 1 then v_simdi + v_kilit else null end
      when ed.basarisiz_sayisi + 1 >= v_maks then v_simdi + v_kilit
      else null
    end,
    guncellenme_tarihi = v_simdi
  returning * into v_kayit;

  return query select
    (v_kayit.basarisiz_sayisi <= v_maks) as izinli_mi,
    (v_kayit.kilit_bitis is not null and v_kayit.kilit_bitis > v_simdi) as kilitlendi_mi,
    case
      when v_kayit.kilit_bitis is not null and v_kayit.kilit_bitis > v_simdi
        then ceil(extract(epoch from (v_kayit.kilit_bitis - v_simdi)))::integer
      else 0
    end as kalan_saniye,
    greatest(0, v_maks - v_kayit.basarisiz_sayisi)::integer as kalan_deneme,
    least(v_kayit.basarisiz_sayisi, v_maks)::integer as basarisiz_sayisi;
end;
$$;

revoke all on function public.yayinlama_hiz_siniri_kontrol(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.yayinlama_hiz_siniri_kontrol(text, integer, integer)
  to service_role;

revoke all on function public.erisim_denemesi_rezerve_et(text, integer, integer, integer)
  from public, anon, authenticated;
grant execute on function public.erisim_denemesi_rezerve_et(text, integer, integer, integer)
  to service_role;
