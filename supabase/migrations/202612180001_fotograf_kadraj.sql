-- ============================================================================
-- Dijital Hediye Platformu — Fotoğraf Kadraj ve Konumlandırma Sütunu
-- Orijinal fotoğraf dosyasını değiştirmeden odak (odakX, odakY), yakınlaştırma
-- ve kırpma oranı bilgisini medya kaydında saklar. Eski kayıtlar için NULL kalır.
-- ============================================================================

alter table public.hediye_medyalari
  add column if not exists kadraj jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'hediye_medyalari_kadraj_nesne_chk'
  ) then
    alter table public.hediye_medyalari
      add constraint hediye_medyalari_kadraj_nesne_chk
      check (kadraj is null or jsonb_typeof(kadraj) = 'object');
  end if;
end $$;
