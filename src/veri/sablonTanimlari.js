import {
  DESTEKLENEN_GORSEL_MIMELERI,
  DESTEKLENEN_VIDEO_MIMELERI,
  KISISEL_BILGI_LIMITLERI,
  MAKS_FOTOGRAF_BOYUTU,
  MAKS_VIDEO_BOYUTU,
  mimeTuruNormalizeEt,
} from './icerikLimitleri.js';
import { olusturmaOzelGunleri } from './olusturmaVerisi.js';
import { tasarimTemalariVerisi } from './tasarimTemalariVerisi.js';

export const SLOT_TURLERI = Object.freeze({
  FOTOGRAF: 'fotograf',
  VIDEO: 'video',
  KISA_METIN: 'kisa_metin',
  UZUN_METIN: 'uzun_metin',
  SIIR: 'siir',
  TARIH: 'tarih',
});

export const MEDYA_YONLERI = Object.freeze({
  YATAY: 'yatay',
  DIKEY: 'dikey',
  KARE: 'kare',
  SERBEST: 'serbest',
});

export const SABLON_DURUMLARI = Object.freeze({
  TASARLANDI: 'tasarlandi',
  GECICI: 'gecici',
  YEDEK_VARSAYILAN: 'yedek_varsayilan',
});

const GECERLI_OZEL_GUN_ANAHTARLARI = new Set(
  olusturmaOzelGunleri.map((gun) => gun.anahtar)
);
const GECERLI_TEMA_ANAHTARLARI = new Set(
  tasarimTemalariVerisi.map((tema) => tema.anahtar)
);

const METIN_SLOT_TURLERI = new Set([
  SLOT_TURLERI.KISA_METIN,
  SLOT_TURLERI.UZUN_METIN,
  SLOT_TURLERI.SIIR,
  SLOT_TURLERI.TARIH,
]);

/**
 * Tüm şablonlarda ortak anlam taşıyan içeriklerin aynı slot kimliğini paylaşması için
 * temel semantik slot meta sözlüğü. İlişkisiz metin türleri (ör. şiir ve paragraf)
 * bilerek ayrı semantik kimliklere ayrılır.
 */
export const SEMANTIK_SLOT_BILGILERI = Object.freeze({
  recipient_name: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Alıcı Adı',
    eksikMesaji: 'Alıcı Adı eksik',
    varsayilanMaksUzunluk: KISISEL_BILGI_LIMITLERI.aliciAdi,
  }),
  sender_name: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Hazırlayan Adı',
    eksikMesaji: 'Hazırlayan Adı eksik',
    varsayilanMaksUzunluk: KISISEL_BILGI_LIMITLERI.hazirlayanAdi,
  }),
  special_date: Object.freeze({
    tur: SLOT_TURLERI.TARIH,
    baslik: 'Özel Tarih',
    eksikMesaji: 'Özel Tarih eksik',
    varsayilanMaksUzunluk: 20,
  }),
  personal_paragraph: Object.freeze({
    tur: SLOT_TURLERI.UZUN_METIN,
    baslik: 'Kişisel Paragraf',
    eksikMesaji: 'Kişisel Paragraf eksik',
    varsayilanMaksUzunluk: 3000,
  }),
  personal_paragraph_2: Object.freeze({
    tur: SLOT_TURLERI.UZUN_METIN,
    baslik: 'İkinci Kişisel Paragraf',
    eksikMesaji: 'İkinci Kişisel Paragraf eksik',
    varsayilanMaksUzunluk: 2500,
  }),
  short_message: Object.freeze({
    tur: SLOT_TURLERI.UZUN_METIN,
    baslik: 'Kısa Kutlama Mesajı',
    eksikMesaji: 'Kısa Kutlama Mesajı eksik',
    varsayilanMaksUzunluk: 600,
  }),
  note_1: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Not 1',
    eksikMesaji: 'Not 1 eksik',
    varsayilanMaksUzunluk: 280,
  }),
  note_2: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Not 2',
    eksikMesaji: 'Not 2 eksik',
    varsayilanMaksUzunluk: 280,
  }),
  note_3: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Not 3',
    eksikMesaji: 'Not 3 eksik',
    varsayilanMaksUzunluk: 280,
  }),
  yazi_1: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Fotoğraf 1 Notu (Yazı 1)',
    eksikMesaji: 'Yazı 1 eksik',
    varsayilanMaksUzunluk: 180,
  }),
  yazi_2: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Fotoğraf 2 Notu (Yazı 2)',
    eksikMesaji: 'Yazı 2 eksik',
    varsayilanMaksUzunluk: 180,
  }),
  yazi_3: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Fotoğraf 3 Notu (Yazı 3)',
    eksikMesaji: 'Yazı 3 eksik',
    varsayilanMaksUzunluk: 180,
  }),
  yazi_4: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Fotoğraf 4 Notu (Yazı 4)',
    eksikMesaji: 'Yazı 4 eksik',
    varsayilanMaksUzunluk: 180,
  }),
  yazi_5: Object.freeze({
    tur: SLOT_TURLERI.UZUN_METIN,
    baslik: 'Kişisel Mektup (Yazı 5)',
    eksikMesaji: 'Yazı 5 eksik',
    varsayilanMaksUzunluk: 3000,
  }),
  yazi_6: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'İmza / Hazırlayan (Yazı 6)',
    eksikMesaji: 'Yazı 6 eksik',
    varsayilanMaksUzunluk: 60,
  }),
  tarih: Object.freeze({
    tur: SLOT_TURLERI.TARIH,
    baslik: 'Tarih',
    eksikMesaji: 'Tarih eksik',
    varsayilanMaksUzunluk: 20,
  }),
  not_1: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Galeri Notu 1 (not_1)',
    eksikMesaji: 'Not 1 eksik',
    varsayilanMaksUzunluk: 160,
  }),
  not_2: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Galeri Notu 2 (not_2)',
    eksikMesaji: 'Not 2 eksik',
    varsayilanMaksUzunluk: 160,
  }),
  not_3: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Galeri Notu 3 (not_3)',
    eksikMesaji: 'Not 3 eksik',
    varsayilanMaksUzunluk: 160,
  }),
  not_4: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Özel Mesaj 1 (not_4)',
    eksikMesaji: 'Not 4 eksik',
    varsayilanMaksUzunluk: 280,
  }),
  not_5: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Özel Mesaj 2 (not_5)',
    eksikMesaji: 'Not 5 eksik',
    varsayilanMaksUzunluk: 280,
  }),
  not_6: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Favori Başlığı 1 (not_6)',
    eksikMesaji: 'Not 6 eksik',
    varsayilanMaksUzunluk: 160,
  }),
  not_7: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Favori Başlığı 2 (not_7)',
    eksikMesaji: 'Not 7 eksik',
    varsayilanMaksUzunluk: 160,
  }),
  not_8: Object.freeze({
    tur: SLOT_TURLERI.KISA_METIN,
    baslik: 'Favori Başlığı 3 (not_8)',
    eksikMesaji: 'Not 8 eksik',
    varsayilanMaksUzunluk: 160,
  }),
  not_9: Object.freeze({
    tur: SLOT_TURLERI.UZUN_METIN,
    baslik: 'İlk Kapanış Mesajı (not_9)',
    eksikMesaji: 'Not 9 eksik',
    varsayilanMaksUzunluk: 2000,
  }),
  letter_1: Object.freeze({
    tur: SLOT_TURLERI.UZUN_METIN,
    baslik: 'Kişisel Mektup (letter_1)',
    eksikMesaji: 'Mektup eksik',
    varsayilanMaksUzunluk: 3000,
  }),
  poem: Object.freeze({
    tur: SLOT_TURLERI.SIIR,
    baslik: 'Şiir',
    eksikMesaji: 'Şiir eksik',
    varsayilanMaksUzunluk: 1500,
  }),
  horizontal_video_1: Object.freeze({
    tur: SLOT_TURLERI.VIDEO,
    baslik: 'Yatay Video',
    eksikMesaji: 'Yatay Video eksik',
    beklenenYon: MEDYA_YONLERI.YATAY,
    hedefOran: '16/9',
  }),
  vertical_video_1: Object.freeze({
    tur: SLOT_TURLERI.VIDEO,
    baslik: 'Dikey Video',
    eksikMesaji: 'Dikey Video eksik',
    beklenenYon: MEDYA_YONLERI.DIKEY,
    hedefOran: '4/5',
  }),
  vertical_video_2: Object.freeze({
    tur: SLOT_TURLERI.VIDEO,
    baslik: 'Video 2',
    eksikMesaji: 'Video 2 eksik',
    beklenenYon: MEDYA_YONLERI.DIKEY,
    hedefOran: '3/4',
  }),
  vertical_video_3: Object.freeze({
    tur: SLOT_TURLERI.VIDEO,
    baslik: 'Video 3',
    eksikMesaji: 'Video 3 eksik',
    beklenenYon: MEDYA_YONLERI.DIKEY,
    hedefOran: '4/5',
  }),
});

