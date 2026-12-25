/**
 * KUTLA — Faz 35: Kalan 6 Özel Gün Giriş Törenleri Veri ve Sanat Yönetmenliği Tanımları
 *
 * Doğum Günü (Faz 33) ve Yıldönümü / Sevgililer Günü / Anneler Günü (Faz 34)
 * törenlerinden ve OrtamAnimasyonMotoru'ndan tamamen bağımsızdır.
 */

export const FAZ35_TOREN_GUNLERI = Object.freeze([
  'babalarGunu',
  'arkadaslik',
  'mezuniyet',
  'yeniIsBasari',
  'tesekkur',
  'sanaOzel',
]);

export const BABALAR_SURELERI_MS = Object.freeze({
  yildizlarMs: 1450,
  harfYildizMs: 2850,
  isiltiMs: 2150,
  gecisMs: 650,
});
export const BABALAR_TOPLAM_MS =
  BABALAR_SURELERI_MS.yildizlarMs +
  BABALAR_SURELERI_MS.harfYildizMs +
  BABALAR_SURELERI_MS.isiltiMs +
  BABALAR_SURELERI_MS.gecisMs; // 7100 ms

export const ARKADASLIK_SURELERI_MS = Object.freeze({
  kapaliDefterMs: 1150,
  kapakAcilisMs: 1750,
  yakinlasmaAnilarMs: 3700,
  gecisMs: 700,
});
export const ARKADASLIK_TOPLAM_MS =
  ARKADASLIK_SURELERI_MS.kapaliDefterMs +
  ARKADASLIK_SURELERI_MS.kapakAcilisMs +
  ARKADASLIK_SURELERI_MS.yakinlasmaAnilarMs +
  ARKADASLIK_SURELERI_MS.gecisMs; // 7300 ms

export const MEZUNIYET_SURELERI_MS = Object.freeze({
  govdeDalMs: 1650,
  cicekAcilisMs: 2700,
  yaprakDokulmeMs: 2450,
  gecisMs: 700,
});
export const MEZUNIYET_TOPLAM_MS =
  MEZUNIYET_SURELERI_MS.govdeDalMs +
  MEZUNIYET_SURELERI_MS.cicekAcilisMs +
  MEZUNIYET_SURELERI_MS.yaprakDokulmeMs +
  MEZUNIYET_SURELERI_MS.gecisMs; // 7500 ms

export const YENI_IS_SURELERI_MS = Object.freeze({
  kivilcimBaslangicMs: 1300,
  hizliAkisMs: 3150,
  apaydinlikMs: 1750,
  gecisMs: 600,
});
export const YENI_IS_TOPLAM_MS =
  YENI_IS_SURELERI_MS.kivilcimBaslangicMs +
  YENI_IS_SURELERI_MS.hizliAkisMs +
  YENI_IS_SURELERI_MS.apaydinlikMs +
  YENI_IS_SURELERI_MS.gecisMs; // 6800 ms

export const TESEKKUR_SURELERI_MS = Object.freeze({
  kapaliKatMs: 1050,
  yatayAcilisMs: 1200,
  tamAcilisTipografiMs: 4250,
  gecisMs: 700,
});
export const TESEKKUR_TOPLAM_MS =
  TESEKKUR_SURELERI_MS.kapaliKatMs +
  TESEKKUR_SURELERI_MS.yatayAcilisMs +
  TESEKKUR_SURELERI_MS.tamAcilisTipografiMs +
  TESEKKUR_SURELERI_MS.gecisMs; // 7200 ms

export const SANA_OZEL_SURELERI_MS = Object.freeze({
  orionYildizMs: 2100,
  orionCizgiMs: 2500,
  evrenPortalMs: 2200,
  gecisMs: 700,
});
export const SANA_OZEL_TOPLAM_MS =
  SANA_OZEL_SURELERI_MS.orionYildizMs +
  SANA_OZEL_SURELERI_MS.orionCizgiMs +
  SANA_OZEL_SURELERI_MS.evrenPortalMs +
  SANA_OZEL_SURELERI_MS.gecisMs; // 7500 ms

/**
 * 4 onaylı aktif tasarım teması için Faz 35 törenlerine özgü sanat yönetmenliği paletleri.
 */
