import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  aliciSablonunuCoz,
  aliciVerisiNormalizeEt,
} from '../src/veri/aliciErisimYardimcilari.js';
import { olusturmaOzelGunleri } from '../src/veri/olusturmaVerisi.js';
import {
  ACIK_SABLON_HARITASI,
  GECMIS_SURUM_SABLONLAR,
  SLOT_TURLERI,
  sablonEksikleriniBul,
  sablonGetir,
  sablonIdIleGetir,
  sablonMatrisiRaporla,
} from '../src/veri/sablonTanimlari.js';
import { slotBaslikAl } from '../src/veri/slotGosterimYardimcilari.js';
import { tasarimTemalariVerisi } from '../src/veri/tasarimTemalariVerisi.js';
import {
  yayinlamaMedyaOgeleriniHazirla,
  yayinlamaSlotMetinleriniSuz,
} from '../src/veri/yayinlamaServisi.js';
import {
  SUNUCU_ACIK_SABLONLAR,
  sunucuSablonDogrula,
  sunucuSlotMedyalariDogrula,
  sunucuSlotMetinleriDogrula,
} from '../supabase/functions/_shared/sablonDogrulama.ts';

const PROJE_KOKU = process.cwd();
const KANONIK_GUNLER = olusturmaOzelGunleri.map((gun) => gun.anahtar);