function fotoSlotOlustur(
  numara,
  {
    zorunluMu = true,
    sira,
    beklenenYon = MEDYA_YONLERI.SERBEST,
    hedefOran = '4/3',
    konum = `galeri_${numara}`,
    baslik,
    baslikEn,
    eksikMesaji,
    gorunumKurallari = {},
  }
) {
  const slotId = `photo_${numara}`;
  return Object.freeze({
    slotId,
    tur: SLOT_TURLERI.FOTOGRAF,
    baslik: baslik ?? `Fotoğraf ${numara}`,
    ...(baslikEn ? { baslikEn } : {}),
    eksikMesaji: eksikMesaji ?? `Fotoğraf ${numara} eksik`,
    zorunluMu,
    sira,
    beklenenYon,
    hedefOran,
    izinliMimeler: Object.freeze([...DESTEKLENEN_GORSEL_MIMELERI]),
    maksBoyut: MAKS_FOTOGRAF_BOYUTU,
    maksUzunluk: null,
    konum,
    gorunumKurallari: Object.freeze({ ...gorunumKurallari }),
  });
}

function videoSlotOlustur(
  slotId,
  {
    zorunluMu = false,
    sira,
    konum,
    hedefOran,
    baslik,
    baslikEn,
    eksikMesaji,
    gorunumKurallari = {},
  }
) {
  const temel = SEMANTIK_SLOT_BILGILERI[slotId];
  if (!temel || temel.tur !== SLOT_TURLERI.VIDEO) {
    throw new Error(`Tanımsız video slot kimliği: ${slotId}`);
  }

  return Object.freeze({
    slotId,
    tur: SLOT_TURLERI.VIDEO,
    baslik: baslik ?? temel.baslik,
    ...(baslikEn ? { baslikEn } : {}),
    eksikMesaji: eksikMesaji ?? temel.eksikMesaji,
    zorunluMu,
    sira,
    beklenenYon: temel.beklenenYon,
    hedefOran: hedefOran ?? temel.hedefOran,
    izinliMimeler: Object.freeze([...DESTEKLENEN_VIDEO_MIMELERI]),
    maksBoyut: MAKS_VIDEO_BOYUTU,
    maksUzunluk: null,
    konum,
    gorunumKurallari: Object.freeze({
      otomatikOynat: true,
      dongu: true,
      varsayilanSessiz: true,
      ...gorunumKurallari,
    }),
  });
}

function metinSlotOlustur(
  slotId,
  {
    zorunluMu = true,
    sira,
    konum,
    maksUzunluk,
    baslik,
    baslikEn,
    eksikMesaji,
    gorunumKurallari = {},
  }
) {
  const temel = SEMANTIK_SLOT_BILGILERI[slotId];
  if (!temel || !METIN_SLOT_TURLERI.has(temel.tur)) {
    throw new Error(`Tanımsız metin slot kimliği: ${slotId}`);
  }

  return Object.freeze({
    slotId,
    tur: temel.tur,
    baslik: baslik ?? temel.baslik,
    ...(baslikEn ? { baslikEn } : {}),
    eksikMesaji: eksikMesaji ?? temel.eksikMesaji,
    zorunluMu,
    sira,
    beklenenYon: null,
    hedefOran: null,
    izinliMimeler: null,
    maksBoyut: null,
    maksUzunluk: maksUzunluk ?? temel.varsayilanMaksUzunluk,
    konum,
    gorunumKurallari: Object.freeze({ ...gorunumKurallari }),
  });
}

function sablonNesnesiOlustur({
  sablonId,
  surum = 1,
  ozelGun,
  tasarimTemasi,
  durum,
  duzen = null,
  gecerliKombinasyonMu = true,
  neden = null,
  istenilenOzelGun = ozelGun,
  istenilenTema = tasarimTemasi,
  slotlar,
}) {
  const siraliSlotlar = Object.freeze(
    [...slotlar].sort((a, b) => a.sira - b.sira)
  );
  return Object.freeze({
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi,
    durum,
    duzen,
    tasarlandiMi: durum === SABLON_DURUMLARI.TASARLANDI,
    geciciMi: durum === SABLON_DURUMLARI.GECICI,
    yedekMi: durum === SABLON_DURUMLARI.YEDEK_VARSAYILAN,
    gecerliKombinasyonMu,
    neden,
    istenilenOzelGun,
    istenilenTema,
    slotlar: siraliSlotlar,
  });
}

function kombinasyonAnahtariOlustur(ozelGun, tasarimTemasi) {
  return `${ozelGun}::${tasarimTemasi}`;
}

function minimalistKanvaSablonOlustur({ sablonId, surum = 1, ozelGun }) {
  return sablonNesnesiOlustur({
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi: 'minimalist',
    durum: SABLON_DURUMLARI.TASARLANDI,
    duzen: 'minimalist_kanva',
    slotlar: [
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'kanva_ust_ve_alt_imza',
        baslik: 'Hazırlayan Adı',
        baslikEn: 'Creator Name',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 2,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '3/4',
        konum: 'kanva_acilis_sol_foto',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 3,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '3/4',
        konum: 'kanva_acilis_sag_foto',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'kanva_tanitim_foto_3',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 5,
        konum: 'kanva_tanitim_paragraf',
        maksUzunluk: 3000,
        baslik: 'Kişisel Giriş Paragrafı',
        baslikEn: 'Personal Introduction',
        eksikMesaji: 'Kişisel Giriş Paragrafı eksik',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: true,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/1',
        konum: 'kanva_panoramik_foto_4',
      }),
      metinSlotOlustur('personal_paragraph_2', {
        zorunluMu: true,
        sira: 7,
        konum: 'kanva_panoramik_alti_metin',
        maksUzunluk: 2500,
        baslik: 'Banner Altı Kişisel Metin',
        baslikEn: 'Text Below Photo 4',
        eksikMesaji: 'Banner Altı Kişisel Metin eksik',
      }),
      videoSlotOlustur('vertical_video_1', {
        zorunluMu: true,
        sira: 8,
        hedefOran: '3/4',
        baslik: 'Video 1',
        baslikEn: 'Video 1',
        eksikMesaji: 'Video 1 eksik',
        konum: 'kanva_anilar_video_1',
      }),
      videoSlotOlustur('vertical_video_2', {
        zorunluMu: true,
        sira: 9,
        hedefOran: '3/4',
        baslik: 'Video 2',
        baslikEn: 'Video 2',
        eksikMesaji: 'Video 2 eksik',
        konum: 'kanva_anilar_video_2',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: true,
        sira: 10,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '3/2',
        konum: 'kanva_anilar_foto_5',
      }),
      metinSlotOlustur('poem', {
        zorunluMu: true,
        sira: 11,
        konum: 'kanva_siir_alani',
        maksUzunluk: 1500,
        baslik: 'Tek Kıtalık Şiir',
        baslikEn: 'One-Stanza Poem',
        eksikMesaji: 'Tek Kıtalık Şiir eksik',
        gorunumKurallari: { satirKoruma: true },
      }),
      fotoSlotOlustur(6, {
        zorunluMu: true,
        sira: 12,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'kanva_siir_yani_foto_6',
      }),
      videoSlotOlustur('vertical_video_3', {
        zorunluMu: true,
        sira: 13,
        hedefOran: '4/5',
        baslik: 'Video 3',
        baslikEn: 'Video 3',
        eksikMesaji: 'Video 3 eksik',
        konum: 'kanva_kapanis_video_3',
      }),
      fotoSlotOlustur(7, {
        zorunluMu: true,
        sira: 14,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'kanva_kapanis_foto_7',
      }),
    ],
  });
}

