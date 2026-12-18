-- ============================================================================
-- Dijital Hediye Platformu — Aşama 4: Şablon Metadata ve Slot Kalıcılığı
-- Mevcut yayınlanmış siteler ve medya kayıtları için tamamen geriye dönük
-- uyumludur; tüm yeni sütunlar varsayılan olarak NULL kalır.
-- ============================================================================

-- 1. hediye_siteleri: şablon kimliği, sürüm ve semantik slot metinleri
alter table public.hediye_siteleri
  add column if not exists sablon_id text,
  add column if not exists sablon_surumu integer,
  add column if not exists slot_metinleri jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'hediye_siteleri_sablon_id_uzunluk_chk'
  ) then
    alter table public.hediye_siteleri
      add constraint hediye_siteleri_sablon_id_uzunluk_chk
      check (sablon_id is null or length(trim(sablon_id)) between 3 and 80);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'hediye_siteleri_sablon_surumu_chk'
  ) then
    alter table public.hediye_siteleri
      add constraint hediye_siteleri_sablon_surumu_chk
      check (sablon_surumu is null or sablon_surumu >= 1);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'hediye_siteleri_slot_metinleri_nesne_chk'
  ) then
    alter table public.hediye_siteleri
      add constraint hediye_siteleri_slot_metinleri_nesne_chk
      check (slot_metinleri is null or jsonb_typeof(slot_metinleri) = 'object');
  end if;
end $$;

-- 2. hediye_medyalari: medya öğesinin ait olduğu semantik slot kimliği
alter table public.hediye_medyalari
  add column if not exists slot_id text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'hediye_medyalari_slot_id_bicim_chk'
  ) then
    alter table public.hediye_medyalari
      add constraint hediye_medyalari_slot_id_bicim_chk
      check (slot_id is null or slot_id ~ '^[a-z0-9_]{2,48}$');
  end if;
end $$;

create unique index if not exists idx_hediye_medyalari_site_slot_id
  on public.hediye_medyalari (site_id, slot_id)
  where slot_id is not null;