const BEKLENEN_SLOT_SIRASI = [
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

function ornekTamIcerikOlustur(ozelGun = 'dogumGunu') {
  const slotMetinleri = {
    tarih: '2026-09-14',
    not_1: `${ozelGun} ilk kare notu`,
    not_2: `${ozelGun} ikinci kare notu`,
    not_3: `${ozelGun} ucuncu kare notu`,
    not_4: 'Parlayan ilk mesajimiz burada.',
    not_5: 'Ikinci ozel not ve dilek.',
    not_6: 'SABAH KAHVESI',
    not_7: 'GECE YURUYUSU',
    not_8: 'ORTAK SARKIMIZ',
    not_9: 'Sol sutundaki uzun ani ve kucuk detaylar.',
    letter_1: 'Sag sutundaki kapsamli, kalpten gelen kapanis mektubu.',
    sender_name: 'Kardelen',
  };

  const slotMedyalari = {
    photo_1: {
      id: 'm-p1',
      tur: 'fotograf',
      mimeTuru: 'image/jpeg',
      boyut: 240_000,
      slotId: 'photo_1',
      onizlemeUrl: 'blob:photo_1',
      kadraj: { odakX: 48, odakY: 42, yakinlastirma: 1.15, oran: '4/5' },
    },
    photo_2: {
      id: 'm-p2',
      tur: 'fotograf',
      mimeTuru: 'image/jpeg',
      boyut: 220_000,
      slotId: 'photo_2',
      onizlemeUrl: 'blob:photo_2',
      kadraj: { odakX: 52, odakY: 50, yakinlastirma: 1.0, oran: '1/1' },
    },
    photo_3: {
      id: 'm-p3',
      tur: 'fotograf',
      mimeTuru: 'image/png',
      boyut: 210_000,
      slotId: 'photo_3',
      onizlemeUrl: 'blob:photo_3',
    },
    photo_4: {
      id: 'm-p4',
      tur: 'fotograf',
      mimeTuru: 'image/jpeg',
      boyut: 215_000,
      slotId: 'photo_4',
      onizlemeUrl: 'blob:photo_4',
    },
    photo_5: {
      id: 'm-p5',
      tur: 'fotograf',
      mimeTuru: 'image/jpeg',
      boyut: 230_000,
      slotId: 'photo_5',
      onizlemeUrl: 'blob:photo_5',
    },
    photo_6: {
      id: 'm-p6',
      tur: 'fotograf',
      mimeTuru: 'image/jpeg',
      boyut: 225_000,
      slotId: 'photo_6',
      onizlemeUrl: 'blob:photo_6',
    },
    photo_7: {
      id: 'm-p7',
      tur: 'fotograf',
      mimeTuru: 'image/jpeg',
      boyut: 235_000,
      slotId: 'photo_7',
      onizlemeUrl: 'blob:photo_7',
    },
    vertical_video_1: {
      id: 'm-v1',
      tur: 'video',
      mimeTuru: 'video/mp4',
      boyut: 2_500_000,
      slotId: 'vertical_video_1',
      onizlemeUrl: 'blob:vertical_video_1',
      kadraj: { odakX: 50, odakY: 38, yakinlastirma: 1.2, oran: '9/16' },
    },
  };

  return { slotMetinleri, slotMedyalari };
}

test('Faz 23 (1/8): Enerjik Editorial tum 10 kanonik ozel gunde eglenceli anahtariyla cozumlenir ve 20 zorunlu slot icerir', () => {
  assert.equal(KANONIK_GUNLER.length, 10);
  const eglenceliTema = tasarimTemalariVerisi.find((t) => t.anahtar === 'eglenceli');
  assert.ok(eglenceliTema, 'eglenceli tema kaydi korunmali');

  for (const gun of KANONIK_GUNLER) {
    const sablon = sablonGetir(gun, 'eglenceli');
    assert.equal(sablon.tasarimTemasi, 'eglenceli');
    assert.equal(sablon.ozelGun, gun);
    assert.equal(sablon.duzen, 'enerjik_editoryal');
    assert.equal(sablon.geciciMi, false);

    if (gun === 'dogumGunu') {
      assert.equal(sablon.sablonId, 'dogumgunu-eglenceli-kutlama-v2');
      assert.equal(sablon.surum, 2);
    } else {
      assert.equal(sablon.surum, 1);
    }

    const slotIdler = sablon.slotlar.map((s) => s.slotId);
    assert.deepEqual(slotIdler, BEKLENEN_SLOT_SIRASI);
    assert.equal(slotIdler.includes('recipient_name'), false);
    assert.ok(
      sablon.slotlar.every((s) => s.zorunluMu === true),
      `${gun} Enerjik sablonundaki tum 20 slot zorunlu olmali`
    );

    const p1 = sablon.slotlar.find((s) => s.slotId === 'photo_1');
    const p2 = sablon.slotlar.find((s) => s.slotId === 'photo_2');
    const p5 = sablon.slotlar.find((s) => s.slotId === 'photo_5');
    const v1 = sablon.slotlar.find((s) => s.slotId === 'vertical_video_1');
    const tarih = sablon.slotlar.find((s) => s.slotId === 'tarih');
    const letter1 = sablon.slotlar.find((s) => s.slotId === 'letter_1');
    assert.equal(p1.hedefOran, '4/5');
    assert.equal(p2.hedefOran, '1/1');
    assert.equal(p5.hedefOran, '3/4');
    assert.equal(v1.tur, SLOT_TURLERI.VIDEO);
    assert.equal(v1.hedefOran, '4/5');
    assert.equal(tarih.tur, SLOT_TURLERI.TARIH);
    assert.equal(letter1.maksUzunluk, 3000);
  }

  const matris = sablonMatrisiRaporla();
  assert.equal(matris.tasarlananlar.length, 41);
  assert.equal(matris.geciciler.length, 19);
  assert.equal(Object.keys(ACIK_SABLON_HARITASI).length, 41);
});

test('Faz 23 (2/8): Istemci ve sunucu Enerjik Editorial sablonlari birebir eslesir', () => {
  for (const gun of KANONIK_GUNLER) {
    const istemciSablon = sablonGetir(gun, 'eglenceli');
    const sunucuSonuc = sunucuSablonDogrula({
      sablonId: istemciSablon.sablonId,
      sablonSurumu: istemciSablon.surum,
      ozelGun: gun,
      tasarimTemasi: 'eglenceli',
    });

    assert.equal(sunucuSonuc.gecerli, true, `${gun} sunucuda dogrulanmali`);
    assert.deepEqual(
      sunucuSonuc.sablon.slotlar.map((s) => ({
        slotId: s.slotId,
        tur: s.tur,
        zorunluMu: s.zorunluMu,
        maksUzunluk: s.maksUzunluk,
      })),
      istemciSablon.slotlar.map((s) => ({
        slotId: s.slotId,
        tur: s.tur,
        zorunluMu: s.zorunluMu,
        maksUzunluk: s.maksUzunluk,
      })),
      `${gun} istemci/sunucu slot tanimlari birebir eslesmeli`
    );
  }

  const sunucuEglenceli = SUNUCU_ACIK_SABLONLAR.filter(
    (s) => s.tasarimTemasi === 'eglenceli'
  );
  assert.equal(sunucuEglenceli.length, 10);
});

test('Faz 23 (3/8): Tek bir zorunlu slot bile eksikse hem istemci hem sunucu yayinlamayi engeller ve fazla slotlari reddeder', () => {
  const sablon = sablonGetir('yildonumu', 'eglenceli');
  const { slotMetinleri, slotMedyalari } = ornekTamIcerikOlustur('yildonumu');

  // Tum 20 slot doluyken hem istemci hem sunucu gecer
  const tamEksik = sablonEksikleriniBul(sablon, slotMetinleri, slotMedyalari);
  assert.equal(tamEksik.eksikZorunluSlotlar.length, 0);

  const sunucuSablon = sunucuSablonDogrula({
    sablonId: sablon.sablonId,
    sablonSurumu: sablon.surum,
    ozelGun: 'yildonumu',
    tasarimTemasi: 'eglenceli',
  }).sablon;

  assert.equal(sunucuSlotMetinleriDogrula(sunucuSablon, slotMetinleri).gecerli, true);
  assert.equal(
    sunucuSlotMedyalariDogrula(sunucuSablon, Object.values(slotMedyalari)).gecerli,
    true
  );

  // Her bir metin slotunun tek basina eksiltilmesi hem istemci hem sunucuyu durdurur
  for (const anahtar of Object.keys(slotMetinleri)) {
    const eksikMetin = { ...slotMetinleri };
    delete eksikMetin[anahtar];
    const eksik = sablonEksikleriniBul(sablon, eksikMetin, slotMedyalari);
    assert.ok(
      eksik.eksikZorunluSlotlar.some((s) => s.slotId === anahtar),
      `Istemci eksik metin slotunu (${anahtar}) yakalamali`
    );
    const sunucu = sunucuSlotMetinleriDogrula(sunucuSablon, eksikMetin);
    assert.equal(sunucu.gecerli, false, `Sunucu eksik ${anahtar} icin reddetmeli`);
    assert.equal(sunucu.hataKodu, 'EKSIK_ZORUNLU_ALAN');
  }

  // Her bir medya slotunun tek basina eksiltilmesi hem istemci hem sunucuyu durdurur
  for (const anahtar of Object.keys(slotMedyalari)) {
    const eksikMedya = { ...slotMedyalari };
    delete eksikMedya[anahtar];
    const eksik = sablonEksikleriniBul(sablon, slotMetinleri, eksikMedya);
    assert.ok(
      eksik.eksikZorunluSlotlar.some((s) => s.slotId === anahtar),
      `Istemci eksik medya slotunu (${anahtar}) yakalamali`
    );
    const sunucu = sunucuSlotMedyalariDogrula(
      sunucuSablon,
      Object.values(eksikMedya)
    );
    assert.equal(sunucu.gecerli, false, `Sunucu eksik ${anahtar} icin reddetmeli`);
    assert.equal(sunucu.hataKodu, 'EKSIK_ZORUNLU_ALAN');
  }

  // Sablon disi fazladan alanlar sunucuda reddedilir
  assert.deepEqual(
    sunucuSlotMetinleriDogrula(sunucuSablon, {
      ...slotMetinleri,
      recipient_name: 'Yasakli Alan',
    }),
    { gecerli: false, hataKodu: 'GECERSIZ_SABLON' }
  );
  assert.deepEqual(
    sunucuSlotMedyalariDogrula(sunucuSablon, [
      ...Object.values(slotMedyalari),
      {
        id: 'm-p8',
        tur: 'fotograf',
        mimeTuru: 'image/jpeg',
        boyut: 100_000,
        slotId: 'photo_8',
      },
    ]),
    { gecerli: false, hataKodu: 'GECERSIZ_SLOT_MEDYASI' }
  );
});

test('Faz 23 (4/8): Turkce ve Ingilizce sabit Enerjik Editorial kopyalari tum 10 ozel gunde eksiksiz ve ozgundur', () => {
  const trAna = metinler.tr.sonOnizleme.eglenceli?.enerjik;
  const enAna = metinler.en.sonOnizleme.eglenceli?.enerjik;
  assert.ok(trAna, 'TR enerjik kopyalari bulunmali');
  assert.ok(enAna, 'EN enerjik kopyalari bulunmali');

  const trHeroGorulen = new Set();
  const enHeroGorulen = new Set();

  for (const gun of KANONIK_GUNLER) {
    const trGun = trAna.ozelGunler?.[gun];
    const enGun = enAna.ozelGunler?.[gun];
    assert.ok(trGun, `TR ${gun} sabit kopyasi bulunmali`);
    assert.ok(enGun, `EN ${gun} sabit kopyasi bulunmali`);

    for (const kopya of [trGun, enGun]) {
      assert.ok(kopya.heroBaslik?.satir1Duz && kopya.heroBaslik?.satir2Vurgu);
      assert.ok(kopya.heroDestekPill?.trim());
      assert.ok(kopya.kayanYazi?.trim());
      assert.ok(kopya.galeriBaslik?.trim() && kopya.galeriAltBaslik?.trim());
      assert.ok(kopya.videoBolumBaslik?.duz && kopya.videoBolumBaslik?.vurgu);
      assert.ok(kopya.not4Pill?.trim() && kopya.not5Pill?.trim());
      assert.ok(kopya.favorilerBaslikSatir1?.trim() && kopya.favorilerBaslikSatir2?.trim());
      assert.ok(kopya.favorilerPill?.trim());
      assert.ok(kopya.mektupBaslik?.trim() && kopya.mektupAltBaslik?.trim());
      assert.ok(kopya.not9Baslik?.trim() && kopya.mektupSutunBaslik?.trim());
      assert.ok(kopya.imzaOnEki?.trim());
    }

    const trHeroStr = `${trGun.heroBaslik.satir1Duz} ${trGun.heroBaslik.satir1Vurgu} ${trGun.heroBaslik.satir2Duz} ${trGun.heroBaslik.satir2Vurgu}`;
    const enHeroStr = `${enGun.heroBaslik.satir1Duz} ${enGun.heroBaslik.satir1Vurgu} ${enGun.heroBaslik.satir2Duz} ${enGun.heroBaslik.satir2Vurgu}`;
    assert.equal(trHeroGorulen.has(trHeroStr), false, `TR ${gun} hero basligi tekil olmali`);
    assert.equal(enHeroGorulen.has(enHeroStr), false, `EN ${gun} hero basligi tekil olmali`);
    trHeroGorulen.add(trHeroStr);
    enHeroGorulen.add(enHeroStr);
  }

  for (const slotId of BEKLENEN_SLOT_SIRASI) {
    assert.ok(metinler.tr.icerikAkisi.sablonFormu.enerjikIpuclari?.[slotId]);
    assert.ok(metinler.en.icerikAkisi.sablonFormu.enerjikIpuclari?.[slotId]);
    assert.ok(slotBaslikAl({ slotId, etiket: slotId }, 'tr'));
    assert.ok(slotBaslikAl({ slotId, etiket: slotId }, 'en'));
  }
});

test('Faz 23 (5/8): EnerjikEditorialSite harici dekoratif gorsel icermez, renk paleti, marquee ve duyarli kurallara uyar', () => {
  const jsxKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/EnerjikEditorialSite.jsx'),
    'utf8'
  );
  const cssKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/EnerjikEditorialSite.css'),
    'utf8'
  );
  const kwsKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/KisiselWebSitesi.jsx'),
    'utf8'
  );

  // Harici dekoratif gorsel veya url(...) kullanilmamali
  assert.equal(/<img\b/i.test(jsxKaynak), false);
  assert.equal(/background-image\s*:/i.test(cssKaynak), false);
  assert.equal(/\burl\(/i.test(cssKaynak), false);
  assert.ok(jsxKaynak.includes('<svg') && jsxKaynak.includes('<textPath'));

  // Tum beklenen marka renkleri mevcut olmali
  for (const renk of [
    '#D7B4E8',
    '#FFC7DA',
    '#FF6B00',
    '#D84315',
    '#C2185B',
    '#FFD54F',
    '#2ECC71',
    '#2D8CFF',
    '#FFFFFF',
    '#FFF8E7',
  ]) {
    assert.ok(cssKaynak.includes(renk), `CSS ${renk} rengini icermeli`);
  }

  assert.ok(cssKaynak.includes('Playfair Display'));
  assert.ok(cssKaynak.includes('Plus Jakarta Sans'));
  assert.ok(cssKaynak.includes('letter-spacing: 0.12em'));
  assert.ok(cssKaynak.includes('@keyframes enerjikKayanSerit'));
  assert.ok(cssKaynak.includes('prefers-reduced-motion: reduce'));
  assert.ok(cssKaynak.includes('@media (max-width: 767px)'));
  assert.ok(cssKaynak.includes('.kws-sayfa.enerjik-ed-kok'));
  assert.ok(
    kwsKaynak.includes("tema.anahtar === 'eglenceli' && sablon?.duzen === 'enerjik_editoryal'")
  );
});

