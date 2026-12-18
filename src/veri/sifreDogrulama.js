export const MIN_SIFRE_UZUNLUGU = 6;
export const MAKS_SIFRE_UZUNLUGU = 128;

/**
 * Sunucu tarafındaki şifre kurallarıyla (6-128 karakter ve eşleşme) uyumlu
 * istemci doğrulaması yapar. Şifre hiçbir depolamaya yazılmaz.
 */
export function sifreKurallariniKontrolEt(sifre = '', sifreTekrari = '') {
  const guvenliSifre = typeof sifre === 'string' ? sifre : '';
  const guvenliTekrar = typeof sifreTekrari === 'string' ? sifreTekrari : '';

  const bosluksuzDoluMu = guvenliSifre.trim().length > 0;
  const minUzunlukGecerliMi =
    bosluksuzDoluMu && guvenliSifre.length >= MIN_SIFRE_UZUNLUGU;
  const maksUzunlukGecerliMi = guvenliSifre.length <= MAKS_SIFRE_UZUNLUGU;
  const uzunlukGecerliMi = minUzunlukGecerliMi && maksUzunlukGecerliMi;
  const eslesiyorMu =
    guvenliSifre.length > 0 && guvenliSifre === guvenliTekrar;

  let hataAnahtari = null;
  if (!maksUzunlukGecerliMi) {
    hataAnahtari = 'uyariCokUzun';
  } else if (!minUzunlukGecerliMi || guvenliTekrar.length === 0) {
    hataAnahtari = 'uyariEksik';
  } else if (!eslesiyorMu) {
    hataAnahtari = 'uyariEslesmiyor';
  }

  return {
    minUzunlukGecerliMi,
    maksUzunlukGecerliMi,
    uzunlukGecerliMi,
    eslesiyorMu,
    gecerliMi: hataAnahtari === null,
    hataAnahtari,
  };
}
