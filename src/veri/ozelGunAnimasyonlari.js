import { ozelGunlerVerisi } from './ozelGunlerVerisi.js';
import { aktifTasarimTemalari } from './tasarimTemalariVerisi.js';

/**
 * KUTLA — Özel Güne Özgü Ortam Animasyonu Konfigürasyonu ve Çözümleme Motoru
 *
 * Temel ilke:
 * "Özel gün NEYİN nasıl hareket edeceğini belirler. Tasarım teması ise BUNUN nasıl görüneceğini belirler."
 */

export const GECERLI_ANIMASYON_GUNLERI = Object.freeze(
  ozelGunlerVerisi.map((gun) => gun.anahtar)
);

export const AKTIF_ANIMASYON_TEMALARI = Object.freeze(
  aktifTasarimTemalari.map((tema) => tema.anahtar)
);

const GUN_SETI = new Set(GECERLI_ANIMASYON_GUNLERI);
const TEMA_SETI = new Set(AKTIF_ANIMASYON_TEMALARI);

export const ANIMASYON_KONUMLARI = Object.freeze([
  'acilis',
  'baslikCevresi',
  'galeri',
  'mesaj',
  'kapanis',
]);

const KONUM_SETI = new Set(ANIMASYON_KONUMLARI);

/**
 * 10 kanonik özel günün hareket koreografileri ve bölüm ritimleri.
 */
