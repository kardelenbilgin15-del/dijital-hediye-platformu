import {
  DESTEKLENEN_GORSEL_MIMELERI,
  DESTEKLENEN_VIDEO_MIMELERI,
  GECERLI_OZEL_GUNLER,
  GECERLI_TEMALAR,
  MAKS_FOTOGRAF_BOYUTU,
  MAKS_VIDEO_BOYUTU,
} from './guvenlik.ts';

export type SunucuSlotTuru =
  | 'fotograf'
  | 'video'
  | 'kisa_metin'
  | 'uzun_metin'
  | 'siir'
  | 'tarih';

export interface SunucuSlotTanimi {
  slotId: string;
  tur: SunucuSlotTuru;
  zorunluMu: boolean;
  maksUzunluk: number | null;
  maksBoyut: number | null;
  izinliMimeler: Set<string> | null;
}

export interface SunucuSablonTanimi {
  sablonId: string;
  surum: number;
  ozelGun: string;
  tasarimTemasi: string;
  geciciMi: boolean;
  slotlar: SunucuSlotTanimi[];
}

const METIN_TURLERI = new Set<SunucuSlotTuru>([
  'kisa_metin',
  'uzun_metin',
  'siir',
  'tarih',
]);

function metinSlot(
  slotId: string,
  tur: 'kisa_metin' | 'uzun_metin' | 'siir' | 'tarih',
  zorunluMu: boolean,
  maksUzunluk: number
): SunucuSlotTanimi {
  return {
    slotId,
    tur,
    zorunluMu,
    maksUzunluk,
    maksBoyut: null,
    izinliMimeler: null,
  };
}

function fotoSlot(numara: number, zorunluMu: boolean): SunucuSlotTanimi {
  return {
    slotId: `photo_${numara}`,
    tur: 'fotograf',
    zorunluMu,
    maksUzunluk: null,
    maksBoyut: MAKS_FOTOGRAF_BOYUTU,
    izinliMimeler: DESTEKLENEN_GORSEL_MIMELERI,
  };
}

function videoSlot(
  slotId: 'horizontal_video_1' | 'vertical_video_1',
  zorunluMu: boolean
): SunucuSlotTanimi {
  return {
    slotId,
    tur: 'video',
    zorunluMu,
    maksUzunluk: null,
    maksBoyut: MAKS_VIDEO_BOYUTU,
    izinliMimeler: DESTEKLENEN_VIDEO_MIMELERI,
  };
}

function fotoSlotlari(
  toplamSayi: number,
  zorunluSayi: number
): SunucuSlotTanimi[] {
  return Array.from({ length: toplamSayi }, (_, indeks) =>
    fotoSlot(indeks + 1, indeks + 1 <= zorunluSayi)
  );
}

/**
 * src/veri/sablonTanimlari.js icindeki ACIK_TASARLI_SABLONLAR ile birebir uyumlu
 * sunucu dogrulama kaydi.
 */
export const SUNUCU_ACIK_SABLONLAR: SunucuSablonTanimi[] = [
  {
    sablonId: 'yildonumu-vintage-arsiv-v1',
    surum: 1,
    ozelGun: 'yildonumu',
    tasarimTemasi: 'vintage',
    geciciMi: false,
    slotlar: [
      metinSlot('recipient_name', 'kisa_metin', true, 60),
      metinSlot('sender_name', 'kisa_metin', true, 60),
      metinSlot('special_date', 'tarih', false, 20),
      ...fotoSlotlari(8, 6),
      videoSlot('horizontal_video_1', false),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
      metinSlot('poem', 'siir', false, 1500),
    ],
  },
  {
    sablonId: 'dogumgunu-eglenceli-kutlama-v1',
    surum: 1,
    ozelGun: 'dogumGunu',
    tasarimTemasi: 'eglenceli',
    geciciMi: false,
    slotlar: [
      metinSlot('recipient_name', 'kisa_metin', true, 60),
      metinSlot('sender_name', 'kisa_metin', true, 60),
      ...fotoSlotlari(5, 4),
      videoSlot('vertical_video_1', false),
      metinSlot('short_message', 'uzun_metin', true, 600),
    ],
  },
  {
    sablonId: 'sevgililer-romantik-mektup-v1',
    surum: 1,
    ozelGun: 'sevgililerGunu',
    tasarimTemasi: 'romantik',
    geciciMi: false,
    slotlar: [
      metinSlot('recipient_name', 'kisa_metin', true, 60),
      metinSlot('sender_name', 'kisa_metin', true, 60),
      metinSlot('special_date', 'tarih', false, 20),
      ...fotoSlotlari(6, 4),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
      metinSlot('personal_paragraph_2', 'uzun_metin', false, 2500),
      metinSlot('poem', 'siir', true, 1500),
    ],
  },
  {
    sablonId: 'yildonumu-minimalist-editoryal-v1',
    surum: 1,
    ozelGun: 'yildonumu',
    tasarimTemasi: 'minimalist',
    geciciMi: false,
    slotlar: [
      metinSlot('recipient_name', 'kisa_metin', true, 60),
      metinSlot('sender_name', 'kisa_metin', true, 60),
      metinSlot('special_date', 'tarih', false, 20),
      ...fotoSlotlari(6, 3),
      videoSlot('horizontal_video_1', false),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
    ],
  },
  {
    sablonId: 'dogumgunu-minimalist-editoryal-v1',
    surum: 1,
    ozelGun: 'dogumGunu',
    tasarimTemasi: 'minimalist',
    geciciMi: false,
    slotlar: [
      metinSlot('recipient_name', 'kisa_metin', true, 60),
      metinSlot('sender_name', 'kisa_metin', true, 60),
      ...fotoSlotlari(5, 3),
      videoSlot('vertical_video_1', false),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
    ],
  },
  {
    sablonId: 'mezuniyet-editorial-basari-v1',
    surum: 1,
    ozelGun: 'mezuniyet',
    tasarimTemasi: 'editorial',
    geciciMi: false,
    slotlar: [
      metinSlot('recipient_name', 'kisa_metin', true, 60),
      metinSlot('sender_name', 'kisa_metin', true, 60),
      metinSlot('special_date', 'tarih', false, 20),
      ...fotoSlotlari(4, 2),
      videoSlot('horizontal_video_1', false),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
    ],
  },
  {
    sablonId: 'anneler-romantik-hatira-v1',
    surum: 1,
    ozelGun: 'annelerGunu',
    tasarimTemasi: 'romantik',
    geciciMi: false,
    slotlar: [
      metinSlot('recipient_name', 'kisa_metin', true, 60),
      metinSlot('sender_name', 'kisa_metin', true, 60),
      ...fotoSlotlari(5, 3),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
      metinSlot('poem', 'siir', false, 1500),
    ],
  },
];