const MINIMALIST_KANVA_SABLON_TANIMLARI = [
  ['dogumGunu', 'dogumgunu-minimalist-editoryal-v2', 2],
  ['yildonumu', 'yildonumu-minimalist-editoryal-v2', 2],
  ['sevgililerGunu', 'sevgililer-minimalist-editoryal-v1', 1],
  ['annelerGunu', 'anneler-minimalist-editoryal-v1', 1],
  ['babalarGunu', 'babalar-minimalist-editoryal-v1', 1],
  ['arkadaslik', 'arkadaslik-minimalist-editoryal-v1', 1],
  ['mezuniyet', 'mezuniyet-minimalist-editoryal-v1', 1],
  ['yeniIsBasari', 'yeniis-minimalist-editoryal-v1', 1],
  ['tesekkur', 'tesekkur-minimalist-editoryal-v1', 1],
  ['sanaOzel', 'sanaozel-minimalist-editoryal-v1', 1],
];

function vintageBarokSablonOlustur({ sablonId, surum = 1, ozelGun }) {
  return sablonNesnesiOlustur({
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi: 'vintage',
    durum: SABLON_DURUMLARI.TASARLANDI,
    duzen: 'vintage_barok',
    slotlar: [
      metinSlotOlustur('special_date', {
        zorunluMu: true,
        sira: 1,
        konum: 'vintage_bolum1_altin_tarih',
        baslik: 'Tarih',
        baslikEn: 'Date',
        eksikMesaji: 'Tarih eksik',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 2,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'vintage_bolum1_sag_gorsel',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 3,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'vintage_bolum2_sol_kare_cerceve',
      }),
      metinSlotOlustur('note_1', {
        zorunluMu: true,
        sira: 4,
        konum: 'vintage_bolum2_sol_not1',
        maksUzunluk: 280,
        baslik: 'Not 1',
        baslikEn: 'Note 1',
        eksikMesaji: 'Not 1 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      metinSlotOlustur('note_2', {
        zorunluMu: true,
        sira: 5,
        konum: 'vintage_bolum2_orta_not2',
        maksUzunluk: 280,
        baslik: 'Not 2',
        baslikEn: 'Note 2',
        eksikMesaji: 'Not 2 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'vintage_bolum2_orta_yatay_cerceve',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: true,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '2/3',
        konum: 'vintage_bolum2_sag_oval_cerceve',
      }),
      metinSlotOlustur('note_3', {
        zorunluMu: true,
        sira: 8,
        konum: 'vintage_bolum2_sag_not3',
        maksUzunluk: 280,
        baslik: 'Not 3',
        baslikEn: 'Note 3',
        eksikMesaji: 'Not 3 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 9,
        konum: 'vintage_bolum3_sol_parsomen_not4',
        maksUzunluk: 3000,
        baslik: 'Not 4 (Kişisel Mektup)',
        baslikEn: 'Note 4 (Personal Letter)',
        eksikMesaji: 'Not 4 eksik',
      }),
      videoSlotOlustur('vertical_video_1', {
        zorunluMu: true,
        sira: 10,
        hedefOran: '4/5',
        baslik: 'Video 1',
        baslikEn: 'Video 1',
        eksikMesaji: 'Video 1 eksik',
        konum: 'vintage_bolum3_sag_video',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: true,
        sira: 11,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '2/3',
        konum: 'vintage_bolum4_sol_oval_cerceve',
      }),
      fotoSlotOlustur(6, {
        zorunluMu: true,
        sira: 12,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '3/2',
        konum: 'vintage_bolum4_orta_yatay_cerceve',
      }),
      fotoSlotOlustur(7, {
        zorunluMu: true,
        sira: 13,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'vintage_bolum4_sag_kare_cerceve',
      }),
    ],
  });
}

function enerjikEditoryalSablonOlustur({ ozelGun, sablonId, surum }) {
  return sablonNesnesiOlustur({
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi: 'eglenceli',
    durum: SABLON_DURUMLARI.TASARLANDI,
    duzen: 'enerjik_editoryal',
    slotlar: [
      metinSlotOlustur('tarih', {
        zorunluMu: true,
        sira: 1,
        konum: 'enerjik_bolum1_ust_tarih',
        maksUzunluk: 20,
        baslik: 'Özel Tarih (Tarih)',
        baslikEn: 'Date',
        eksikMesaji: 'Tarih eksik',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 2,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'enerjik_bolum1_sol_hero',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 3,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'enerjik_bolum2_galeri_1',
      }),
      metinSlotOlustur('not_1', {
        zorunluMu: true,
        sira: 4,
        konum: 'enerjik_bolum2_alt_yazi_1',
        maksUzunluk: 160,
        baslik: 'Galeri Notu 1',
        baslikEn: 'Gallery Caption 1',
        eksikMesaji: 'Not 1 eksik',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'enerjik_bolum2_galeri_2',
      }),
      metinSlotOlustur('not_2', {
        zorunluMu: true,
        sira: 6,
        konum: 'enerjik_bolum2_alt_yazi_2',
        maksUzunluk: 160,
        baslik: 'Galeri Notu 2',
        baslikEn: 'Gallery Caption 2',
        eksikMesaji: 'Not 2 eksik',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: true,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'enerjik_bolum2_galeri_3',
      }),
      metinSlotOlustur('not_3', {
        zorunluMu: true,
        sira: 8,
        konum: 'enerjik_bolum2_alt_yazi_3',
        maksUzunluk: 160,
        baslik: 'Galeri Notu 3',
        baslikEn: 'Gallery Caption 3',
        eksikMesaji: 'Not 3 eksik',
      }),
      metinSlotOlustur('not_4', {
        zorunluMu: true,
        sira: 9,
        konum: 'enerjik_bolum3_mesaj_1',
        maksUzunluk: 280,
        baslik: 'Özel Mesaj 1',
        baslikEn: 'Special Message 1',
        eksikMesaji: 'Not 4 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      metinSlotOlustur('not_5', {
        zorunluMu: true,
        sira: 10,
        konum: 'enerjik_bolum3_mesaj_2',
        maksUzunluk: 280,
        baslik: 'Özel Mesaj 2',
        baslikEn: 'Special Message 2',
        eksikMesaji: 'Not 5 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      videoSlotOlustur('vertical_video_1', {
        zorunluMu: true,
        sira: 11,
        hedefOran: '4/5',
        baslik: 'Dikey Anı Videosu',
        baslikEn: 'Memory Video',
        eksikMesaji: 'Video eksik',
        konum: 'enerjik_bolum3_sag_video',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: true,
        sira: 12,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '3/4',
        konum: 'enerjik_bolum4_favori_1',
      }),
      metinSlotOlustur('not_6', {
        zorunluMu: true,
        sira: 13,
        konum: 'enerjik_bolum4_alt_yazi_1',
        maksUzunluk: 160,
        baslik: 'Favori Alt Başlık 1',
        baslikEn: 'Favorite Caption 1',
        eksikMesaji: 'Not 6 eksik',
      }),
      fotoSlotOlustur(6, {
        zorunluMu: true,
        sira: 14,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '3/4',
        konum: 'enerjik_bolum4_favori_2',
      }),
      metinSlotOlustur('not_7', {
        zorunluMu: true,
        sira: 15,
        konum: 'enerjik_bolum4_alt_yazi_2',
        maksUzunluk: 160,
        baslik: 'Favori Alt Başlık 2',
        baslikEn: 'Favorite Caption 2',
        eksikMesaji: 'Not 7 eksik',
      }),
      fotoSlotOlustur(7, {
        zorunluMu: true,
        sira: 16,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '3/4',
        konum: 'enerjik_bolum4_favori_3',
      }),
      metinSlotOlustur('not_8', {
        zorunluMu: true,
        sira: 17,
        konum: 'enerjik_bolum4_alt_yazi_3',
        maksUzunluk: 160,
        baslik: 'Favori Alt Başlık 3',
        baslikEn: 'Favorite Caption 3',
        eksikMesaji: 'Not 8 eksik',
      }),
      metinSlotOlustur('not_9', {
        zorunluMu: true,
        sira: 18,
        konum: 'enerjik_bolum5_kapanis_mesaj_1',
        maksUzunluk: 2000,
        baslik: 'İlk Kapanış Mesajı',
        baslikEn: 'Closing Message',
        eksikMesaji: 'Not 9 eksik',
      }),
      metinSlotOlustur('letter_1', {
        zorunluMu: true,
        sira: 19,
        konum: 'enerjik_bolum5_kisisel_mektup',
        maksUzunluk: 3000,
        baslik: 'Kişisel Mektup',
        baslikEn: 'Personal Letter',
        eksikMesaji: 'Mektup eksik',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 20,
        konum: 'enerjik_bolum5_imza',
        maksUzunluk: 60,
        baslik: 'Hazırlayan Adı / İmza',
        baslikEn: 'Sender Name / Signature',
        eksikMesaji: 'Hazırlayan Adı eksik',
      }),
    ],
  });
}