export const OZEL_GUN_ANIMASYON_KONSEPTLERI = Object.freeze({
  dogumGunu: Object.freeze({
    anahtar: 'dogumGunu',
    konseptId: 'kutlamaKonfeti',
    duygu: 'Kutlama ve neşe — belirgin konfeti yağmuru, kutlama patlamaları ve parıldayan yıldızlar',
    hareketTurleri: Object.freeze(['confetiYagmur', 'yildizParilti', 'isikParlamasi', 'miniPatlama']),
    tetiklemeTuru: 'karma',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['confetiYagmur', 'yildizParilti', 'miniPatlama'],
      baslikCevresi: ['miniPatlama', 'isikParlamasi', 'confetiYagmur'],
      galeri: ['confetiYagmur', 'yildizParilti', 'confetiYagmur'],
      mesaj: ['isikParlamasi', 'yildizParilti', 'confetiYagmur'],
      kapanis: ['confetiYagmur', 'miniPatlama', 'yildizParilti'],
    }),
  }),
  yildonumu: Object.freeze({
    anahtar: 'yildonumu',
    konseptId: 'romantikYaprakAnilar',
    duygu: 'Romantizm ve anılar — zarifçe süzülen gül yaprakları, çizilen kalp hatları ve süpüren yansımalar',
    hareketTurleri: Object.freeze(['yaprakSuzulme', 'kalpCizim', 'isikYansimasi']),
    tetiklemeTuru: 'karma',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['yaprakSuzulme', 'isikYansimasi', 'yaprakSuzulme'],
      baslikCevresi: ['kalpCizim', 'isikYansimasi', 'yaprakSuzulme'],
      galeri: ['yaprakSuzulme', 'yaprakSuzulme', 'isikYansimasi'],
      mesaj: ['kalpCizim', 'yaprakSuzulme', 'isikYansimasi'],
      kapanis: ['yaprakSuzulme', 'kalpCizim', 'isikYansimasi'],
    }),
  }),
  sevgililerGunu: Object.freeze({
    anahtar: 'sevgililerGunu',
    konseptId: 'askYukselis',
    duygu: 'Aşk — farklı derinliklerden yükselen kalpler, odak kalp vurguları, ışık izleri ve yumuşak silüetler',
    hareketTurleri: Object.freeze(['kalpYukselis', 'kalpNabiz', 'isikIzi', 'siluetBelirme']),
    tetiklemeTuru: 'surekliVeAralikli',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['kalpYukselis', 'isikIzi', 'kalpNabiz'],
      baslikCevresi: ['kalpNabiz', 'siluetBelirme', 'kalpYukselis'],
      galeri: ['kalpYukselis', 'isikIzi', 'kalpYukselis'],
      mesaj: ['kalpNabiz', 'isikIzi', 'siluetBelirme'],
      kapanis: ['kalpYukselis', 'kalpNabiz', 'isikIzi'],
    }),
  }),
  annelerGunu: Object.freeze({
    anahtar: 'annelerGunu',
    konseptId: 'zarifCicekVeKelebek',
    duygu: 'Şefkat ve zarafet — katmanlı açılan çiçekler, kanat çırpan kelebekler ve dönen yapraklar',
    hareketTurleri: Object.freeze(['yaprakDonus', 'kelebekUcusu', 'cicekAcilisi', 'yumusakIsik']),
    tetiklemeTuru: 'karma',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['kelebekUcusu', 'yaprakDonus', 'cicekAcilisi'],
      baslikCevresi: ['cicekAcilisi', 'yumusakIsik', 'yaprakDonus'],
      galeri: ['yaprakDonus', 'kelebekUcusu', 'yaprakDonus'],
      mesaj: ['cicekAcilisi', 'yumusakIsik', 'kelebekUcusu'],
      kapanis: ['kelebekUcusu', 'cicekAcilisi', 'yaprakDonus'],
    }),
  }),
  babalarGunu: Object.freeze({
    anahtar: 'babalarGunu',
    konseptId: 'gucluGeometri',
    duygu: 'Güç ve güven — sırayla çizilen güçlü geometrik hatlar, metalik ışık şeritleri ve yapısal parçacıklar',
    hareketTurleri: Object.freeze(['cizgiCizim', 'metalikSerit', 'parcacikSuzulme']),
    tetiklemeTuru: 'tetiklenenAgirlikli',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['cizgiCizim', 'metalikSerit', 'parcacikSuzulme'],
      baslikCevresi: ['cizgiCizim', 'metalikSerit', 'cizgiCizim'],
      galeri: ['metalikSerit', 'parcacikSuzulme', 'cizgiCizim'],
      mesaj: ['cizgiCizim', 'metalikSerit', 'parcacikSuzulme'],
      kapanis: ['cizgiCizim', 'metalikSerit', 'parcacikSuzulme'],
    }),
  }),
  arkadaslik: Object.freeze({
    anahtar: 'arkadaslik',
    konseptId: 'neseliKaralamaVePatlama',
    duygu: 'Eğlence ve samimiyet — oyunbaz el çizimi yıldızlar, çok yönlü neşeli şekiller ve enerjik patlamalar',
    hareketTurleri: Object.freeze(['karalamaSalinim', 'cokYonluSuzulme', 'miniPatlama', 'oyunbazCizgi']),
    tetiklemeTuru: 'karma',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['karalamaSalinim', 'miniPatlama', 'cokYonluSuzulme'],
      baslikCevresi: ['oyunbazCizgi', 'miniPatlama', 'karalamaSalinim'],
      galeri: ['cokYonluSuzulme', 'karalamaSalinim', 'miniPatlama'],
      mesaj: ['oyunbazCizgi', 'karalamaSalinim', 'cokYonluSuzulme'],
      kapanis: ['miniPatlama', 'cokYonluSuzulme', 'karalamaSalinim'],
    }),
  }),
  mezuniyet: Object.freeze({
    anahtar: 'mezuniyet',
    konseptId: 'basariYukselisi',
    duygu: 'Başarı ve yeni başlangıçlar — akıcı kurdele/diploma hatları, yükselen ışıklar ve kutlama yıldızları',
    hareketTurleri: Object.freeze(['parcacikYukselis', 'kurdeleCizim', 'kutlamaKonfetiHafif', 'yildizBelirme']),
    tetiklemeTuru: 'karma',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['kurdeleCizim', 'parcacikYukselis', 'yildizBelirme'],
      baslikCevresi: ['kurdeleCizim', 'yildizBelirme', 'parcacikYukselis'],
      galeri: ['kutlamaKonfetiHafif', 'parcacikYukselis', 'yildizBelirme'],
      mesaj: ['kurdeleCizim', 'parcacikYukselis', 'yildizBelirme'],
      kapanis: ['parcacikYukselis', 'kutlamaKonfetiHafif', 'kurdeleCizim'],
    }),
  }),
  yeniIsBasari: Object.freeze({
    anahtar: 'yeniIsBasari',
    konseptId: 'altinIlerleme',
    duygu: 'İlerleme ve başarı — tabandan kararlılıkla yükselen altın ışıklar, yukarı izler ve başlık vurguları',
    hareketTurleri: Object.freeze(['altinYukselis', 'yukariIzi', 'hafifParlama', 'baslikVurguPariltisi']),
    tetiklemeTuru: 'karma',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['yukariIzi', 'altinYukselis', 'hafifParlama'],
      baslikCevresi: ['baslikVurguPariltisi', 'yukariIzi', 'hafifParlama'],
      galeri: ['altinYukselis', 'yukariIzi', 'altinYukselis'],
      mesaj: ['baslikVurguPariltisi', 'yukariIzi', 'hafifParlama'],
      kapanis: ['altinYukselis', 'yukariIzi', 'hafifParlama'],
    }),
  }),
  tesekkur: Object.freeze({
    anahtar: 'tesekkur',
    konseptId: 'minnetElYazisi',
    duygu: 'Minnet ve sıcaklık — el yazısı akışı çizen hatlar, açılan zarif çiçekler ve süzülen yapraklar',
    hareketTurleri: Object.freeze(['elYazisiCizim', 'cicekAcilisi', 'yaprakSuzulme', 'metinHalesi']),
    tetiklemeTuru: 'karma',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['elYazisiCizim', 'yaprakSuzulme', 'metinHalesi'],
      baslikCevresi: ['elYazisiCizim', 'cicekAcilisi', 'metinHalesi'],
      galeri: ['yaprakSuzulme', 'cicekAcilisi', 'yaprakSuzulme'],
      mesaj: ['elYazisiCizim', 'cicekAcilisi', 'metinHalesi'],
      kapanis: ['cicekAcilisi', 'yaprakSuzulme', 'elYazisiCizim'],
    }),
  }),
  sanaOzel: Object.freeze({
    anahtar: 'sanaOzel',
    konseptId: 'yildizTozuKesif',
    duygu: 'Sürpriz ve keşif — belirgin yıldız tozu, bağlanan takımyıldızları, genişleyen halkalar ve parıltılar',
    hareketTurleri: Object.freeze(['yildizTozu', 'takimyildizBaglanti', 'isikHalkasi', 'surprizParilti']),
    tetiklemeTuru: 'karma',
    yerlesimAgirliklari: Object.freeze({
      acilis: ['takimyildizBaglanti', 'yildizTozu', 'isikHalkasi'],
      baslikCevresi: ['takimyildizBaglanti', 'isikHalkasi', 'surprizParilti'],
      galeri: ['yildizTozu', 'isikHalkasi', 'surprizParilti'],
      mesaj: ['takimyildizBaglanti', 'yildizTozu', 'isikHalkasi'],
      kapanis: ['yildizTozu', 'takimyildizBaglanti', 'surprizParilti'],
    }),
  }),
});

