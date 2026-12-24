import {
  ACIK_SABLON_HARITASI,
  GECMIS_SURUM_SABLONLAR,
  SLOT_TURLERI,
  sablonGetir,
  uygunBosFotografSlotunuBul,
} from './sablonTanimlari.js';

const BILINEN_MEDYA_SLOT_TURLERI = new Map();
for (const sablon of [
  ...Object.values(ACIK_SABLON_HARITASI),
  ...GECMIS_SURUM_SABLONLAR,
]) {
  for (const slot of sablon?.slotlar || []) {
    if (
      slot?.slotId &&
      (slot.tur === SLOT_TURLERI.FOTOGRAF || slot.tur === SLOT_TURLERI.VIDEO)
    ) {
      BILINEN_MEDYA_SLOT_TURLERI.set(slot.slotId, slot.tur);
    }
  }
}

function slotIdMedyaTuruGecerliMi(slotId, beklenenTur, sablon) {
  if (!slotId || typeof slotId !== 'string') return false;
  const temizId = slotId.trim();
  if (!temizId) return false;

  if (sablon && Array.isArray(sablon.slotlar)) {
    const sablonSlotu = sablon.slotlar.find((s) => s.slotId === temizId);
    if (sablonSlotu) {
      return sablonSlotu.tur === beklenenTur;
    }
  }

  if (BILINEN_MEDYA_SLOT_TURLERI.has(temizId)) {
    return BILINEN_MEDYA_SLOT_TURLERI.get(temizId) === beklenenTur;
  }

  return false;
}

/**
 * Eski taslaklardaki kisiselBilgiler alanlarini mevcut slotMetinleri'ne zarar vermeden
 * baslangic slot degerlerine donusturur (yalnizca bos slot anahtarlarini doldurur).
 */
export function eskiTaslagiSlotMetinlerineCevir(
  kisiselBilgiler = {},
  mevcutSlotMetinleri = {}
) {
  const guvenliBilgi =
    kisiselBilgiler && typeof kisiselBilgiler === 'object' ? kisiselBilgiler : {};
  const sonuc = {
    ...(mevcutSlotMetinleri && typeof mevcutSlotMetinleri === 'object'
      ? mevcutSlotMetinleri
      : {}),
  };

  const esleme = [
    ['recipient_name', guvenliBilgi.aliciAdi],
    ['sender_name', guvenliBilgi.hazirlayanAdi],
    ['special_date', guvenliBilgi.ozelTarih],
    ['personal_paragraph', guvenliBilgi.mesaj],
  ];

  for (const [slotId, deger] of esleme) {
    const mevcut = typeof sonuc[slotId] === 'string' ? sonuc[slotId].trim() : '';
    if (!mevcut && typeof deger === 'string' && deger.trim()) {
      sonuc[slotId] = deger;
    }
  }

  return sonuc;
}

/**
 * Slot metinlerindeki ortak alanlari eski kisiselBilgiler yapisiyla uyumlu sekilde aynalar;
 * mevcut kisiselBilgiler.siteBasligi veya kisaAciklama gibi alanlari silmez.
 */
export function slotMetinlerindenKisiselBilgiAynala(
  slotMetinleri = {},
  oncekiKisiselBilgiler = {}
) {
  const metinler =
    slotMetinleri && typeof slotMetinleri === 'object' ? slotMetinleri : {};
  const taban =
    oncekiKisiselBilgiler && typeof oncekiKisiselBilgiler === 'object'
      ? oncekiKisiselBilgiler
      : {};

  const guncel = { ...taban };

  if (typeof metinler.recipient_name === 'string') {
    guncel.aliciAdi = metinler.recipient_name;
  }
  if (typeof metinler.sender_name === 'string') {
    guncel.hazirlayanAdi = metinler.sender_name;
  }
  if (typeof metinler.special_date === 'string') {
    guncel.ozelTarih = metinler.special_date;
  }

  if (typeof metinler.personal_paragraph === 'string') {
    guncel.mesaj = metinler.personal_paragraph;
  } else if (
    typeof metinler.short_message === 'string' &&
    (!taban.mesaj || !taban.mesaj.trim())
  ) {
    guncel.mesaj = metinler.short_message;
  }

  return guncel;
}

/**
 * IndexedDB veya React belleğindeki fotograflar[] ve videolar[] dizilerinden
 * aktif sablona uyumlu { [slotId]: medya } haritasini uretir.
 * - Acik `slotId` tasiyan ogeler dogrudan kendi slotId'sine yerlesir (tema degisse bile korunur).
 * - Eski taslaklardan gelen `slotId`siz ogeler, cakisma olmadan aktif sablonun bos slotlarina
 *   non-destructive olarak baglanir.
 */