export const FAZ35_TEMA_STILLERI = Object.freeze({
  minimalist: Object.freeze({
    anahtar: 'minimalist',
    zemin: '#FAF8F5',
    zeminIkincil: '#EFEAE1',
    yaziRenk: '#161615',
    atlaZemin: 'rgba(22, 22, 21, 0.06)',
    atlaKenar: 'rgba(22, 22, 21, 0.24)',
    // Gece sahneleri (Babalar Günü, Yeni İş kıvılcım zemini & Sana Özel)
    geceZemin: '#10100F',
    geceZeminIkincil: '#1D1C1A',
    geceYazi: '#F5EFE3',
    altinAna: '#D8B86A',
    altinParlak: '#FFF4CE',
    // Albüm / Arkadaşlık
    kapakRenk: '#262421',
    kapakKenar: '#BFA77A',
    sayfaRenk: '#FBF9F4',
    sayfaCizgi: '#C9C2B6',
    bantRenk: '#D6CCBA',
    kartVurgu: '#3A3834',
    kartIkincil: '#9C9488',
    // Kiraz Ağacı / Kıvılcım / Teşekkür
    govdeRenk: '#3A342E',
    govdeVurgu: '#635A50',
    cicekAna: '#F4EAE4',
    cicekIc: '#FFFFFF',
    cicekKenar: '#D2A6A0',
    cicekMerkez: '#C49A45',
    yaprakRenk: '#6F7468',
    kivilcimRenkleri: Object.freeze(['#FFF6D6', '#F5D06B', '#D8A33A']),
    notKagit: '#FDFBF7',
    notKat: '#E8E0D1',
    murekkep: '#1A1917',
    murekkepSoluk: 'rgba(26, 25, 23, 0.34)',
  }),
  vintage: Object.freeze({
    anahtar: 'vintage',
    zemin: '#2D060B',
    zeminIkincil: '#4B0910',
    yaziRenk: '#F6E2AD',
    atlaZemin: 'rgba(246, 226, 173, 0.1)',
    atlaKenar: 'rgba(246, 226, 173, 0.38)',
    geceZemin: '#190306',
    geceZeminIkincil: '#32080E',
    geceYazi: '#F6E2AD',
    altinAna: '#E0BA63',
    altinParlak: '#FFF3C4',
    kapakRenk: '#4B0910',
    kapakKenar: '#E0BA63',
    sayfaRenk: '#F7E9D4',
    sayfaCizgi: '#9A7243',
    bantRenk: '#D8B779',
    kartVurgu: '#7A1F2B',
    kartIkincil: '#C8A367',
    govdeRenk: '#4C281F',
    govdeVurgu: '#8D613A',
    cicekAna: '#F4D8CE',
    cicekIc: '#FFF4ED',
    cicekKenar: '#D78E8B',
    cicekMerkez: '#E0BA63',
    yaprakRenk: '#8F8D65',
    kivilcimRenkleri: Object.freeze(['#FFF5D4', '#F3C760', '#DA8D2E']),
    notKagit: '#F6E9D2',
    notKat: '#DFC398',
    murekkep: '#4B0910',
    murekkepSoluk: 'rgba(75, 9, 16, 0.32)',
  }),
  romantik: Object.freeze({
    anahtar: 'romantik',
    zemin: '#F7EDED',
    zeminIkincil: '#FFF9F8',
    yaziRenk: '#5D192B',
    atlaZemin: 'rgba(93, 25, 43, 0.08)',
    atlaKenar: 'rgba(93, 25, 43, 0.28)',
    geceZemin: '#1D0D15',
    geceZeminIkincil: '#351826',
    geceYazi: '#FCEBEF',
    altinAna: '#E5BA7E',
    altinParlak: '#FFF2DC',
    kapakRenk: '#78263B',
    kapakKenar: '#F0C8CF',
    sayfaRenk: '#FFF9F7',
    sayfaCizgi: '#B57482',
    bantRenk: '#E9C3CA',
    kartVurgu: '#9D3B54',
    kartIkincil: '#E2A6B2',
    govdeRenk: '#57333A',
    govdeVurgu: '#86535E',
    cicekAna: '#F9CED8',
    cicekIc: '#FFF3F6',
    cicekKenar: '#D87C95',
    cicekMerkez: '#E8A86B',
    yaprakRenk: '#78967B',
    kivilcimRenkleri: Object.freeze(['#FFF3EB', '#F6C28B', '#E57F97']),
    notKagit: '#FFF9F8',
    notKat: '#EFD5DB',
    murekkep: '#5D192B',
    murekkepSoluk: 'rgba(93, 25, 43, 0.32)',
  }),
  eglenceli: Object.freeze({
    anahtar: 'eglenceli',
    zemin: '#FFDDE8',
    zeminIkincil: '#FFF0F5',
    yaziRenk: '#26101B',
    atlaZemin: 'rgba(38, 16, 27, 0.08)',
    atlaKenar: 'rgba(38, 16, 27, 0.28)',
    geceZemin: '#0F1326',
    geceZeminIkincil: '#1C2444',
    geceYazi: '#FFF5E1',
    altinAna: '#F5C43D',
    altinParlak: '#FFF4B8',
    kapakRenk: '#C2185B',
    kapakKenar: '#FFD54F',
    sayfaRenk: '#FFFDF8',
    sayfaCizgi: '#26101B',
    bantRenk: '#FFD54F',
    kartVurgu: '#FF6B00',
    kartIkincil: '#2D8CFF',
    govdeRenk: '#3E222E',
    govdeVurgu: '#6F4052',
    cicekAna: '#FFB6C8',
    cicekIc: '#FFF3B0',
    cicekKenar: '#FF5E8E',
    cicekMerkez: '#FF8A00',
    yaprakRenk: '#22A861',
    kivilcimRenkleri: Object.freeze(['#FFFBE0', '#FFD447', '#FF7B29']),
    notKagit: '#FFFDF7',
    notKat: '#EFCEFC',
    murekkep: '#26101B',
    murekkepSoluk: 'rgba(38, 16, 27, 0.34)',
  }),
});

export function faz35ToreniTipiGetir(aliciVerisi) {
  const gun = aliciVerisi?.ozelGun;
  if (typeof gun !== 'string') return null;
  return FAZ35_TOREN_GUNLERI.includes(gun) ? gun : null;
}

export function faz35TorenTemasiGetir(tasarimTemasi) {
  if (
    typeof tasarimTemasi === 'string' &&
    Object.prototype.hasOwnProperty.call(FAZ35_TEMA_STILLERI, tasarimTemasi)
  ) {
    return FAZ35_TEMA_STILLERI[tasarimTemasi];
  }
  return FAZ35_TEMA_STILLERI.minimalist;
}