/**
 * 4 aktif temanın görsel dil profilleri.
 * Her tema rafine çizgi ağırlığı, özgün illüstrasyon dili ve bölüm kontrastı taşır.
 */
export const TEMA_ANIMASYON_GORUNUMLERI = Object.freeze({
  minimalist: Object.freeze({
    anahtar: 'minimalist',
    bicimAilesi: 'ince_cizgi',
    etiket: 'İnce Çizgi ve Editoryal Sadelik',
    renkPaleti: Object.freeze(['#161615', '#32312E', '#52504B', '#6B6760']),
    acilisRenkPaleti: null,
    pariltiRengi: 'rgba(22, 22, 21, 0.24)',
    cizgiKalinligi: 1.25,
    dolguOpakligi: 0.42,
    opaklikTavan: 0.68,
    sureCarpani: 1.26,
    yogunlukOrani: 0.72,
    olcekCarpani: 1.04,
  }),
  vintage: Object.freeze({
    anahtar: 'vintage',
    bicimAilesi: 'barok_altin',
    etiket: 'Gravür Estetiği & Rokoko Altın Varak',
    renkPaleti: Object.freeze(['#F3DC9F', '#D4A44A', '#E8C2BC', '#FAF0DC']),
    acilisRenkPaleti: Object.freeze(['#4B0910', '#6E4A16', '#7A2029', '#5A3B12']),
    pariltiRengi: 'rgba(243, 220, 159, 0.45)',
    cizgiKalinligi: 1.3,
    dolguOpakligi: 0.76,
    opaklikTavan: 0.86,
    sureCarpani: 1.12,
    yogunlukOrani: 0.88,
    olcekCarpani: 1.14,
  }),
  romantik: Object.freeze({
    anahtar: 'romantik',
    bicimAilesi: 'suluboya_organik',
    etiket: 'Suluboya Katmanlı Silüet ve Organik Zarafet',
    renkPaleti: Object.freeze(['#78263B', '#A83850', '#C96D7D', '#C9924A']),
    acilisRenkPaleti: Object.freeze(['#78263B', '#922F47', '#6B2133', '#B4603C']),
    kapanisRenkPaleti: Object.freeze(['#F5DCE0', '#EED3B3', '#E6B2BC', '#F0C8CE']),
    kapanisIkincilPaleti: Object.freeze(['#8E3A50', '#9E5668', '#7D3246', '#9C6A4A']),
    pariltiRengi: 'rgba(168, 56, 80, 0.32)',
    cizgiKalinligi: 1.35,
    dolguOpakligi: 0.72,
    opaklikTavan: 0.82,
    sureCarpani: 1.08,
    yogunlukOrani: 0.88,
    olcekCarpani: 1.12,
  }),
  eglenceli: Object.freeze({
    anahtar: 'eglenceli',
    bicimAilesi: 'editoryal_pop',
    etiket: 'Heykelsi Kağıt Kesim & Editoryal Grafik',
    renkPaleti: Object.freeze(['#FF6B00', '#C2185B', '#2D8CFF', '#E8B838', '#22A861']),
    turuncuZeminPaleti: Object.freeze(['#FFF8E7', '#FFD54F', '#2D8CFF', '#26101B', '#D7B4E8']),
    pariltiRengi: 'rgba(232, 184, 56, 0.44)',
    cizgiKalinligi: 1.75,
    dolguOpakligi: 0.88,
    opaklikTavan: 0.92,
    sureCarpani: 0.88,
    yogunlukOrani: 1.0,
    olcekCarpani: 1.18,
  }),
});