const ENERJIK_EDITORYAL_SABLON_TANIMLARI = [
  ['dogumGunu', 'dogumgunu-eglenceli-kutlama-v2', 2],
  ['yildonumu', 'yildonumu-eglenceli-kutlama-v1', 1],
  ['sevgililerGunu', 'sevgililer-eglenceli-kutlama-v1', 1],
  ['annelerGunu', 'anneler-eglenceli-kutlama-v1', 1],
  ['babalarGunu', 'babalar-eglenceli-kutlama-v1', 1],
  ['arkadaslik', 'arkadaslik-eglenceli-kutlama-v1', 1],
  ['mezuniyet', 'mezuniyet-eglenceli-kutlama-v1', 1],
  ['yeniIsBasari', 'yeniis-eglenceli-kutlama-v1', 1],
  ['tesekkur', 'tesekkur-eglenceli-kutlama-v1', 1],
  ['sanaOzel', 'sanaozel-eglenceli-kutlama-v1', 1],
];

function romantikMektupSablonOlustur({ ozelGun, sablonId, surum }) {
  return sablonNesnesiOlustur({
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi: 'romantik',
    durum: SABLON_DURUMLARI.TASARLANDI,
    duzen: 'romantik_mektup',
    slotlar: [
      videoSlotOlustur('vertical_video_1', {
        zorunluMu: true,
        sira: 1,
        hedefOran: '4/5',
        baslik: 'Anı Videosu (Kartpostal)',
        baslikEn: 'Memory Video (Postcard)',
        eksikMesaji: 'Video eksik',
        konum: 'romantik_bolum1_kartpostal_video',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 2,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'romantik_bolum2_sol_polaroid_1',
      }),
      metinSlotOlustur('yazi_1', {
        zorunluMu: true,
        sira: 3,
        konum: 'romantik_bolum2_sol_yazi_1',
        maksUzunluk: 180,
        baslik: 'Fotoğraf 1 Notu (Yazı 1)',
        baslikEn: 'Photo 1 Caption (Note 1)',
        eksikMesaji: 'Yazı 1 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'romantik_bolum2_sag_polaroid_2',
      }),
      metinSlotOlustur('yazi_2', {
        zorunluMu: true,
        sira: 5,
        konum: 'romantik_bolum2_sag_yazi_2',
        maksUzunluk: 180,
        baslik: 'Fotoğraf 2 Notu (Yazı 2)',
        baslikEn: 'Photo 2 Caption (Note 2)',
        eksikMesaji: 'Yazı 2 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'romantik_bolum3_sol_polaroid_3',
      }),
      metinSlotOlustur('yazi_3', {
        zorunluMu: true,
        sira: 7,
        konum: 'romantik_bolum3_sol_yazi_3',
        maksUzunluk: 180,
        baslik: 'Fotoğraf 3 Notu (Yazı 3)',
        baslikEn: 'Photo 3 Caption (Note 3)',
        eksikMesaji: 'Yazı 3 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      fotoSlotOlustur(4, {
        zorunluMu: true,
        sira: 8,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'romantik_bolum3_sag_polaroid_4',
      }),
      metinSlotOlustur('yazi_4', {
        zorunluMu: true,
        sira: 9,
        konum: 'romantik_bolum3_sag_yazi_4',
        maksUzunluk: 180,
        baslik: 'Fotoğraf 4 Notu (Yazı 4)',
        baslikEn: 'Photo 4 Caption (Note 4)',
        eksikMesaji: 'Yazı 4 eksik',
        gorunumKurallari: { cokluSatir: true },
      }),
      metinSlotOlustur('yazi_5', {
        zorunluMu: true,
        sira: 10,
        konum: 'romantik_bolum4_fiyonklu_mektup',
        maksUzunluk: 3000,
        baslik: 'Kişisel Mektup (Yazı 5)',
        baslikEn: 'Personal Letter (Note 5)',
        eksikMesaji: 'Yazı 5 eksik',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: true,
        sira: 11,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '16/9',
        konum: 'romantik_bolum5_kapanis_foto_5',
      }),
      metinSlotOlustur('yazi_6', {
        zorunluMu: true,
        sira: 12,
        konum: 'romantik_bolum5_imza_yazi_6',
        maksUzunluk: 60,
        baslik: 'İmza / Hazırlayan (Yazı 6)',
        baslikEn: 'Signature / Your Name (Note 6)',
        eksikMesaji: 'Yazı 6 eksik',
      }),
    ],
  });
}

const ROMANTIK_MEKTUP_SABLON_TANIMLARI = [
  ['dogumGunu', 'dogumgunu-romantik-mektup-v1', 1],
  ['yildonumu', 'yildonumu-romantik-mektup-v1', 1],
  ['sevgililerGunu', 'sevgililer-romantik-mektup-v2', 2],
  ['annelerGunu', 'anneler-romantik-hatira-v2', 2],
  ['babalarGunu', 'babalar-romantik-mektup-v1', 1],
  ['arkadaslik', 'arkadaslik-romantik-mektup-v1', 1],
  ['mezuniyet', 'mezuniyet-romantik-mektup-v1', 1],
  ['yeniIsBasari', 'yeniis-romantik-mektup-v1', 1],
  ['tesekkur', 'tesekkur-romantik-mektup-v1', 1],
  ['sanaOzel', 'sanaozel-romantik-mektup-v1', 1],
];

