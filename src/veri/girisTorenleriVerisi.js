/**
 * KUTLA — Faz 34: Yıldönümü, Sevgililer Günü & Anneler Günü Giriş Törenleri Veri ve Koreografi Tanımları
 *
 * Doğum Günü töreni (Faz 33) ve OrtamAnimasyonMotoru'ndan tamamen bağımsızdır.
 */

export const FAZ34_TOREN_GUNLERI = Object.freeze([
  'yildonumu',
  'sevgililerGunu',
  'annelerGunu',
]);

export const YILDONUMU_SURELERI_MS = Object.freeze({
  kapaliGirisMs: 1350,
  muhurKirilmaMs: 1100,
  mektupAcilmaMs: 4050,
  gecisMs: 700,
});
export const YILDONUMU_TOPLAM_MS =
  YILDONUMU_SURELERI_MS.kapaliGirisMs +
  YILDONUMU_SURELERI_MS.muhurKirilmaMs +
  YILDONUMU_SURELERI_MS.mektupAcilmaMs +
  YILDONUMU_SURELERI_MS.gecisMs; // 7200 ms

export const SEVGILILER_SURELERI_MS = Object.freeze({
  girisMs: 950,
  atisiMs: 4400,
  genislemeMs: 800,
  gecisMs: 650,
});
export const SEVGILILER_TOPLAM_MS =
  SEVGILILER_SURELERI_MS.girisMs +
  SEVGILILER_SURELERI_MS.atisiMs +
  SEVGILILER_SURELERI_MS.genislemeMs +
  SEVGILILER_SURELERI_MS.gecisMs; // 6800 ms

export const ANNELER_SURELERI_MS = Object.freeze({
  goncaMs: 1200,
  disYaprakMs: 1300,
  tamAcilisMs: 3800,
  gecisMs: 700,
});
export const ANNELER_TOPLAM_MS =
  ANNELER_SURELERI_MS.goncaMs +
  ANNELER_SURELERI_MS.disYaprakMs +
  ANNELER_SURELERI_MS.tamAcilisMs +
  ANNELER_SURELERI_MS.gecisMs; // 7000 ms

/**
 * 4 onaylı tasarım teması için törene özgü sanat yönetmenliği paletleri.
 */