/**
 * Her bölümde başlık, metin ve medya kadrajlarını boş bırakıp dış kenar ve
 * nefes alma alanlarına oturan, 3 derinlik katmanlı ('arka' | 'orta' | 'odak') koordinat planı.
 * 'yatayIzin': geniş yatay ('serit') süslemelerin yalnızca kenarlara taşmadan sığacağı slotları işaretler.
 */
const KONUM_SLOT_KOORDINATLARI = Object.freeze({
  acilis: Object.freeze([
    { x: 4, y: 22, olcek: 1.16, aci: -12, derinlik: 'odak', oncelik: 'ana', yonCarpan: 1, yatayIzin: false },
    { x: 95, y: 18, olcek: 1.02, aci: 14, derinlik: 'orta', oncelik: 'ana', yonCarpan: -1, yatayIzin: false },
    { x: 95, y: 42, olcek: 1.1, aci: -8, derinlik: 'orta', oncelik: 'ana', yonCarpan: 1, yatayIzin: false },
    { x: 4, y: 78, olcek: 0.82, aci: 10, derinlik: 'arka', oncelik: 'ana', yonCarpan: -1, yatayIzin: false },
    { x: 8, y: 6, olcek: 0.88, aci: 4, derinlik: 'arka', oncelik: 'ikincil', yonCarpan: 1, yatayIzin: true },
    { x: 90, y: 6, olcek: 0.94, aci: -6, derinlik: 'orta', oncelik: 'ikincil', yonCarpan: -1, yatayIzin: true },
  ]),
  baslikCevresi: Object.freeze([
    { x: 94, y: 11, olcek: 1.18, aci: 10, derinlik: 'odak', oncelik: 'ana', yonCarpan: -1, yatayIzin: false },
    { x: 4, y: 66, olcek: 1.02, aci: -10, derinlik: 'orta', oncelik: 'ana', yonCarpan: 1, yatayIzin: false },
    { x: 95, y: 78, olcek: 1.12, aci: -12, derinlik: 'odak', oncelik: 'ana', yonCarpan: 1, yatayIzin: false },
    { x: 5, y: 90, olcek: 0.86, aci: 8, derinlik: 'arka', oncelik: 'ana', yonCarpan: -1, yatayIzin: true },
    { x: 88, y: 5, olcek: 0.88, aci: -5, derinlik: 'arka', oncelik: 'ikincil', yonCarpan: 1, yatayIzin: true },
    { x: 92, y: 94, olcek: 0.84, aci: 3, derinlik: 'arka', oncelik: 'ikincil', yonCarpan: -1, yatayIzin: true },
  ]),
  galeri: Object.freeze([
    { x: 4, y: 18, olcek: 1.08, aci: -12, derinlik: 'orta', oncelik: 'ana', yonCarpan: 1, yatayIzin: false },
    { x: 96, y: 22, olcek: 1.2, aci: 12, derinlik: 'odak', oncelik: 'ana', yonCarpan: -1, yatayIzin: false },
    { x: 4, y: 60, olcek: 0.98, aci: 9, derinlik: 'orta', oncelik: 'ana', yonCarpan: -1, yatayIzin: false },
    { x: 96, y: 66, olcek: 0.84, aci: -9, derinlik: 'arka', oncelik: 'ana', yonCarpan: 1, yatayIzin: false },
    { x: 5, y: 92, olcek: 0.98, aci: 10, derinlik: 'orta', oncelik: 'ikincil', yonCarpan: 1, yatayIzin: true },
    { x: 96, y: 90, olcek: 0.9, aci: -12, derinlik: 'arka', oncelik: 'ikincil', yonCarpan: -1, yatayIzin: true },
    { x: 8, y: 5, olcek: 0.88, aci: 3, derinlik: 'orta', oncelik: 'ikincil', yonCarpan: 1, yatayIzin: true },
  ]),
  mesaj: Object.freeze([
    { x: 4, y: 24, olcek: 1.16, aci: -10, derinlik: 'odak', oncelik: 'ana', yonCarpan: 1, yatayIzin: false },
    { x: 96, y: 24, olcek: 1.04, aci: 12, derinlik: 'orta', oncelik: 'ana', yonCarpan: -1, yatayIzin: false },
    { x: 5, y: 86, olcek: 0.98, aci: 8, derinlik: 'orta', oncelik: 'ana', yonCarpan: -1, yatayIzin: true },
    { x: 95, y: 84, olcek: 1.14, aci: -10, derinlik: 'odak', oncelik: 'ana', yonCarpan: 1, yatayIzin: true },
    { x: 6, y: 9, olcek: 0.82, aci: 4, derinlik: 'arka', oncelik: 'ikincil', yonCarpan: 1, yatayIzin: true },
    { x: 94, y: 92, olcek: 0.84, aci: -4, derinlik: 'arka', oncelik: 'ikincil', yonCarpan: -1, yatayIzin: true },
  ]),
  kapanis: Object.freeze([
    { x: 5, y: 18, olcek: 1.18, aci: -12, derinlik: 'odak', oncelik: 'ana', yonCarpan: 1, yatayIzin: false },
    { x: 95, y: 20, olcek: 1.08, aci: 13, derinlik: 'orta', oncelik: 'ana', yonCarpan: -1, yatayIzin: false },
    { x: 6, y: 82, olcek: 1.0, aci: 9, derinlik: 'orta', oncelik: 'ana', yonCarpan: -1, yatayIzin: true },
    { x: 94, y: 80, olcek: 1.16, aci: -10, derinlik: 'odak', oncelik: 'ana', yonCarpan: 1, yatayIzin: true },
    { x: 10, y: 7, olcek: 0.86, aci: 6, derinlik: 'arka', oncelik: 'ikincil', yonCarpan: 1, yatayIzin: true },
    { x: 90, y: 7, olcek: 0.88, aci: -8, derinlik: 'arka', oncelik: 'ikincil', yonCarpan: -1, yatayIzin: true },
    { x: 50, y: 6, olcek: 0.94, aci: 0, derinlik: 'orta', oncelik: 'ikincil', yonCarpan: 1, yatayIzin: true },
  ]),
});