test('Faz 23 (6/8): Yayinlama hazirligi ve alici normalizasyonu tum slotlari ve kadraji korur', () => {
  const sablon = sablonGetir('sevgililerGunu', 'eglenceli');
  const { slotMetinleri, slotMedyalari } = ornekTamIcerikOlustur('sevgililerGunu');

  const suzulenMetinler = yayinlamaSlotMetinleriniSuz(sablon, {
    ...slotMetinleri,
    recipient_name: 'Temizlenmeli',
  });
  assert.equal(suzulenMetinler.recipient_name, undefined);
  assert.equal(Object.keys(suzulenMetinler).length, 12);

  const hazirMedya = yayinlamaMedyaOgeleriniHazirla({
    sablon,
    slotMedyalari,
    fotograflar: [],
    videolar: [],
  });
  assert.equal(hazirMedya.length, 8);
  assert.equal(hazirMedya.find((m) => m.slotId === 'photo_1').kadraj?.oran, '4/5');
  assert.equal(hazirMedya.find((m) => m.slotId === 'vertical_video_1').kadraj?.oran, '9/16');

  const aliciSite = aliciVerisiNormalizeEt({
    site: {
      siteKodu: 'ener-2026-test',
      ozelGun: 'sevgililerGunu',
      tasarimTemasi: 'eglenceli',
      sablonId: sablon.sablonId,
      sablonSurumu: sablon.surum,
      kisiselBilgiler: { hazirlayanAdi: 'Kardelen' },
      slotMetinleri: suzulenMetinler,
      ekBolumler: [],
    },
    fotograflar: hazirMedya
      .filter((m) => m.tur === 'fotograf')
      .map((m, i) => ({
        id: `db-f-${i}`,
        onizlemeUrl: `https://ornek.test/${m.slotId}`,
        slotId: m.slotId,
        kadraj: m.kadraj || null,
        sira: i + 1,
      })),
    videolar: hazirMedya
      .filter((m) => m.tur === 'video')
      .map((m, i) => ({
        id: `db-v-${i}`,
        onizlemeUrl: `https://ornek.test/${m.slotId}`,
        slotId: m.slotId,
        kadraj: m.kadraj || null,
        sira: i + 1,
      })),
  });

  const cozulmus = aliciSablonunuCoz(aliciSite);
  assert.equal(cozulmus.sablon?.duzen, 'enerjik_editoryal');
  assert.equal(cozulmus.slotMetinleri.letter_1, slotMetinleri.letter_1);
  assert.equal(cozulmus.slotMedyalari.photo_1?.kadraj?.odakX, 48);
  assert.equal(cozulmus.slotMedyalari.vertical_video_1?.kadraj?.odakY, 38);
});