export const GIRIS_TOREN_TEMA_STILLERI = Object.freeze({
  minimalist: Object.freeze({
    anahtar: 'minimalist',
    zemin: '#FAF8F5',
    zeminIkincil: '#EFEAE1',
    yaziRenk: '#161615',
    atlaZemin: 'rgba(22, 22, 21, 0.06)',
    atlaKenar: 'rgba(22, 22, 21, 0.24)',
    // Mektup
    zarfKagit: '#FDFBF7',
    zarfIcKagit: '#F2EDE3',
    zarfKapak: '#EAE3D6',
    zarfCizgi: '#1E1D1B',
    muhurRenk: '#3A3834',
    muhurIc: '#EFE9DE',
    mektupMetinVurgu: '#161615',
    // Kalp
    kalpAna: '#1E1D1B',
    kalpIc: '#E8E1D5',
    kalpHalka: 'rgba(30, 29, 27, 0.36)',
    kalpDolguOpaklik: 0.14,
    // Çiçek
    cicekDis: '#F8F4EC',
    cicekIc: '#ECE5D8',
    cicekMerkez: '#3A3834',
    cicekSap: '#4B4E46',
    cicekYaprak: '#A7AB9F',
    kelebekRenk: '#2B2A28',
    kelebekIc: '#8C877E',
    // Ortam yaprak/parçacık
    parcaPalet: Object.freeze(['#1E1D1B', '#5A5751', '#B5ADA0', '#D8D1C5']),
  }),
  vintage: Object.freeze({
    anahtar: 'vintage',
    zemin: '#2D060B',
    zeminIkincil: '#4B0910',
    yaziRenk: '#F6E2AD',
    atlaZemin: 'rgba(246, 226, 173, 0.1)',
    atlaKenar: 'rgba(246, 226, 173, 0.38)',
    // Mektup
    zarfKagit: '#F5E7D3',
    zarfIcKagit: '#FFF7EA',
    zarfKapak: '#E6CFB1',
    zarfCizgi: '#784E14',
    muhurRenk: '#8F1926',
    muhurIc: '#F3DC9F',
    mektupMetinVurgu: '#4B0910',
    // Kalp
    kalpAna: '#A62130',
    kalpIc: '#F3DC9F',
    kalpHalka: 'rgba(243, 220, 159, 0.56)',
    kalpDolguOpaklik: 0.88,
    // Çiçek
    cicekDis: '#E9C3BE',
    cicekIc: '#F7E7D5',
    cicekMerkez: '#D4A44A',
    cicekSap: '#7E8460',
    cicekYaprak: '#9AA178',
    kelebekRenk: '#F3DC9F',
    kelebekIc: '#D4A44A',
    parcaPalet: Object.freeze(['#F3DC9F', '#D4A44A', '#E8C2BC', '#FAF0DC']),
  }),
  romantik: Object.freeze({
    anahtar: 'romantik',
    zemin: '#FBF7F2',
    zeminIkincil: '#F5DFDD',
    yaziRenk: '#4B0910',
    atlaZemin: 'rgba(120, 38, 59, 0.07)',
    atlaKenar: 'rgba(120, 38, 59, 0.28)',
    // Mektup
    zarfKagit: '#F9ECE9',
    zarfIcKagit: '#FFF9F7',
    zarfKapak: '#F0D5D5',
    zarfCizgi: '#78263B',
    muhurRenk: '#78263B',
    muhurIc: '#F6DCE0',
    mektupMetinVurgu: '#4B0910',
    // Kalp
    kalpAna: '#9E2A43',
    kalpIc: '#F2C6CE',
    kalpHalka: 'rgba(168, 56, 80, 0.44)',
    kalpDolguOpaklik: 0.8,
    // Çiçek
    cicekDis: '#E8A5B2',
    cicekIc: '#F7D7DC',
    cicekMerkez: '#C9924A',
    cicekSap: '#6E8870',
    cicekYaprak: '#8AA488',
    kelebekRenk: '#A83850',
    kelebekIc: '#E8C4A2',
    parcaPalet: Object.freeze(['#78263B', '#A83850', '#D98C98', '#E5C39C']),
  }),
  eglenceli: Object.freeze({
    anahtar: 'eglenceli',
    zemin: '#FFD4E2',
    zeminIkincil: '#FFF0F5',
    yaziRenk: '#26101B',
    atlaZemin: 'rgba(38, 16, 27, 0.08)',
    atlaKenar: 'rgba(38, 16, 27, 0.28)',
    // Mektup
    zarfKagit: '#FFF7EA',
    zarfIcKagit: '#D7B4E8',
    zarfKapak: '#FF6B00',
    zarfCizgi: '#26101B',
    muhurRenk: '#C2185B',
    muhurIc: '#FFD54F',
    mektupMetinVurgu: '#26101B',
    // Kalp
    kalpAna: '#C2185B',
    kalpIc: '#FF6B00',
    kalpHalka: 'rgba(45, 140, 255, 0.56)',
    kalpDolguOpaklik: 0.94,
    // Çiçek
    cicekDis: '#FF6B00',
    cicekIc: '#D7B4E8',
    cicekMerkez: '#FFD54F',
    cicekSap: '#22A861',
    cicekYaprak: '#2ECC71',
    kelebekRenk: '#2D8CFF',
    kelebekIc: '#FFD54F',
    parcaPalet: Object.freeze(['#FF6B00', '#C2185B', '#2D8CFF', '#E8B838', '#22A861']),
  }),
});

/**
 * Doğrulama sonrası Faz 34 törenlerinden birinin gösterilip gösterilmeyeceğini döner.
 * (`dogumGunu` kendi Faz 33 bileşeniyle ayrı işlenir; diğer 6 özel gün `null` döner.)
 */
export function girisToreniTipiGetir(aliciVerisi) {
  const gun = aliciVerisi?.ozelGun;
  if (typeof gun !== 'string') return null;
  return FAZ34_TOREN_GUNLERI.includes(gun) ? gun : null;
}

export function girisTorenTemasiGetir(tasarimTemasi) {
  if (
    typeof tasarimTemasi === 'string' &&
    Object.prototype.hasOwnProperty.call(
      GIRIS_TOREN_TEMA_STILLERI,
      tasarimTemasi
    )
  ) {
    return GIRIS_TOREN_TEMA_STILLERI[tasarimTemasi];
  }
  return GIRIS_TOREN_TEMA_STILLERI.minimalist;
}