const HAREKET_ZAMAN_TEMELLERI = Object.freeze({
  confetiYagmur: Object.freeze({ sure: 6.4, sinif: 'hareket-konfeti-dus', surekli: true, boyutSinifi: 'orta' }),
  yildizParilti: Object.freeze({ sure: 3.4, sinif: 'hareket-yildiz-parilti', surekli: true, boyutSinifi: 'orta' }),
  isikParlamasi: Object.freeze({ sure: 3.2, sinif: 'hareket-isik-parlama', surekli: false, boyutSinifi: 'halka' }),
  yaprakSuzulme: Object.freeze({ sure: 7.4, sinif: 'hareket-yaprak-suzulme', surekli: true, boyutSinifi: 'orta' }),
  kalpCizim: Object.freeze({ sure: 2.0, sinif: 'hareket-cizgi-belir', surekli: false, boyutSinifi: 'odak' }),
  isikYansimasi: Object.freeze({ sure: 4.8, sinif: 'hareket-isik-yansima', surekli: true, boyutSinifi: 'serit' }),
  kalpYukselis: Object.freeze({ sure: 6.8, sinif: 'hareket-yukari-suzulme', surekli: true, boyutSinifi: 'orta' }),
  kalpNabiz: Object.freeze({ sure: 3.6, sinif: 'hareket-kalp-nabiz', surekli: true, boyutSinifi: 'odak' }),
  isikIzi: Object.freeze({ sure: 5.2, sinif: 'hareket-isik-izi', surekli: true, boyutSinifi: 'iz' }),
  siluetBelirme: Object.freeze({ sure: 4.8, sinif: 'hareket-siluet-belir', surekli: true, boyutSinifi: 'odak' }),
  yaprakDonus: Object.freeze({ sure: 7.8, sinif: 'hareket-yaprak-donus', surekli: true, boyutSinifi: 'orta' }),
  kelebekUcusu: Object.freeze({ sure: 8.8, sinif: 'hareket-kelebek-ucus', surekli: true, boyutSinifi: 'odak' }),
  cicekAcilisi: Object.freeze({ sure: 2.1, sinif: 'hareket-cicek-acilis', surekli: false, boyutSinifi: 'odak' }),
  yumusakIsik: Object.freeze({ sure: 5.0, sinif: 'hareket-yumusak-isik', surekli: true, boyutSinifi: 'halka' }),
  cizgiCizim: Object.freeze({ sure: 1.8, sinif: 'hareket-cizgi-belir', surekli: false, boyutSinifi: 'serit' }),
  metalikSerit: Object.freeze({ sure: 4.4, sinif: 'hareket-metalik-serit', surekli: true, boyutSinifi: 'serit' }),
  parcacikSuzulme: Object.freeze({ sure: 6.4, sinif: 'hareket-parcacik-suz', surekli: true, boyutSinifi: 'orta' }),
  karalamaSalinim: Object.freeze({ sure: 4.6, sinif: 'hareket-karalama-salinim', surekli: true, boyutSinifi: 'orta' }),
  cokYonluSuzulme: Object.freeze({ sure: 5.8, sinif: 'hareket-cok-yonlu', surekli: true, boyutSinifi: 'orta' }),
  miniPatlama: Object.freeze({ sure: 3.8, sinif: 'hareket-mini-patlama', surekli: true, boyutSinifi: 'odak' }),
  oyunbazCizgi: Object.freeze({ sure: 1.9, sinif: 'hareket-cizgi-belir', surekli: false, boyutSinifi: 'serit' }),
  parcacikYukselis: Object.freeze({ sure: 6.2, sinif: 'hareket-yukari-suzulme', surekli: true, boyutSinifi: 'orta' }),
  kurdeleCizim: Object.freeze({ sure: 2.1, sinif: 'hareket-cizgi-belir', surekli: false, boyutSinifi: 'serit' }),
  kutlamaKonfetiHafif: Object.freeze({ sure: 6.8, sinif: 'hareket-konfeti-dus', surekli: true, boyutSinifi: 'orta' }),
  yildizBelirme: Object.freeze({ sure: 4.0, sinif: 'hareket-yildiz-parilti', surekli: true, boyutSinifi: 'orta' }),
  altinYukselis: Object.freeze({ sure: 6.4, sinif: 'hareket-yukari-suzulme', surekli: true, boyutSinifi: 'orta' }),
  yukariIzi: Object.freeze({ sure: 5.0, sinif: 'hareket-isik-izi', surekli: true, boyutSinifi: 'iz' }),
  hafifParlama: Object.freeze({ sure: 4.0, sinif: 'hareket-isik-parlama', surekli: true, boyutSinifi: 'halka' }),
  baslikVurguPariltisi: Object.freeze({ sure: 4.4, sinif: 'hareket-metalik-serit', surekli: true, boyutSinifi: 'serit' }),
  elYazisiCizim: Object.freeze({ sure: 2.3, sinif: 'hareket-cizgi-belir', surekli: false, boyutSinifi: 'serit' }),
  metinHalesi: Object.freeze({ sure: 5.0, sinif: 'hareket-yumusak-isik', surekli: true, boyutSinifi: 'halka' }),
  yildizTozu: Object.freeze({ sure: 6.6, sinif: 'hareket-parcacik-suz', surekli: true, boyutSinifi: 'orta' }),
  takimyildizBaglanti: Object.freeze({ sure: 5.8, sinif: 'hareket-takimyildiz', surekli: true, boyutSinifi: 'serit' }),
  isikHalkasi: Object.freeze({ sure: 4.6, sinif: 'hareket-isik-halka', surekli: true, boyutSinifi: 'halka' }),
  surprizParilti: Object.freeze({ sure: 3.6, sinif: 'hareket-yildiz-parilti', surekli: true, boyutSinifi: 'odak' }),
});