const VINTAGE_BAROK_SABLON_TANIMLARI = [
  ['dogumGunu', 'dogumgunu-vintage-arsiv-v1', 1],
  ['yildonumu', 'yildonumu-vintage-arsiv-v2', 2],
  ['sevgililerGunu', 'sevgililer-vintage-arsiv-v1', 1],
  ['annelerGunu', 'anneler-vintage-arsiv-v1', 1],
  ['babalarGunu', 'babalar-vintage-arsiv-v1', 1],
  ['arkadaslik', 'arkadaslik-vintage-arsiv-v1', 1],
  ['mezuniyet', 'mezuniyet-vintage-arsiv-v1', 1],
  ['yeniIsBasari', 'yeniis-vintage-arsiv-v1', 1],
  ['tesekkur', 'tesekkur-vintage-arsiv-v1', 1],
  ['sanaOzel', 'sanaozel-vintage-arsiv-v1', 1],
];

/**
 * Daha once v1 olarak yayinlanmis sitelerin geriye donuk okunabilirligini
 * koruyan arsiv surum tanimlari. Yeni tasarimlar aktif haritada yer alir.
 */
export const GECMIS_SURUM_SABLONLAR = Object.freeze([
  sablonNesnesiOlustur({
    sablonId: 'yildonumu-vintage-arsiv-v1',
    surum: 1,
    ozelGun: 'yildonumu',
    tasarimTemasi: 'vintage',
    durum: SABLON_DURUMLARI.TASARLANDI,
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'kapak_alici',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'kapanis_imza',
      }),
      metinSlotOlustur('special_date', {
        zorunluMu: false,
        sira: 3,
        konum: 'kapak_sayi_tarihi',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'kapak_ana_portre',
        gorunumKurallari: { cerceve: 'polaroid_kapak' },
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '16/9',
        konum: 'editoryal_genis_serit_1',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'zaman_tuneli_portre',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: true,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '16/9',
        konum: 'editoryal_genis_serit_2',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: true,
        sira: 8,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'kompozisyon_sol_kare',
      }),
      fotoSlotOlustur(6, {
        zorunluMu: true,
        sira: 9,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'kompozisyon_sag_detay',
      }),
      fotoSlotOlustur(7, {
        zorunluMu: false,
        sira: 10,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'arsiv_kart_1',
      }),
      fotoSlotOlustur(8, {
        zorunluMu: false,
        sira: 11,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'arsiv_kart_2',
      }),
      videoSlotOlustur('horizontal_video_1', {
        zorunluMu: false,
        sira: 12,
        konum: 'vintage_video_hatira',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 13,
        konum: 'zaman_tuneli_mektup',
        maksUzunluk: 3000,
        gorunumKurallari: { dropCap: true },
      }),
      metinSlotOlustur('poem', {
        zorunluMu: false,
        sira: 14,
        konum: 'tipografik_siir_alani',
        maksUzunluk: 1500,
        gorunumKurallari: { satirKoruma: true },
      }),
    ],
  }),
  sablonNesnesiOlustur({
    sablonId: 'yildonumu-minimalist-editoryal-v1',
    surum: 1,
    ozelGun: 'yildonumu',
    tasarimTemasi: 'minimalist',
    durum: SABLON_DURUMLARI.TASARLANDI,
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'minimalist_ust_baslik',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'minimalist_imza',
      }),
      metinSlotOlustur('special_date', {
        zorunluMu: false,
        sira: 3,
        konum: 'minimalist_bilgi_seridi',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '16/9',
        konum: 'editoryal_tam_genislik_banner',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'minimalist_galeri_1',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'minimalist_galeri_2',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: false,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'minimalist_galeri_3',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: false,
        sira: 8,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'minimalist_galeri_4',
      }),
      fotoSlotOlustur(6, {
        zorunluMu: false,
        sira: 9,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'minimalist_galeri_5',
      }),
      videoSlotOlustur('horizontal_video_1', {
        zorunluMu: false,
        sira: 10,
        konum: 'minimalist_video_alani',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 11,
        konum: 'minimalist_hikaye_metni',
        maksUzunluk: 3000,
      }),
    ],
  }),

  sablonNesnesiOlustur({
    sablonId: 'dogumgunu-minimalist-editoryal-v1',
    surum: 1,
    ozelGun: 'dogumGunu',
    tasarimTemasi: 'minimalist',
    durum: SABLON_DURUMLARI.TASARLANDI,
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'minimalist_ust_baslik',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'minimalist_imza',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 3,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '16/9',
        konum: 'editoryal_tam_genislik_banner',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'minimalist_galeri_1',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'minimalist_galeri_2',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: false,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'minimalist_galeri_3',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: false,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'minimalist_galeri_4',
      }),
      videoSlotOlustur('vertical_video_1', {
        zorunluMu: false,
        sira: 8,
        konum: 'minimalist_dikey_video',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 9,
        konum: 'minimalist_hikaye_metni',
        maksUzunluk: 3000,
      }),
    ],
  }),
  sablonNesnesiOlustur({
    sablonId: 'sevgililer-romantik-mektup-v1',
    surum: 1,
    ozelGun: 'sevgililerGunu',
    tasarimTemasi: 'romantik',
    durum: SABLON_DURUMLARI.TASARLANDI,
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'kapak_hitap',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'mektup_imza',
      }),
      metinSlotOlustur('special_date', {
        zorunluMu: false,
        sira: 3,
        konum: 'romantik_tarih',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'kapak_portre',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'romantik_cift_1',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'romantik_cift_2',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: true,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'ani_kart_1',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: false,
        sira: 8,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'ani_kart_2',
      }),
      fotoSlotOlustur(6, {
        zorunluMu: false,
        sira: 9,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'kapanis_portre',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 10,
        konum: 'ana_ask_mektubu',
        maksUzunluk: 3000,
      }),
      metinSlotOlustur('personal_paragraph_2', {
        zorunluMu: false,
        sira: 11,
        konum: 'ikinci_ani_paragrafi',
        maksUzunluk: 2500,
      }),
      metinSlotOlustur('poem', {
        zorunluMu: true,
        sira: 12,
        konum: 'siir_bolumu',
        maksUzunluk: 1500,
        gorunumKurallari: { satirKoruma: true },
      }),
    ],
  }),
  sablonNesnesiOlustur({
    sablonId: 'anneler-romantik-hatira-v1',
    surum: 1,
    ozelGun: 'annelerGunu',
    tasarimTemasi: 'romantik',
    durum: SABLON_DURUMLARI.TASARLANDI,
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'kapak_hitap',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'mektup_imza',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 3,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'kapak_portre',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'ani_cift_1',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'ani_cift_2',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: false,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'ani_kart_1',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: false,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'ani_kart_2',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 8,
        konum: 'tesekkur_mektubu',
        maksUzunluk: 3000,
      }),
      metinSlotOlustur('poem', {
        zorunluMu: false,
        sira: 9,
        konum: 'siir_bolumu',
        maksUzunluk: 1500,
      }),
    ],
  }),
  sablonNesnesiOlustur({
    sablonId: 'dogumgunu-eglenceli-kutlama-v1',
    surum: 1,
    ozelGun: 'dogumGunu',
    tasarimTemasi: 'eglenceli',
    durum: SABLON_DURUMLARI.TASARLANDI,
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'kutlama_ust_baslik',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'kutlama_alt_imza',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 3,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'kapak_kare_foto',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'kolaj_sol',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: true,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'kolaj_orta',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: true,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'kolaj_sag',
      }),
      fotoSlotOlustur(5, {
        zorunluMu: false,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'final_surpriz_foto',
      }),
      videoSlotOlustur('vertical_video_1', {
        zorunluMu: false,
        sira: 8,
        konum: 'dikey_kutlama_videosu',
      }),
      metinSlotOlustur('short_message', {
        zorunluMu: true,
        sira: 9,
        konum: 'kutlama_kisa_not',
        maksUzunluk: 600,
      }),
    ],
  }),
]);

