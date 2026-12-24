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
  slotId:
    | 'horizontal_video_1'
    | 'vertical_video_1'
    | 'vertical_video_2'
    | 'vertical_video_3',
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

function minimalistKanvaSunucuSablonu({
  ozelGun,
  sablonId,
  surum,
}: {
  ozelGun: string;
  sablonId: string;
  surum: number;
}): SunucuSablonTanimi {
  return {
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi: 'minimalist',
    geciciMi: false,
    slotlar: [
      metinSlot('sender_name', 'kisa_metin', true, 60),
      ...fotoSlotlari(7, 7),
      videoSlot('vertical_video_1', true),
      videoSlot('vertical_video_2', true),
      videoSlot('vertical_video_3', true),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
      metinSlot('personal_paragraph_2', 'uzun_metin', true, 2500),
      metinSlot('poem', 'siir', true, 1500),
    ].sort((a, b) => {
      const sira = [
        'sender_name',
        'photo_1',
        'photo_2',
        'photo_3',
        'personal_paragraph',
        'photo_4',
        'personal_paragraph_2',
        'vertical_video_1',
        'vertical_video_2',
        'photo_5',
        'poem',
        'photo_6',
        'vertical_video_3',
        'photo_7',
      ];
      return sira.indexOf(a.slotId) - sira.indexOf(b.slotId);
    }),
  };
}

function vintageBarokSunucuSablonu({
  ozelGun,
  sablonId,
  surum,
}: {
  ozelGun: string;
  sablonId: string;
  surum: number;
}): SunucuSablonTanimi {
  const sira = [
    'special_date',
    'photo_1',
    'photo_2',
    'note_1',
    'note_2',
    'photo_3',
    'photo_4',
    'note_3',
    'personal_paragraph',
    'vertical_video_1',
    'photo_5',
    'photo_6',
    'photo_7',
  ];

  return {
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi: 'vintage',
    geciciMi: false,
    slotlar: [
      metinSlot('special_date', 'tarih', true, 20),
      ...fotoSlotlari(7, 7),
      metinSlot('note_1', 'kisa_metin', true, 280),
      metinSlot('note_2', 'kisa_metin', true, 280),
      metinSlot('note_3', 'kisa_metin', true, 280),
      metinSlot('personal_paragraph', 'uzun_metin', true, 3000),
      videoSlot('vertical_video_1', true),
    ].sort((a, b) => sira.indexOf(a.slotId) - sira.indexOf(b.slotId)),
  };
}

function romantikMektupSunucuSablonu({
  ozelGun,
  sablonId,
  surum,
}: {
  ozelGun: string;
  sablonId: string;
  surum: number;
}): SunucuSablonTanimi {
  const sira = [
    'vertical_video_1',
    'photo_1',
    'yazi_1',
    'photo_2',
    'yazi_2',
    'photo_3',
    'yazi_3',
    'photo_4',
    'yazi_4',
    'yazi_5',
    'photo_5',
    'yazi_6',
  ];

  return {
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi: 'romantik',
    geciciMi: false,
    slotlar: [
      videoSlot('vertical_video_1', true),
      ...fotoSlotlari(5, 5),
      metinSlot('yazi_1', 'kisa_metin', true, 180),
      metinSlot('yazi_2', 'kisa_metin', true, 180),
      metinSlot('yazi_3', 'kisa_metin', true, 180),
      metinSlot('yazi_4', 'kisa_metin', true, 180),
      metinSlot('yazi_5', 'uzun_metin', true, 3000),
      metinSlot('yazi_6', 'kisa_metin', true, 60),
    ].sort((a, b) => sira.indexOf(a.slotId) - sira.indexOf(b.slotId)),
  };
}

function enerjikEditoryalSunucuSablonu({
  ozelGun,
  sablonId,
  surum,
}: {
  ozelGun: string;
  sablonId: string;
  surum: number;
}): SunucuSablonTanimi {
  const sira = [
    'tarih',
    'photo_1',
    'photo_2',
    'not_1',
    'photo_3',
    'not_2',
    'photo_4',
    'not_3',
    'not_4',
    'not_5',
    'vertical_video_1',
    'photo_5',
    'not_6',
    'photo_6',
    'not_7',
    'photo_7',
    'not_8',
    'not_9',
    'letter_1',
    'sender_name',
  ];

  return {
    sablonId,
    surum,
    ozelGun,
    tasarimTemasi: 'eglenceli',
    geciciMi: false,
    slotlar: [
      metinSlot('tarih', 'tarih', true, 20),
      ...fotoSlotlari(7, 7),
      videoSlot('vertical_video_1', true),
      metinSlot('not_1', 'kisa_metin', true, 160),
      metinSlot('not_2', 'kisa_metin', true, 160),
      metinSlot('not_3', 'kisa_metin', true, 160),
      metinSlot('not_4', 'kisa_metin', true, 280),
      metinSlot('not_5', 'kisa_metin', true, 280),
      metinSlot('not_6', 'kisa_metin', true, 160),
      metinSlot('not_7', 'kisa_metin', true, 160),
      metinSlot('not_8', 'kisa_metin', true, 160),
      metinSlot('not_9', 'uzun_metin', true, 2000),
      metinSlot('letter_1', 'uzun_metin', true, 3000),
      metinSlot('sender_name', 'kisa_metin', true, 60),
    ].sort((a, b) => sira.indexOf(a.slotId) - sira.indexOf(b.slotId)),
  };
}

