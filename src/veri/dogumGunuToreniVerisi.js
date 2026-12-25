/**
 * KUTLA — Faz 33: Doğum Günü Dilek & Mum Üfleme Giriş Töreni Sabitleri
 *
 * Ortam animasyon motorundan bağımsızdır; yalnızca alıcı şifre doğrulamasının
 * başarıyla tamamlandığı ve özel günün `dogumGunu` olduğu durumlarda çalışır.
 */

export const TOREN_ASAMALARI = Object.freeze({
  PASTA_GIRIS: 'pasta_giris',
  GERI_SAYIM: 'geri_sayim',
  MUM_SONME: 'mum_sonme',
  SAYFA_ACILIS: 'sayfa_acilis',
});

export const TOREN_SURELERI_MS = Object.freeze({
  dilekMs: 3000,
  geriSayimSaniye: 5,
  saniyeAdimMs: 1000,
  uflemeMs: 1200,
  kapanisGecisMs: 650,
});

export const TOREN_TOPLAM_SURE_MS =
  TOREN_SURELERI_MS.dilekMs +
  TOREN_SURELERI_MS.geriSayimSaniye * TOREN_SURELERI_MS.saniyeAdimMs +
  TOREN_SURELERI_MS.uflemeMs +
  TOREN_SURELERI_MS.kapanisGecisMs;

export const TOREN_TEMA_STILLERI = Object.freeze({
  minimalist: Object.freeze({
    anahtar: 'minimalist',
    zemin: '#FAF8F5',
    zeminVurgu: '#F2EEE7',
    baslikRenk: '#161615',
    ikincilYaziRenk: '#5C5852',
    pastaKrema: '#FDFBF7',
    pastaAra: '#ECE6DC',
    pastaTaban: '#DFD8CC',
    pastaCizgi: '#1E1D1B',
    standRenk: '#2B2A28',
    mumRenk: '#EFE9DD',
    mumDetay: '#1E1D1B',
    alevDis: '#E69A3A',
    alevIc: '#FFF4C8',
    dumanRenk: 'rgba(62, 58, 52, 0.48)',
    konfetiPalet: Object.freeze(['#161615', '#6B6760', '#B9B1A3', '#DCD5C9']),
  }),
  vintage: Object.freeze({
    anahtar: 'vintage',
    zemin: '#32060B',
    zeminVurgu: '#4B0910',
    baslikRenk: '#F6E2AD',
    ikincilYaziRenk: '#E8C9C3',
    pastaKrema: '#F7EAD9',
    pastaAra: '#DFB6B2',
    pastaTaban: '#C99692',
    pastaCizgi: '#784E14',
    standRenk: '#C9983B',
    mumRenk: '#FAF0DC',
    mumDetay: '#D4A44A',
    alevDis: '#F0A432',
    alevIc: '#FFF6CE',
    dumanRenk: 'rgba(246, 226, 173, 0.5)',
    konfetiPalet: Object.freeze(['#F3DC9F', '#D4A44A', '#E8C2BC', '#FAF0DC']),
  }),
  romantik: Object.freeze({
    anahtar: 'romantik',
    zemin: '#FBF7F2',
    zeminVurgu: '#F5E4E2',
    baslikRenk: '#4B0910',
    ikincilYaziRenk: '#8E3A50',
    pastaKrema: '#FFF8F5',
    pastaAra: '#F3D1D7',
    pastaTaban: '#E6B7C0',
    pastaCizgi: '#78263B',
    standRenk: '#DFC5BB',
    mumRenk: '#FAF1EC',
    mumDetay: '#A83850',
    alevDis: '#F09D38',
    alevIc: '#FFF5CA',
    dumanRenk: 'rgba(120, 38, 59, 0.42)',
    konfetiPalet: Object.freeze(['#78263B', '#A83850', '#D98C98', '#E5C39C']),
  }),
  eglenceli: Object.freeze({
    anahtar: 'eglenceli',
    zemin: '#FFC7DA',
    zeminVurgu: '#FFE6EE',
    baslikRenk: '#26101B',
    ikincilYaziRenk: '#C2185B',
    pastaKrema: '#FFF8EE',
    pastaAra: '#D7B4E8',
    pastaTaban: '#FF6B00',
    pastaCizgi: '#26101B',
    standRenk: '#2D8CFF',
    mumRenk: '#FFD54F',
    mumDetay: '#C2185B',
    alevDis: '#FF7A1A',
    alevIc: '#FFF4B8',
    dumanRenk: 'rgba(38, 16, 27, 0.42)',
    konfetiPalet: Object.freeze([
      '#FF6B00',
      '#C2185B',
      '#2D8CFF',
      '#E8B838',
      '#22A861',
    ]),
  }),
});

/**
 * Verilen alıcı oturum verisi için Doğum Günü dilek ve mum üfleme töreninin
 * gösterilip gösterilmeyeceğini belirler.
 */
export function dogumGunuToreniGerekliMi(aliciVerisi) {
  return Boolean(
    aliciVerisi &&
      typeof aliciVerisi === 'object' &&
      aliciVerisi.ozelGun === 'dogumGunu'
  );
}

/**
 * Temaya göre tören görsel stil profilini çözer; eski veya bilinmeyen temalarda
 * zarif Minimalist nötr profile güvenli geri dönüş yapar.
 */
export function torenTemasiGetir(tasarimTemasi) {
  if (
    typeof tasarimTemasi === 'string' &&
    Object.prototype.hasOwnProperty.call(TOREN_TEMA_STILLERI, tasarimTemasi)
  ) {
    return TOREN_TEMA_STILLERI[tasarimTemasi];
  }
  return TOREN_TEMA_STILLERI.minimalist;
}