/**
 * Açıkça tasarlanmış özel gün + tema şablonları.
 * Her şablon yalnızca kendi tasarımının gerektirdiği slotları tanımlar.
 */
const ACIK_TASARLI_SABLONLAR = [
  ...VINTAGE_BAROK_SABLON_TANIMLARI.map(([ozelGun, sablonId, surum]) =>
    vintageBarokSablonOlustur({ ozelGun, sablonId, surum })
  ),

  ...ENERJIK_EDITORYAL_SABLON_TANIMLARI.map(([ozelGun, sablonId, surum]) =>
    enerjikEditoryalSablonOlustur({ ozelGun, sablonId, surum })
  ),

  ...ROMANTIK_MEKTUP_SABLON_TANIMLARI.map(([ozelGun, sablonId, surum]) =>
    romantikMektupSablonOlustur({ ozelGun, sablonId, surum })
  ),

  ...MINIMALIST_KANVA_SABLON_TANIMLARI.map(([ozelGun, sablonId, surum]) =>
    minimalistKanvaSablonOlustur({ ozelGun, sablonId, surum })
  ),

  sablonNesnesiOlustur({
    sablonId: 'mezuniyet-editorial-basari-v1',
    surum: 1,
    ozelGun: 'mezuniyet',
    tasarimTemasi: 'editorial',
    durum: SABLON_DURUMLARI.TASARLANDI,
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'kapak_mezun_adi',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'imza_alani',
      }),
      metinSlotOlustur('special_date', {
        zorunluMu: false,
        sira: 3,
        konum: 'mezuniyet_tarihi',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'ana_hikaye_fotografi',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: true,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.DIKEY,
        hedefOran: '4/5',
        konum: 'galeri_1',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: false,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'galeri_2',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: false,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.KARE,
        hedefOran: '1/1',
        konum: 'galeri_3',
      }),
      videoSlotOlustur('horizontal_video_1', {
        zorunluMu: false,
        sira: 8,
        konum: 'kutlama_videosu',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 9,
        konum: 'tebrik_mektubu',
        maksUzunluk: 3000,
      }),
    ],
  }),
];

export const ACIK_SABLON_HARITASI = Object.freeze(
  Object.fromEntries(
    ACIK_TASARLI_SABLONLAR.map((sablon) => [
      kombinasyonAnahtariOlustur(sablon.ozelGun, sablon.tasarimTemasi),
      sablon,
    ])
  )
);

function geciciSablonOlustur(ozelGun, tasarimTemasi) {
  return sablonNesnesiOlustur({
    sablonId: `gecici-${ozelGun}-${tasarimTemasi}-v1`,
    surum: 1,
    ozelGun,
    tasarimTemasi,
    durum: SABLON_DURUMLARI.GECICI,
    gecerliKombinasyonMu: true,
    neden: 'OZEL_SABLON_HENUZ_TANIMLANMADI',
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'kapak_alici',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'alt_imza',
      }),
      metinSlotOlustur('special_date', {
        zorunluMu: false,
        sira: 3,
        konum: 'kapak_tarih',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 4,
        beklenenYon: MEDYA_YONLERI.YATAY,
        hedefOran: '4/3',
        konum: 'ana_gorsel',
      }),
      fotoSlotOlustur(2, {
        zorunluMu: false,
        sira: 5,
        beklenenYon: MEDYA_YONLERI.SERBEST,
        hedefOran: '4/3',
        konum: 'galeri_2',
      }),
      fotoSlotOlustur(3, {
        zorunluMu: false,
        sira: 6,
        beklenenYon: MEDYA_YONLERI.SERBEST,
        hedefOran: '4/3',
        konum: 'galeri_3',
      }),
      fotoSlotOlustur(4, {
        zorunluMu: false,
        sira: 7,
        beklenenYon: MEDYA_YONLERI.SERBEST,
        hedefOran: '4/3',
        konum: 'galeri_4',
      }),
      videoSlotOlustur('horizontal_video_1', {
        zorunluMu: false,
        sira: 8,
        konum: 'video_alani',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 9,
        konum: 'ana_mektup',
        maksUzunluk: 3000,
      }),
    ],
  });
}

function yedekVarsayilanSablonOlustur({ ozelGun, tasarimTemasi, neden }) {
  return sablonNesnesiOlustur({
    sablonId: 'yedek-evrensel-v1',
    surum: 1,
    ozelGun: null,
    tasarimTemasi: null,
    durum: SABLON_DURUMLARI.YEDEK_VARSAYILAN,
    gecerliKombinasyonMu: false,
    neden,
    istenilenOzelGun: ozelGun ?? null,
    istenilenTema: tasarimTemasi ?? null,
    slotlar: [
      metinSlotOlustur('recipient_name', {
        zorunluMu: true,
        sira: 1,
        konum: 'kapak_alici',
      }),
      metinSlotOlustur('sender_name', {
        zorunluMu: true,
        sira: 2,
        konum: 'alt_imza',
      }),
      fotoSlotOlustur(1, {
        zorunluMu: true,
        sira: 3,
        beklenenYon: MEDYA_YONLERI.SERBEST,
        hedefOran: '4/3',
        konum: 'ana_gorsel',
      }),
      metinSlotOlustur('personal_paragraph', {
        zorunluMu: true,
        sira: 4,
        konum: 'ana_mektup',
        maksUzunluk: 3000,
      }),
    ],
  });
}

/**
 * Seçilen özel gün ve tema çiftini deterministik olarak şablona çözer.
 * - Açıkça tasarlanmış bir eşleşme varsa onu döner (`durum: 'tasarlandi'`).
 * - Geçerli bir özel gün + tema kombinasyonunun henüz özel şablonu yoksa
 *   bunu gizlemeden geçici şablon üretir (`durum: 'gecici'`).
 * - Geçersiz/eksik seçimlerde başka bir özel günün veya temanın şablonunu sessizce
 *   dönmez; açıkça işaretlenmiş güvenli yedek şablonu döner (`durum: 'yedek_varsayilan'`).
 */
export function sablonGetir(ozelGun, tasarimTemasi) {
  const gecerliGunMu =
    typeof ozelGun === 'string' && GECERLI_OZEL_GUN_ANAHTARLARI.has(ozelGun);
  const gecerliTemaMu =
    typeof tasarimTemasi === 'string' &&
    GECERLI_TEMA_ANAHTARLARI.has(tasarimTemasi);

  if (!gecerliGunMu || !gecerliTemaMu) {
    let neden = 'EKSIK_SECIM';
    if (ozelGun && !gecerliGunMu && tasarimTemasi && !gecerliTemaMu) {
      neden = 'GECERSIZ_GUN_VE_TEMA';
    } else if (ozelGun && !gecerliGunMu) {
      neden = 'GECERSIZ_OZEL_GUN';
    } else if (tasarimTemasi && !gecerliTemaMu) {
      neden = 'GECERSIZ_TEMA';
    }

    return yedekVarsayilanSablonOlustur({
      ozelGun,
      tasarimTemasi,
      neden,
    });
  }

  const anahtar = kombinasyonAnahtariOlustur(ozelGun, tasarimTemasi);
  if (ACIK_SABLON_HARITASI[anahtar]) {
    return ACIK_SABLON_HARITASI[anahtar];
  }

  return geciciSablonOlustur(ozelGun, tasarimTemasi);
}

const ACIK_SABLON_ID_HARITASI = Object.freeze(
  Object.fromEntries(
    [...ACIK_TASARLI_SABLONLAR, ...GECMIS_SURUM_SABLONLAR].map((sablon) => [
      `${sablon.sablonId}::${sablon.surum}`,
      sablon,
    ])
  )
);