/**
 * Daha once yayinlanmis v1 Minimalist, v1 Vintage ve v1 Romantik sitelerin dogrulanmasi icin korunan arsiv kayitlari.
 */
export const SUNUCU_GECMIS_SABLONLAR: SunucuSablonTanimi[] = [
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
];

/**
 * src/veri/sablonTanimlari.js icindeki ACIK_TASARLI_SABLONLAR ile birebir uyumlu
 * sunucu dogrulama kaydi.
 */
export const SUNUCU_ACIK_SABLONLAR: SunucuSablonTanimi[] = [
  vintageBarokSunucuSablonu({
    ozelGun: 'dogumGunu',
    sablonId: 'dogumgunu-vintage-arsiv-v1',
    surum: 1,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'yildonumu',
    sablonId: 'yildonumu-vintage-arsiv-v2',
    surum: 2,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'sevgililerGunu',
    sablonId: 'sevgililer-vintage-arsiv-v1',
    surum: 1,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'annelerGunu',
    sablonId: 'anneler-vintage-arsiv-v1',
    surum: 1,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'babalarGunu',
    sablonId: 'babalar-vintage-arsiv-v1',
    surum: 1,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'arkadaslik',
    sablonId: 'arkadaslik-vintage-arsiv-v1',
    surum: 1,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'mezuniyet',
    sablonId: 'mezuniyet-vintage-arsiv-v1',
    surum: 1,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'yeniIsBasari',
    sablonId: 'yeniis-vintage-arsiv-v1',
    surum: 1,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'tesekkur',
    sablonId: 'tesekkur-vintage-arsiv-v1',
    surum: 1,
  }),
  vintageBarokSunucuSablonu({
    ozelGun: 'sanaOzel',
    sablonId: 'sanaozel-vintage-arsiv-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'dogumGunu',
    sablonId: 'dogumgunu-eglenceli-kutlama-v2',
    surum: 2,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'yildonumu',
    sablonId: 'yildonumu-eglenceli-kutlama-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'sevgililerGunu',
    sablonId: 'sevgililer-eglenceli-kutlama-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'annelerGunu',
    sablonId: 'anneler-eglenceli-kutlama-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'babalarGunu',
    sablonId: 'babalar-eglenceli-kutlama-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'arkadaslik',
    sablonId: 'arkadaslik-eglenceli-kutlama-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'mezuniyet',
    sablonId: 'mezuniyet-eglenceli-kutlama-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'yeniIsBasari',
    sablonId: 'yeniis-eglenceli-kutlama-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'tesekkur',
    sablonId: 'tesekkur-eglenceli-kutlama-v1',
    surum: 1,
  }),
  enerjikEditoryalSunucuSablonu({
    ozelGun: 'sanaOzel',
    sablonId: 'sanaozel-eglenceli-kutlama-v1',
    surum: 1,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'dogumGunu',
    sablonId: 'dogumgunu-romantik-mektup-v1',
    surum: 1,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'yildonumu',
    sablonId: 'yildonumu-romantik-mektup-v1',
    surum: 1,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'sevgililerGunu',
    sablonId: 'sevgililer-romantik-mektup-v2',
    surum: 2,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'annelerGunu',
    sablonId: 'anneler-romantik-hatira-v2',
    surum: 2,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'babalarGunu',
    sablonId: 'babalar-romantik-mektup-v1',
    surum: 1,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'arkadaslik',
    sablonId: 'arkadaslik-romantik-mektup-v1',
    surum: 1,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'mezuniyet',
    sablonId: 'mezuniyet-romantik-mektup-v1',
    surum: 1,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'yeniIsBasari',
    sablonId: 'yeniis-romantik-mektup-v1',
    surum: 1,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'tesekkur',
    sablonId: 'tesekkur-romantik-mektup-v1',
    surum: 1,
  }),
  romantikMektupSunucuSablonu({
    ozelGun: 'sanaOzel',
    sablonId: 'sanaozel-romantik-mektup-v1',
    surum: 1,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'dogumGunu',
    sablonId: 'dogumgunu-minimalist-editoryal-v2',
    surum: 2,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'yildonumu',
    sablonId: 'yildonumu-minimalist-editoryal-v2',
    surum: 2,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'sevgililerGunu',
    sablonId: 'sevgililer-minimalist-editoryal-v1',
    surum: 1,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'annelerGunu',
    sablonId: 'anneler-minimalist-editoryal-v1',
    surum: 1,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'babalarGunu',
    sablonId: 'babalar-minimalist-editoryal-v1',
    surum: 1,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'arkadaslik',
    sablonId: 'arkadaslik-minimalist-editoryal-v1',
    surum: 1,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'mezuniyet',
    sablonId: 'mezuniyet-minimalist-editoryal-v1',
    surum: 1,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'yeniIsBasari',
    sablonId: 'yeniis-minimalist-editoryal-v1',
    surum: 1,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'tesekkur',
    sablonId: 'tesekkur-minimalist-editoryal-v1',
    surum: 1,
  }),
  minimalistKanvaSunucuSablonu({
    ozelGun: 'sanaOzel',
    sablonId: 'sanaozel-minimalist-editoryal-v1',
    surum: 1,
  }),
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
];

const ACIK_SABLON_KIMLIK_HARITASI = new Map<string, SunucuSablonTanimi>(
  [...SUNUCU_ACIK_SABLONLAR, ...SUNUCU_GECMIS_SABLONLAR].map((s) => [
    `${s.sablonId}::${s.surum}`,
    s,
  ])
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