export function medyalardanSlotHaritasiOlustur({
  sablon,
  fotograflar = [],
  videolar = [],
  atanmamislariEsle = true,
} = {}) {
  const harita = {};
  const atanmamisFotolar = [];
  const atanmamisVideolar = [];

  for (const foto of fotograflar || []) {
    if (!foto) continue;
    const temizSlotId = typeof foto.slotId === 'string' ? foto.slotId.trim() : '';
    if (!temizSlotId) {
      atanmamisFotolar.push(foto);
      continue;
    }

    if (!slotIdMedyaTuruGecerliMi(temizSlotId, SLOT_TURLERI.FOTOGRAF, sablon)) {
      continue;
    }

    if (harita[temizSlotId]) {
      continue;
    }

    harita[temizSlotId] = {
      ...foto,
      slotId: temizSlotId,
      tur: SLOT_TURLERI.FOTOGRAF,
    };
  }

  for (const video of videolar || []) {
    if (!video) continue;
    const temizSlotId =
      typeof video.slotId === 'string' ? video.slotId.trim() : '';
    if (!temizSlotId) {
      atanmamisVideolar.push(video);
      continue;
    }

    if (!slotIdMedyaTuruGecerliMi(temizSlotId, SLOT_TURLERI.VIDEO, sablon)) {
      continue;
    }

    if (harita[temizSlotId]) {
      continue;
    }

    harita[temizSlotId] = {
      ...video,
      slotId: temizSlotId,
      tur: SLOT_TURLERI.VIDEO,
    };
  }

  if (atanmamislariEsle && sablon && Array.isArray(sablon.slotlar)) {
    const ayrilanFotoSlotlari = new Set(Object.keys(harita));
    for (const foto of atanmamisFotolar) {
      const bosFotoSlotu = uygunBosFotografSlotunuBul(
        sablon,
        harita,
        ayrilanFotoSlotlari
      );
      if (!bosFotoSlotu) break;
      harita[bosFotoSlotu.slotId] = {
        ...foto,
        tur: SLOT_TURLERI.FOTOGRAF,
        slotId: bosFotoSlotu.slotId,
      };
      ayrilanFotoSlotlari.add(bosFotoSlotu.slotId);
    }

    const videoSlotlari = sablon.slotlar.filter(
      (s) => s.tur === SLOT_TURLERI.VIDEO && !harita[s.slotId]
    );
    atanmamisVideolar.forEach((video, indeks) => {
      const hedefSlot = videoSlotlari[indeks];
      if (!hedefSlot) return;
      harita[hedefSlot.slotId] = {
        ...video,
        tur: SLOT_TURLERI.VIDEO,
        slotId: hedefSlot.slotId,
      };
    });
  }

  return harita;
}

/**
 * Eski taslaklardan gelen slotId'siz medya ogelerini, sirasi ve mevcut atamalari
 * bozulmayacak sekilde sablon slotlarina kalici olarak baglar.
 * Mevcut gecerli/korunan slotId'lerin uzerine yazmaz ve hicbir medyayi silmez.
 */