/**
 * Veritabanında saklanan sablonId ve sablonSurumu bilgisiyle exact şablonu çözer.
 * - Açık tasarımlı (ve geçmiş v1) şablonlarda kayıtlı sürümüyle birebir eşleşen şablonu döner.
 * - Geçici şablonlarda (`gecici-{ozelGun}-{tema}-v1`) yalnızca geçerli özel gün ve
 *   tema ile eşleşiyorsa geçici şablonu döner (daha önce geçici yayınlanan siteler de okunur).
 * - Kimlik boş, tanımsız, yedek veya uyumsuzsa `null` döner (eski hediyeler
 *   legacy yoluna devam eder; bozuk veriyle yanlış şablon açılmaz).
 */
export function sablonIdIleGetir(
  sablonId,
  sablonSurumu = 1,
  ozelGun = null,
  tasarimTemasi = null
) {
  if (typeof sablonId !== 'string' || !sablonId.trim()) {
    return null;
  }
  const surum =
    typeof sablonSurumu === 'number' && Number.isInteger(sablonSurumu)
      ? sablonSurumu
      : 1;
  if (surum < 1) {
    return null;
  }

  const temizId = sablonId.trim();
  const acik = ACIK_SABLON_ID_HARITASI[`${temizId}::${surum}`];
  if (acik) {
    if (ozelGun && acik.ozelGun !== ozelGun) return null;
    if (tasarimTemasi && acik.tasarimTemasi !== tasarimTemasi) return null;
    return acik;
  }

  const gecerliGunMu =
    typeof ozelGun === 'string' && GECERLI_OZEL_GUN_ANAHTARLARI.has(ozelGun);
  const gecerliTemaMu =
    typeof tasarimTemasi === 'string' &&
    GECERLI_TEMA_ANAHTARLARI.has(tasarimTemasi);

  if (gecerliGunMu && gecerliTemaMu) {
    const beklenenGecici = `gecici-${ozelGun}-${tasarimTemasi}-v1`;
    if (temizId === beklenenGecici && surum === 1) {
      return geciciSablonOlustur(ozelGun, tasarimTemasi);
    }
  }

  return null;
}

/**
 * Tüm 10 özel gün × 6 tema kombinasyonunun şablon durumunu raporlar.
 * Tasarlanmış kombinasyonlarla geçici şablon kullanan kombinasyonları ayırır.
 */
export function sablonMatrisiRaporla() {
  const tasarlananlar = [];
  const geciciler = [];

  for (const gun of olusturmaOzelGunleri) {
    for (const tema of tasarimTemalariVerisi) {
      const sablon = sablonGetir(gun.anahtar, tema.anahtar);
      const ozet = {
        ozelGun: gun.anahtar,
        tasarimTemasi: tema.anahtar,
        sablonId: sablon.sablonId,
        durum: sablon.durum,
      };
      if (sablon.tasarlandiMi) {
        tasarlananlar.push(ozet);
      } else {
        geciciler.push(ozet);
      }
    }
  }

  return {
    toplamKombinasyon: tasarlananlar.length + geciciler.length,
    tasarlananlar,
    geciciler,
  };
}

function medyaKaydiGecerliMi(slot, medyaKaydi) {
  if (!medyaKaydi || typeof medyaKaydi !== 'object') {
    return { gecerli: false, neden: 'EKSIK' };
  }

  if (medyaKaydi.tur && medyaKaydi.tur !== slot.tur) {
    return { gecerli: false, neden: 'TUR_UYUSMAZLIGI' };
  }

  const icerikVarMi = Boolean(
    medyaKaydi.dosya ||
      medyaKaydi.onizlemeUrl ||
      medyaKaydi.dosyaYolu ||
      medyaKaydi.id
  );
  if (!icerikVarMi) {
    return { gecerli: false, neden: 'EKSIK' };
  }

  return { gecerli: true, neden: null };
}

/**
 * Verilen şablon için zorunlu ve isteğe bağlı slot durumlarını doğrular.
 * Zorunlu fotoğraf, video ve metin eksiklerini tekil slot kimlikleriyle döner.
 * İsteğe bağlı boş slotları hata olarak işaretlemez.
 */
export function sablonEksikleriniBul(
  sablon,
  slotMetinleri = {},
  slotMedyalari = {}
) {
  const guvenliMetinler =
    slotMetinleri && typeof slotMetinleri === 'object' ? slotMetinleri : {};
  const guvenliMedyalar =
    slotMedyalari && typeof slotMedyalari === 'object' ? slotMedyalari : {};

  if (!sablon || !Array.isArray(sablon.slotlar)) {
    return {
      tamamMi: false,
      sablonGecerliMi: false,
      toplamZorunluSayisi: 0,
      doluZorunluSayisi: 0,
      doluSlotSayisi: 0,
      eksikZorunluSlotlar: [],
      eksikZorunluFotograflar: [],
      eksikZorunluVideolar: [],
      eksikZorunluMetinler: [],
      eksikOpsiyonelSlotlar: [],
      turUyusmazliklari: [],
      limitAsimlari: [],
    };
  }

  const eksikZorunluSlotlar = [];
  const eksikZorunluFotograflar = [];
  const eksikZorunluVideolar = [];
  const eksikZorunluMetinler = [];
  const eksikOpsiyonelSlotlar = [];
  const turUyusmazliklari = [];
  const limitAsimlari = [];

  let toplamZorunluSayisi = 0;
  let doluZorunluSayisi = 0;
  let doluSlotSayisi = 0;

  for (const slot of sablon.slotlar) {
    if (slot.zorunluMu) {
      toplamZorunluSayisi += 1;
    }

    if (slot.tur === SLOT_TURLERI.FOTOGRAF || slot.tur === SLOT_TURLERI.VIDEO) {
      const medyaKaydi = guvenliMedyalar[slot.slotId];
      const kontrol = medyaKaydiGecerliMi(slot, medyaKaydi);

      if (kontrol.gecerli) {
        doluSlotSayisi += 1;
        if (slot.zorunluMu) {
          doluZorunluSayisi += 1;
        }
        continue;
      }

      if (kontrol.neden === 'TUR_UYUSMAZLIGI') {
        turUyusmazliklari.push({
          slotId: slot.slotId,
          beklenenTur: slot.tur,
          gelenTur: medyaKaydi?.tur || null,
          baslik: slot.baslik,
        });
      }

      const eksikBilgi = {
        slotId: slot.slotId,
        tur: slot.tur,
        sira: slot.sira,
        baslik: slot.baslik,
        eksikMesaji: slot.eksikMesaji,
        konum: slot.konum,
        zorunluMu: slot.zorunluMu,
      };

      if (slot.zorunluMu) {
        eksikZorunluSlotlar.push(eksikBilgi);
        if (slot.tur === SLOT_TURLERI.FOTOGRAF) {
          eksikZorunluFotograflar.push(eksikBilgi);
        } else {
          eksikZorunluVideolar.push(eksikBilgi);
        }
      } else {
        eksikOpsiyonelSlotlar.push(eksikBilgi);
      }
      continue;
    }

    // Metin / tarih / şiir slotları
    const hamDeger = guvenliMetinler[slot.slotId];
    const temizDeger = typeof hamDeger === 'string' ? hamDeger.trim() : '';

    if (temizDeger.length > 0) {
      doluSlotSayisi += 1;
      if (slot.zorunluMu) {
        doluZorunluSayisi += 1;
      }
      if (slot.maksUzunluk && temizDeger.length > slot.maksUzunluk) {
        limitAsimlari.push({
          slotId: slot.slotId,
          tur: slot.tur,
          baslik: slot.baslik,
          mevcutUzunluk: temizDeger.length,
          maksUzunluk: slot.maksUzunluk,
        });
      }
      continue;
    }

    const eksikBilgi = {
      slotId: slot.slotId,
      tur: slot.tur,
      sira: slot.sira,
      baslik: slot.baslik,
      eksikMesaji: slot.eksikMesaji,
      konum: slot.konum,
      zorunluMu: slot.zorunluMu,
    };

    if (slot.zorunluMu) {
      eksikZorunluSlotlar.push(eksikBilgi);
      eksikZorunluMetinler.push(eksikBilgi);
    } else {
      eksikOpsiyonelSlotlar.push(eksikBilgi);
    }
  }

  return {
    tamamMi:
      eksikZorunluSlotlar.length === 0 &&
      turUyusmazliklari.length === 0 &&
      limitAsimlari.length === 0,
    sablonGecerliMi: true,
    toplamZorunluSayisi,
    doluZorunluSayisi,
    doluSlotSayisi,
    eksikZorunluSlotlar,
    eksikZorunluFotograflar,
    eksikZorunluVideolar,
    eksikZorunluMetinler,
    eksikOpsiyonelSlotlar,
    turUyusmazliklari,
    limitAsimlari,
  };
}

