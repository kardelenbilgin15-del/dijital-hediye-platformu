-- ============================================================================
-- Dijital Hediye Platformu — Supabase Veritabanı Şeması, RLS ve Private Storage
-- Ücretsiz Plan (Free Tier) sınırları ve güvenlik ilkeleriyle uyumludur.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Yayınlanan kişisel hediye web siteleri
create table if not exists public.hediye_siteleri (
  id uuid primary key default gen_random_uuid(),
  site_kodu text not null unique,
  ozel_gun text not null,
  tasarim_temasi text not null,
  kisisel_bilgiler jsonb not null default '{}'::jsonb,
  ek_bolumler jsonb not null default '[]'::jsonb,
  sifre_ozeti text not null,
  sifre_tuzu text not null,
  yayinlama_anahtari_ozeti text,
  durum text not null default 'hazirlaniyor'
    check (durum in ('hazirlaniyor', 'yayinda')),
  olusturulma_tarihi timestamptz not null default now(),
  yayinlanma_tarihi timestamptz
);

create index if not exists idx_hediye_siteleri_kod_durum
  on public.hediye_siteleri (site_kodu, durum);

-- 2. Sitelere ait fotoğraf ve video medya kayıtları
create table if not exists public.hediye_medyalari (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.hediye_siteleri(id) on delete cascade,
  tur text not null check (tur in ('fotograf', 'video')),
  dosya_yolu text not null unique,
  dosya_adi text not null,
  mime_turu text not null,
  boyut bigint not null check (boyut > 0 and boyut <= 52428800),
  sira integer not null default 0,
  olusturulma_tarihi timestamptz not null default now()
);

create index if not exists idx_hediye_medyalari_site_sira
  on public.hediye_medyalari (site_id, sira);

-- 3. Hatalı şifre denemelerine karşı kalıcı hız sınırlama tablosu
create table if not exists public.erisim_denemeleri (
  anahtar text primary key,
  basarisiz_sayisi integer not null default 0,
  pencere_baslangici timestamptz not null default now(),
  kilit_bitis timestamptz,
  guncellenme_tarihi timestamptz not null default now()
);

create index if not exists idx_erisim_denemeleri_guncelleme
  on public.erisim_denemeleri (guncellenme_tarihi);

-- ============================================================================
-- Row Level Security (RLS) Politikaları
-- İstemciden (anon / authenticated) doğrudan tablo erişimi tamamen kapalıdır.
-- Tüm işlemler yalnızca Edge Functions içindeki service_role yetkisiyle yapılır.
-- ============================================================================

alter table public.hediye_siteleri enable row level security;
alter table public.hediye_medyalari enable row level security;
alter table public.erisim_denemeleri enable row level security;

revoke all on table public.hediye_siteleri from anon, authenticated;
revoke all on table public.hediye_medyalari from anon, authenticated;
revoke all on table public.erisim_denemeleri from anon, authenticated;

-- ============================================================================
-- Özel Medya Depolama Alanı (Private Bucket)
-- Herkese açık erişim kapalıdır (public = false).
-- Free Plan sınırı gereği dosya başı maksimum 50 MB (52.428.800 bayt) uygulanır.
-- ============================================================================

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'hediye-medyalari',
  'hediye-medyalari',
  false,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