const ACIK_SABLON_KIMLIK_HARITASI = new Map<string, SunucuSablonTanimi>(
  SUNUCU_ACIK_SABLONLAR.map((s) => [`${s.sablonId}::${s.surum}`, s])
);

const ACIK_KOMBINASYON_SETI = new Set<string>(
  SUNUCU_ACIK_SABLONLAR.map((s) => `${s.ozelGun}::${s.tasarimTemasi}`)
);

function sunucuGeciciSablonOlustur(
  ozelGun: string,
  tasarimTemasi: string
): SunucuSablonTanimi {
  return {
    sablonId: `gecici-${ozelGun}-${tasarimTemasi}-v1`,
    surum: 1,
    ozelGun,
    tasarimTemasi,
    geciciMi: true,
    slotlar: [
      metinSlot('recipient_name', 'kisa_metin', true, 60),
      metinSlot('sender_name', 'kisa_metin', true, 60),
      metinSlot('special_date', 'tarih', false, 20),
      ...fotoSlotlari(4, 1),
      videoSlot('horizontal_video_1', false),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
    ],
  };
}

/**
 * Gönderilen sablonId ve sablonSurumu değerlerini ozelGun + tasarimTemasi ile doğrular.
 * Geçersiz, yedek ('yedek-evrensel-v1'), sürümü uyumsuz veya başka özel gün/temaya ait
 * şablon kimliklerini kesinlikle reddeder.
 */
export function sunucuSablonDogrula({
  sablonId,
  sablonSurumu,
  ozelGun,
  tasarimTemasi,
}: {
  sablonId: unknown;
  sablonSurumu: unknown;
  ozelGun: string;
  tasarimTemasi: string;
}):
  | { gecerli: true; sablon: SunucuSablonTanimi }
  | { gecerli: false; hataKodu: string } {
  if (
    typeof sablonId !== 'string' ||
    !sablonId.trim() ||
    typeof sablonSurumu !== 'number' ||
    !Number.isInteger(sablonSurumu) ||
    sablonSurumu < 1
  ) {
    return { gecerli: false, hataKodu: 'GECERSIZ_SABLON' };
  }

  if (!GECERLI_OZEL_GUNLER.has(ozelGun) || !GECERLI_TEMALAR.has(tasarimTemasi)) {
    return { gecerli: false, hataKodu: 'GECERSIZ_SECIMLER' };
  }

  const temizId = sablonId.trim();
  const acik = ACIK_SABLON_KIMLIK_HARITASI.get(`${temizId}::${sablonSurumu}`);
  if (acik) {
    if (acik.ozelGun !== ozelGun || acik.tasarimTemasi !== tasarimTemasi) {
      return { gecerli: false, hataKodu: 'GECERSIZ_SABLON' };
    }
    return { gecerli: true, sablon: acik };
  }

  // Açık tasarımlı bir kombinasyonun yerine geçici kimlik kullanılamaz
  if (ACIK_KOMBINASYON_SETI.has(`${ozelGun}::${tasarimTemasi}`)) {
    return { gecerli: false, hataKodu: 'GECERSIZ_SABLON' };
  }

  const beklenenGecici = `gecici-${ozelGun}-${tasarimTemasi}-v1`;
  if (temizId === beklenenGecici && sablonSurumu === 1) {
    return {
      gecerli: true,
      sablon: sunucuGeciciSablonOlustur(ozelGun, tasarimTemasi),
    };
  }

  return { gecerli: false, hataKodu: 'GECERSIZ_SABLON' };
}