/**
 * Tekil bir dosyanın hedef slotun MIME ve boyut kurallarına uyup uymadığını kontrol eder.
 */
export function slotDosyaKabulKontrolu(slot, dosya) {
  if (!slot || !dosya) {
    return { gecerliMi: false, hataKodu: 'GECERSIZ_SLOT_VEYA_DOSYA' };
  }
  if (
    slot.tur !== SLOT_TURLERI.FOTOGRAF &&
    slot.tur !== SLOT_TURLERI.VIDEO
  ) {
    return { gecerliMi: false, hataKodu: 'MEDYA_SLOTU_DEGIL' };
  }

  const hamMime = typeof dosya.mimeTuru === 'string' ? dosya.mimeTuru : dosya.type;
  const normalMime = mimeTuruNormalizeEt(hamMime);
  const uzantiDeseni =
    slot.tur === SLOT_TURLERI.VIDEO
      ? /\.(mp4|webm|mov)$/i
      : /\.(jpe?g|png|webp|gif)$/i;
  const dosyaAdi = dosya.ad || dosya.name || '';
  const uzantiUygunMu = !normalMime && uzantiDeseni.test(dosyaAdi);

  if (
    Array.isArray(slot.izinliMimeler) &&
    !slot.izinliMimeler.includes(normalMime) &&
    !uzantiUygunMu
  ) {
    return { gecerliMi: false, hataKodu: 'DESTEKLENMEYEN_DOSYA' };
  }

  const boyut = Number(dosya.boyut ?? dosya.size ?? 0);
  if (!Number.isFinite(boyut) || boyut <= 0) {
    return { gecerliMi: false, hataKodu: 'GECERSIZ_DOSYA_BOYUTU' };
  }
  if (slot.maksBoyut && boyut > slot.maksBoyut) {
    return { gecerliMi: false, hataKodu: 'DOSYA_BOYUTU_ASIMI' };
  }

  return { gecerliMi: true, hataKodu: null };
}

/**
 * Şablon sırasına göre bir sonraki boş ve uygun fotoğraf slotunu döner.
 * Dolu slotları hiçbir zaman seçmez.
 */
export function uygunBosFotografSlotunuBul(
  sablon,
  slotMedyalari = {},
  ayrilanSlotlar = new Set()
) {
  if (!sablon || !Array.isArray(sablon.slotlar)) {
    return null;
  }

  const guvenliMedyalar =
    slotMedyalari && typeof slotMedyalari === 'object' ? slotMedyalari : {};

  for (const slot of sablon.slotlar) {
    if (slot.tur !== SLOT_TURLERI.FOTOGRAF) continue;
    if (ayrilanSlotlar.has(slot.slotId)) continue;
    if (guvenliMedyalar[slot.slotId]) continue;
    return slot;
  }

  return null;
}

/**
 * Toplu yüklenen fotoğrafları şablon sırasındaki boş fotoğraf slotlarına sırayla yerleştirir.
 * Zaten dolu olan hiçbir slotun üzerine yazmaz; boş slot kalmazsa artanları ayrı döner.
 */
export function topluFotograflariSlotlaraAta({
  sablon,
  yeniFotograflar = [],
  mevcutSlotMedyalari = {},
}) {
  const guncelSlotMedyalari = { ...(mevcutSlotMedyalari || {}) };
  const ayrilanSlotlar = new Set(
    Object.entries(guncelSlotMedyalari)
      .filter(([, deger]) => Boolean(deger))
      .map(([slotId]) => slotId)
  );
  const atamalar = [];
  const yerlesmeyenFotograflar = [];

  for (const fotograf of yeniFotograflar || []) {
    const hedefSlot = uygunBosFotografSlotunuBul(
      sablon,
      guncelSlotMedyalari,
      ayrilanSlotlar
    );

    if (!hedefSlot) {
      yerlesmeyenFotograflar.push({
        fotograf,
        neden: 'BOS_FOTOGRAF_SLOTU_YOK',
      });
      continue;
    }

    const dosyaKontrol = slotDosyaKabulKontrolu(hedefSlot, fotograf);
    if (!dosyaKontrol.gecerliMi) {
      yerlesmeyenFotograflar.push({
        fotograf,
        neden: dosyaKontrol.hataKodu,
      });
      continue;
    }

    guncelSlotMedyalari[hedefSlot.slotId] = {
      ...fotograf,
      tur: SLOT_TURLERI.FOTOGRAF,
      slotId: hedefSlot.slotId,
    };
    ayrilanSlotlar.add(hedefSlot.slotId);
    atamalar.push({
      slotId: hedefSlot.slotId,
      fotograf: guncelSlotMedyalari[hedefSlot.slotId],
    });
  }

  return {
    guncelSlotMedyalari,
    atamalar,
    yerlesmeyenFotograflar,
  };
}

/**
 * Tema veya özel gün değiştirildiğinde kullanıcının mevcut içeriklerinin
 * hedef şablonla semantik uyumluluğunu hesaplar.
 * Hedef şablonda bulunmayan slotlardaki verileri silmez ve farklı anlamdaki
 * slotlara (ör. poem -> personal_paragraph) otomatik dönüştürmez.
 */
export function sablonIcerikUyumluluguAnalizEt({
  hedefSablon,
  slotMetinleri = {},
  slotMedyalari = {},
}) {
  const hedefSlotHaritasi = new Map(
    (hedefSablon?.slotlar || []).map((slot) => [slot.slotId, slot])
  );

  const kullanilanMetinSlotlari = [];
  const korunanKullanilmayanMetinler = [];

  for (const [slotId, deger] of Object.entries(slotMetinleri || {})) {
    if (typeof deger !== 'string' || !deger.trim()) continue;
    const hedefSlot = hedefSlotHaritasi.get(slotId);
    if (hedefSlot && METIN_SLOT_TURLERI.has(hedefSlot.tur)) {
      kullanilanMetinSlotlari.push(slotId);
    } else {
      korunanKullanilmayanMetinler.push(slotId);
    }
  }

  const kullanilanMedyaSlotlari = [];
  const korunanKullanilmayanMedyalar = [];

  for (const [slotId, medya] of Object.entries(slotMedyalari || {})) {
    if (!medya) continue;
    const hedefSlot = hedefSlotHaritasi.get(slotId);
    if (hedefSlot && (!medya.tur || medya.tur === hedefSlot.tur)) {
      kullanilanMedyaSlotlari.push(slotId);
    } else {
      korunanKullanilmayanMedyalar.push(slotId);
    }
  }

  const eksikler = sablonEksikleriniBul(
    hedefSablon,
    slotMetinleri,
    slotMedyalari
  );

  return {
    kullanilanMetinSlotlari,
    korunanKullanilmayanMetinler,
    kullanilanMedyaSlotlari,
    korunanKullanilmayanMedyalar,
    eksikler,
  };
}