/**
 * Verilen özel gün ve tema anahtarlarının geçerli bir ortam animasyonu üretip
 * üretemeyeceğini kontrol eder. Arşivlenmiş veya geçersiz temalarda false döner.
 */
export function animasyonKombinasyonuGecerliMi(ozelGun, tasarimTemasi) {
  return (
    typeof ozelGun === 'string' &&
    typeof tasarimTemasi === 'string' &&
    GUN_SETI.has(ozelGun) &&
    TEMA_SETI.has(tasarimTemasi)
  );
}

/**
 * Belirli bir özel gün + tema + yerleşim bölgesi için deterministik
 * ortam animasyonu konfigürasyonu ve öğe listesi üretir.
 *
 * Geçersiz veya eksik özel gün/tema durumunda null döner.
 */
export function ortamAnimasyonunuCoz(
  ozelGun,
  tasarimTemasi,
  secenekler = {}
) {
  if (!animasyonKombinasyonuGecerliMi(ozelGun, tasarimTemasi)) {
    return null;
  }

  const konsept = OZEL_GUN_ANIMASYON_KONSEPTLERI[ozelGun];
  const temaGorunumu = TEMA_ANIMASYON_GORUNUMLERI[tasarimTemasi];
  if (!konsept || !temaGorunumu) {
    return null;
  }

  const {
    bolumKonumu = 'galeri',
    azaltilmisHareket = false,
    yogunluk = 'normal',
  } = secenekler || {};

  const gecerliKonum = KONUM_SETI.has(bolumKonumu) ? bolumKonumu : 'galeri';
  const bolumHareketleri =
    konsept.yerlesimAgirliklari[gecerliKonum] || konsept.hareketTurleri;

  const hamSlotlar = KONUM_SLOT_KOORDINATLARI[gecerliKonum];
  const dusukYogunlukMu = yogunluk === 'dusuk';
  const hedefAdet = Math.max(
    3,
    Math.round(
      hamSlotlar.length *
        temaGorunumu.yogunlukOrani *
        (dusukYogunlukMu ? 0.55 : 1)
    )
  );

  // Bölüm arka plan rengine göre kontrast koruyucu palet seçimi
  let aktifPalet = temaGorunumu.renkPaleti;
  let ikincilPalet = null;
  if (gecerliKonum === 'acilis' && temaGorunumu.acilisRenkPaleti) {
    aktifPalet = temaGorunumu.acilisRenkPaleti;
  } else if (gecerliKonum === 'kapanis' && temaGorunumu.kapanisRenkPaleti) {
    aktifPalet = temaGorunumu.kapanisRenkPaleti;
    ikincilPalet = temaGorunumu.kapanisIkincilPaleti || null;
  } else if (
    tasarimTemasi === 'eglenceli' &&
    gecerliKonum === 'baslikCevresi' &&
    temaGorunumu.turuncuZeminPaleti
  ) {
    aktifPalet = temaGorunumu.turuncuZeminPaleti;
  }

  const seciliSlotlar = hamSlotlar.slice(0, Math.min(hamSlotlar.length, hedefAdet));

  const elementler = seciliSlotlar.map((slot, indeks) => {
    let hareketTuru = bolumHareketleri[indeks % bolumHareketleri.length];
    let zaman =
      HAREKET_ZAMAN_TEMELLERI[hareketTuru] ||
      HAREKET_ZAMAN_TEMELLERI.parcacikSuzulme;

    if (zaman.boyutSinifi === 'serit' && !slot.yatayIzin) {
      const kompaktAday = [...bolumHareketleri, ...konsept.hareketTurleri].find(
        (tur) => HAREKET_ZAMAN_TEMELLERI[tur]?.boyutSinifi !== 'serit'
      );
      if (kompaktAday) {
        hareketTuru = kompaktAday;
        zaman = HAREKET_ZAMAN_TEMELLERI[kompaktAday];
      }
    }

    const renk = aktifPalet[indeks % aktifPalet.length];
    const sure = Number(
      (
        (zaman.sure + (indeks % 3) * 0.62) *
        temaGorunumu.sureCarpani
      ).toFixed(2)
    );
    const gecikme = zaman.surekli
      ? Number(((indeks * 1.13) % Math.max(sure, 1.4)).toFixed(2)) * -1
      : Number((indeks * 0.16).toFixed(2));

    return {
      id: `${ozelGun}-${tasarimTemasi}-${gecerliKonum}-${indeks + 1}`,
      indeks,
      varyant: Math.abs(indeks + konsept.hareketTurleri.indexOf(hareketTuru)) % 3,
      yonCarpan: slot.yonCarpan ?? (indeks % 2 === 0 ? 1 : -1),
      hareketTuru,
      animasyonSinifi: zaman.sinif,
      boyutSinifi: zaman.boyutSinifi,
      derinlik: slot.derinlik || 'orta',
      surekliMi: zaman.surekli,
      tetiklenenMi: !zaman.surekli,
      xYuzde: slot.x,
      yYuzde: slot.y,
      olcek: Number((slot.olcek * temaGorunumu.olcekCarpani).toFixed(2)),
      aci: slot.aci,
      oncelik: slot.oncelik,
      renk,
      ikincilRenk: ikincilPalet
        ? ikincilPalet[indeks % ikincilPalet.length]
        : aktifPalet[(indeks + 1) % aktifPalet.length],
      sureSaniye: sure,
      gecikmeSaniye: gecikme,
    };
  });

  return {
    aktif: true,
    hareketEngelliMi: Boolean(azaltilmisHareket),
    ozelGun,
    tasarimTemasi,
    bolumKonumu: gecerliKonum,
    konseptId: konsept.konseptId,
    duygu: konsept.duygu,
    hareketTurleri: konsept.hareketTurleri,
    bicimAilesi: temaGorunumu.bicimAilesi,
    cizgiKalinligi: temaGorunumu.cizgiKalinligi,
    dolguOpakligi: temaGorunumu.dolguOpakligi,
    opaklikTavan: temaGorunumu.opaklikTavan,
    pariltiRengi: temaGorunumu.pariltiRengi,
    sureCarpani: temaGorunumu.sureCarpani,
    yogunlukOrani: temaGorunumu.yogunlukOrani,
    elementler,
  };
}