/**
 * Şablonun tanımladığı metin slotlarını doğrular, temizler ve zorunlu eksikleri yakalar.
 */
export function sunucuSlotMetinleriDogrula(
  sablon: SunucuSablonTanimi,
  ham: unknown
):
  | { gecerli: true; slotMetinleri: Record<string, string> }
  | { gecerli: false; hataKodu: string } {
  if (ham !== undefined && ham !== null) {
    if (typeof ham !== 'object' || Array.isArray(ham)) {
      return { gecerli: false, hataKodu: 'GECERSIZ_SABLON' };
    }
  }

  const kaynak =
    ham && typeof ham === 'object' ? (ham as Record<string, unknown>) : {};
  const izinliMetinSlotlari = new Map<string, SunucuSlotTanimi>(
    sablon.slotlar
      .filter((s) => METIN_TURLERI.has(s.tur))
      .map((s) => [s.slotId, s])
  );

  for (const [anahtar, deger] of Object.entries(kaynak)) {
    const slot = izinliMetinSlotlari.get(anahtar);
    if (!slot) {
      return { gecerli: false, hataKodu: 'GECERSIZ_SABLON' };
    }
    if (typeof deger !== 'string') {
      return { gecerli: false, hataKodu: 'GECERSIZ_SABLON' };
    }
    const temiz = deger.trim();
    if (slot.maksUzunluk !== null && temiz.length > slot.maksUzunluk) {
      return { gecerli: false, hataKodu: 'SLOT_LIMIT_ASIMI' };
    }
  }

  const temizSlotMetinleri: Record<string, string> = {};
  for (const slot of izinliMetinSlotlari.values()) {
    const hamDeger = kaynak[slot.slotId];
    const temiz = typeof hamDeger === 'string' ? hamDeger.trim() : '';
    if (slot.zorunluMu && !temiz) {
      return { gecerli: false, hataKodu: 'EKSIK_ZORUNLU_ALAN' };
    }
    if (temiz) {
      temizSlotMetinleri[slot.slotId] = temiz;
    }
  }

  return { gecerli: true, slotMetinleri: temizSlotMetinleri };
}

/**
 * Şablon modunda yüklenen tüm medya öğelerinin slot kimliklerini, tür uyumluluğunu,
 * tekilliklerini ve zorunlu medya slotlarını doğrular.
 */
export function sunucuSlotMedyalariDogrula(
  sablon: SunucuSablonTanimi,
  medyalar: Array<{
    tur: 'fotograf' | 'video';
    mimeTuru: string;
    boyut: number;
    slotId: string | null;
  }>
): { gecerli: true } | { gecerli: false; hataKodu: string } {
  const medyaSlotHaritasi = new Map<string, SunucuSlotTanimi>(
    sablon.slotlar
      .filter((s) => s.tur === 'fotograf' || s.tur === 'video')
      .map((s) => [s.slotId, s])
  );

  const kullanilanSlotlar = new Set<string>();

  for (const m of medyalar) {
    if (!m.slotId) {
      return { gecerli: false, hataKodu: 'GECERSIZ_SLOT_MEDYASI' };
    }
    const slot = medyaSlotHaritasi.get(m.slotId);
    if (!slot) {
      return { gecerli: false, hataKodu: 'GECERSIZ_SLOT_MEDYASI' };
    }
    if (slot.tur !== m.tur) {
      return { gecerli: false, hataKodu: 'GECERSIZ_SLOT_MEDYASI' };
    }
    if (kullanilanSlotlar.has(m.slotId)) {
      return { gecerli: false, hataKodu: 'GECERSIZ_SLOT_MEDYASI' };
    }
    if (slot.izinliMimeler && !slot.izinliMimeler.has(m.mimeTuru)) {
      return { gecerli: false, hataKodu: 'DESTEKLENMEYEN_DOSYA' };
    }
    if (slot.maksBoyut !== null && m.boyut > slot.maksBoyut) {
      return { gecerli: false, hataKodu: 'DOSYA_BOYUTU_ASIMI' };
    }
    kullanilanSlotlar.add(m.slotId);
  }

  for (const slot of medyaSlotHaritasi.values()) {
    if (slot.zorunluMu && !kullanilanSlotlar.has(slot.slotId)) {
      return { gecerli: false, hataKodu: 'EKSIK_ZORUNLU_ALAN' };
    }
  }

  return { gecerli: true };
}