test('Faz 23 (7/8): Arsivlenen dogumgunu-eglenceli-kutlama-v1 ve diger temalar korunur', () => {
  const arsivV1 = sablonIdIleGetir(
    'dogumgunu-eglenceli-kutlama-v1',
    1,
    'dogumGunu',
    'eglenceli'
  );
  assert.ok(arsivV1);
  assert.equal(arsivV1.duzen, null);
  assert.equal(
    GECMIS_SURUM_SABLONLAR.some((s) => s.sablonId === 'dogumgunu-eglenceli-kutlama-v1'),
    true
  );

  // Diger temalar etkilenmemis olmali
  assert.equal(sablonGetir('dogumGunu', 'minimalist').duzen, 'minimalist_kanva');
  assert.equal(sablonGetir('dogumGunu', 'vintage').duzen, 'vintage_barok');
  assert.equal(sablonGetir('dogumGunu', 'romantik').duzen, 'romantik_mektup');
});

test('Faz 23 (8/8): SablonIcerikFormu ve SablonMedyaSlotAlani enerjikIpuclari destegini tasir', () => {
  const formKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/icerik/SablonIcerikFormu.jsx'),
    'utf8'
  );
  const medyaKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/icerik/SablonMedyaSlotAlani.jsx'),
    'utf8'
  );

  assert.ok(formKaynak.includes("sablon?.duzen === 'enerjik_editoryal'"));
  assert.ok(formKaynak.includes('metin.enerjikIpuclari?.[slot.slotId]'));
  assert.ok(medyaKaynak.includes("sablon?.duzen === 'enerjik_editoryal'"));
  assert.ok(medyaKaynak.includes('metin.enerjikIpuclari?.[slot.slotId]'));
});