export function eskiMedyalariSablonaKaliciBagla({
  sablon,
  fotograflar = [],
  videolar = [],
} = {}) {
  const guvenliFotolar = Array.isArray(fotograflar) ? fotograflar : [];
  const guvenliVideolar = Array.isArray(videolar) ? videolar : [];

  if (!sablon || !Array.isArray(sablon.slotlar)) {
    return {
      fotograflar: guvenliFotolar,
      videolar: guvenliVideolar,
      guncellenenKayitlar: [],
      degistiMi: false,
    };
  }

  const geciciHarita = {};
  const ayrilanSlotlar = new Set();

  for (const foto of guvenliFotolar) {
    if (!foto) continue;
    const temizSlotId = typeof foto.slotId === 'string' ? foto.slotId.trim() : '';
    if (
      temizSlotId &&
      slotIdMedyaTuruGecerliMi(temizSlotId, SLOT_TURLERI.FOTOGRAF, sablon) &&
      !geciciHarita[temizSlotId]
    ) {
      geciciHarita[temizSlotId] = foto;
      ayrilanSlotlar.add(temizSlotId);
    }
  }

  for (const video of guvenliVideolar) {
    if (!video) continue;
    const temizSlotId =
      typeof video.slotId === 'string' ? video.slotId.trim() : '';
    if (
      temizSlotId &&
      slotIdMedyaTuruGecerliMi(temizSlotId, SLOT_TURLERI.VIDEO, sablon) &&
      !geciciHarita[temizSlotId]
    ) {
      geciciHarita[temizSlotId] = video;
      ayrilanSlotlar.add(temizSlotId);
    }
  }

  const guncellenenKayitlar = [];

  const guncelFotograflar = guvenliFotolar.map((foto) => {
    if (!foto) return foto;
    const mevcutSlotId = typeof foto.slotId === 'string' ? foto.slotId.trim() : '';
    if (mevcutSlotId) return foto;

    const bosSlot = uygunBosFotografSlotunuBul(
      sablon,
      geciciHarita,
      ayrilanSlotlar
    );
    if (!bosSlot) return foto;

    geciciHarita[bosSlot.slotId] = foto;
    ayrilanSlotlar.add(bosSlot.slotId);
    guncellenenKayitlar.push({
      id: foto.id,
      slotId: bosSlot.slotId,
      tur: SLOT_TURLERI.FOTOGRAF,
    });
    return {
      ...foto,
      slotId: bosSlot.slotId,
    };
  });

  const bosVideoSlotlari = sablon.slotlar.filter(
    (s) => s.tur === SLOT_TURLERI.VIDEO && !geciciHarita[s.slotId]
  );
  let videoIndeks = 0;

  const guncelVideolar = guvenliVideolar.map((video) => {
    if (!video) return video;
    const mevcutSlotId =
      typeof video.slotId === 'string' ? video.slotId.trim() : '';
    if (mevcutSlotId) return video;

    const hedefSlot = bosVideoSlotlari[videoIndeks];
    if (!hedefSlot) return video;

    videoIndeks += 1;
    geciciHarita[hedefSlot.slotId] = video;
    ayrilanSlotlar.add(hedefSlot.slotId);
    guncellenenKayitlar.push({
      id: video.id,
      slotId: hedefSlot.slotId,
      tur: SLOT_TURLERI.VIDEO,
    });
    return {
      ...video,
      slotId: hedefSlot.slotId,
    };
  });

  return {
    fotograflar: guncelFotograflar,
    videolar: guncelVideolar,
    guncellenenKayitlar,
    degistiMi: guncellenenKayitlar.length > 0,
  };
}

/**
 * Guvenlik ve yayinlama ozet kartlari icin aktif sablon destekli medya sayilarini hesaplar.
 * Baska sablonlardan korunmus ancak aktif sablonda bulunmayan medyalari sayima katmaz;
 * sablon yoksa eski mod sayilarini aynen korur.
 */
export function ozetMedyaSayilariniHesapla({
  sablon = null,
  slotMedyalari = {},
  fotograflar = [],
  videolar = [],
} = {}) {
  if (!sablon || !Array.isArray(sablon.slotlar)) {
    return {
      fotografSayisi: Array.isArray(fotograflar) ? fotograflar.length : 0,
      videoSayisi: Array.isArray(videolar) ? videolar.length : 0,
    };
  }

  let fotografSayisi = 0;
  let videoSayisi = 0;
  const guvenliMedyalar =
    slotMedyalari && typeof slotMedyalari === 'object' ? slotMedyalari : {};

  for (const slot of sablon.slotlar) {
    const medya = guvenliMedyalar[slot.slotId];
    if (!medya) continue;
    if (medya.tur && medya.tur !== slot.tur) continue;

    if (slot.tur === SLOT_TURLERI.FOTOGRAF) {
      fotografSayisi += 1;
    } else if (slot.tur === SLOT_TURLERI.VIDEO) {
      videoSayisi += 1;
    }
  }

  return { fotografSayisi, videoSayisi };
}

/**
 * Medya dizisini aktif sablondaki slot `sira` degerine gore siralar;
 * sablonda yer almayan (baska temadan kalan) slot ogelerini dizinin sonunda korur.
 */
export function medyaListesiniSablonSirasinaGoreSirala(
  liste = [],
  sablon = null
) {
  const siraHaritasi = new Map(
    (sablon?.slotlar || []).map((slot) => [slot.slotId, slot.sira ?? 999])
  );
  return [...(liste || [])].sort((a, b) => {
    const aSira = siraHaritasi.has(a?.slotId) ? siraHaritasi.get(a.slotId) : 999;
    const bSira = siraHaritasi.has(b?.slotId) ? siraHaritasi.get(b.slotId) : 999;
    return aSira - bSira;
  });
}

/**
 * Olusturma durumundaki secimlere gore aktif sablonu guvenle dondurur.
 */
export function aktifSablonuCoz(ozelGun, tasarimTemasi) {
  if (!ozelGun || !tasarimTemasi) return null;
  return sablonGetir(ozelGun, tasarimTemasi);
}
