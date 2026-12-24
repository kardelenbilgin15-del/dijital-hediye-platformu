import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import { aliciVerisiNormalizeEt } from '../src/veri/aliciErisimYardimcilari.js';
import {
  ACIK_SABLON_HARITASI,
  SLOT_TURLERI,
  sablonEksikleriniBul,
  sablonGetir,
  sablonIdIleGetir,
  topluFotograflariSlotlaraAta,
} from '../src/veri/sablonTanimlari.js';
import {
  SLOT_GORUNUM_DURUMLARI,
  sablonSlotGorunumleriniHazirla,
} from '../src/veri/slotGosterimYardimcilari.js';
import {
  aktifSablonuCoz,
  eskiTaslagiSlotMetinlerineCevir,
  medyaListesiniSablonSirasinaGoreSirala,
  medyalardanSlotHaritasiOlustur,
  slotMetinlerindenKisiselBilgiAynala,
} from '../src/veri/slotTaslakYardimcilari.js';
import { taslakDeposuBosMu } from '../src/veri/yayinlamaYardimcilari.js';

function oku(goreceliYol) {
  return fs.readFileSync(path.resolve(process.cwd(), goreceliYol), 'utf8');
}

test('Faz 3: Tum acik sablon eslesmeleri aktifSablonuCoz ile cozulur ve TR/EN form metinleri eksiksizdir', () => {
  for (const sablon of Object.values(ACIK_SABLON_HARITASI)) {
    const cozulen = aktifSablonuCoz(sablon.ozelGun, sablon.tasarimTemasi);
    assert.equal(cozulen.sablonId, sablon.sablonId);
  }
  assert.equal(aktifSablonuCoz(null, 'vintage'), null);
  assert.equal(aktifSablonuCoz('yildonumu', null), null);

  for (const dil of ['tr', 'en']) {
    const f = metinler[dil].icerikAkisi.sablonFormu;
    for (const anahtar of [
      'metinBolumuBaslik',
      'medyaBolumuBaslik',
      'zorunluRozet',
      'opsiyonelRozet',
      'topluFotoBaslik',
      'topluFotoButonu',
      'slotDosyaSec',
      'slotDegistir',
      'slotKaldir',
      'slotKadraj',
      'eksikZorunluOzetBaslik',
      'zorunluIlerlemeBilgisi',
      'tumZorunlularTamam',
    ]) {
      assert.equal(typeof f[anahtar], 'string', `${dil}.sablonFormu.${anahtar}`);
      assert.ok(f[anahtar].length > 0);
    }
  }
});

test('Faz 3: Eski taslak verileri zarar vermeden slot yapisina eslenir ve kisiselBilgiler senkronize kalir', () => {
  const eskiBilgiler = {
    aliciAdi: 'Elif',
    hazirlayanAdi: 'Kerem',
    siteBasligi: 'Eski Baslik',
    mesaj: 'Birlikte guzel yillar dilerim.',
    ozelTarih: '2026-05-14',
    kisaAciklama: 'Eski kisa not',
  };

  // Eski taslak slotMetinleri'ni non-destructive sekilde doldurur
  const donusen = eskiTaslagiSlotMetinlerineCevir(eskiBilgiler, {
    poem: 'Mevcut siir korunmali',
  });
  assert.equal(donusen.recipient_name, 'Elif');
  assert.equal(donusen.sender_name, 'Kerem');
  assert.equal(donusen.special_date, '2026-05-14');
  assert.equal(donusen.personal_paragraph, 'Birlikte guzel yillar dilerim.');
  assert.equal(donusen.poem, 'Mevcut siir korunmali');

  // Mevcut dolu slot degerinin uzerine yazmaz
  const korunan = eskiTaslagiSlotMetinlerineCevir(eskiBilgiler, {
    recipient_name: 'Yeni Elif',
  });
  assert.equal(korunan.recipient_name, 'Yeni Elif');

  // Slot guncellemeleri kisiselBilgiler'in legacy alanlarini koruyarak aynalar
  const aynali = slotMetinlerindenKisiselBilgiAynala(
    {
      recipient_name: 'Deniz',
      sender_name: 'Ege',
      personal_paragraph: 'Yeni mektup',
      poem: 'Siir metni',
    },
    eskiBilgiler
  );
  assert.equal(aynali.aliciAdi, 'Deniz');
  assert.equal(aynali.hazirlayanAdi, 'Ege');
  assert.equal(aynali.mesaj, 'Yeni mektup');
  assert.equal(aynali.siteBasligi, 'Eski Baslik');
  assert.equal(aynali.kisaAciklama, 'Eski kisa not');

  // taslakDeposuBosMu hem eski taslaklari hem yalnizca slotMetinleri dolu taslaklari algilar
  assert.equal(
    taslakDeposuBosMu({
      ozelGun: null,
      tasarimTemasi: null,
      kisiselBilgiler: { aliciAdi: '', hazirlayanAdi: '', siteBasligi: '', mesaj: '', ozelTarih: '', kisaAciklama: '' },
      ekBolumler: [],
      slotMetinleri: { poem: 'Bir dize' },
    }),
    false
  );
});

test('Faz 3: Slotted ve eski slotta-olmayan medyalar tema gecislerinde kaybolmaz, sira korunur', () => {
  const vintage = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');
  const eglenceli = sablonIdIleGetir(
    'dogumgunu-eglenceli-kutlama-v1',
    1,
    'dogumGunu',
    'eglenceli'
  );

  // Eski taslaktan gelen slotId'siz foto ve video, aktif sablonun bos slotlarina baglanir
  const eskiFotolar = [
    { id: 'f-legacy-1', ad: '1.jpg', onizlemeUrl: 'blob:1', kadraj: { odakX: 20, odakY: 30, yakinlastirma: 1.3, oran: '4/5' } },
    { id: 'f-legacy-2', ad: '2.jpg', onizlemeUrl: 'blob:2', kadraj: null },
  ];
  const eskiVideolar = [
    { id: 'v-legacy-1', ad: 'clip.mp4', onizlemeUrl: 'blob:v1', kadraj: { odakX: 50, odakY: 40, yakinlastirma: 1.2, oran: '16/9' } },
  ];

  const eskiHarita = medyalardanSlotHaritasiOlustur({
    sablon: vintage,
    fotograflar: eskiFotolar,
    videolar: eskiVideolar,
  });
  assert.equal(eskiHarita.photo_1.id, 'f-legacy-1');
  assert.equal(eskiHarita.photo_1.kadraj.yakinlastirma, 1.3);
  assert.equal(eskiHarita.photo_2.id, 'f-legacy-2');
  assert.equal(eskiHarita.horizontal_video_1.id, 'v-legacy-1');
  assert.equal(eskiHarita.horizontal_video_1.kadraj.yakinlastirma, 1.2);

  // Acik slotId'li medyalar tema degistiginde korunur ve dolu slotun uzerine yazilmaz
  const slottedFotolar = [
    { id: 'f6', slotId: 'photo_6', ad: '6.jpg', onizlemeUrl: 'blob:6', kadraj: null },
    { id: 'f1', slotId: 'photo_1', ad: '1.jpg', onizlemeUrl: 'blob:1', kadraj: null },
    { id: 'f8', slotId: 'photo_8', ad: '8.jpg', onizlemeUrl: 'blob:8', kadraj: null },
  ];
  const sirali = medyaListesiniSablonSirasinaGoreSirala(slottedFotolar, vintage);
  assert.deepEqual(
    sirali.map((f) => f.slotId),
    ['photo_1', 'photo_6', 'photo_8']
  );

  // Eglenceli temada photo_6 ve photo_8 yok; ama haritada ve dizide korunur
  const eglenceliHarita = medyalardanSlotHaritasiOlustur({
    sablon: eglenceli,
    fotograflar: slottedFotolar,
    videolar: [],
  });
  assert.equal(eglenceliHarita.photo_1.id, 'f1');
  assert.equal(eglenceliHarita.photo_8.id, 'f8');

  // Toplu foto yukleme bos photo_2 slotuna yerlestirir, dolu photo_1'i ezmez
  const toplu = topluFotograflariSlotlaraAta({
    sablon: eglenceli,
    yeniFotograflar: [
      { id: 'f-new', ad: 'yeni.jpg', mimeTuru: 'image/jpeg', boyut: 2048 },
    ],
    mevcutSlotMedyalari: eglenceliHarita,
  });
  assert.deepEqual(
    toplu.atamalar.map((a) => [a.slotId, a.fotograf.id]),
    [['photo_2', 'f-new']]
  );
  assert.equal(toplu.guncelSlotMedyalari.photo_1.id, 'f1');
});

test('Faz 3: Zorunlu ve opsiyonel slot dogrulamasi + gercek onizleme entegrasyonu + mevcut yayin uyumlulugu', () => {
  // 1. Zorunlu eksik varken tamamMi=false; opsiyonel eksiklerle tamamMi=true
  const romantik = sablonIdIleGetir('sevgililer-romantik-mektup-v1', 1, 'sevgililerGunu', 'romantik');
  const eksik = sablonEksikleriniBul(
    romantik,
    { recipient_name: 'Aylin', sender_name: 'Can', personal_paragraph: 'Mektup' },
    {
      photo_1: { id: '1', tur: SLOT_TURLERI.FOTOGRAF, onizlemeUrl: 'blob:1' },
      photo_2: { id: '2', tur: SLOT_TURLERI.FOTOGRAF, onizlemeUrl: 'blob:2' },
      photo_3: { id: '3', tur: SLOT_TURLERI.FOTOGRAF, onizlemeUrl: 'blob:3' },
      photo_4: { id: '4', tur: SLOT_TURLERI.FOTOGRAF, onizlemeUrl: 'blob:4' },
    }
  );
  assert.equal(eksik.tamamMi, false);
  assert.deepEqual(
    eksik.eksikZorunluSlotlar.map((s) => s.slotId),
    ['poem']
  );

  // Zorunlu poem eklenince opsiyonel photo_5, photo_6, special_date, personal_paragraph_2 bosken tamamMi=true
  const tamam = sablonEksikleriniBul(
    romantik,
    {
      recipient_name: 'Aylin',
      sender_name: 'Can',
      personal_paragraph: 'Mektup',
      poem: 'Kisa bir siir',
    },
    {
      photo_1: { id: '1', tur: SLOT_TURLERI.FOTOGRAF, onizlemeUrl: 'blob:1' },
      photo_2: { id: '2', tur: SLOT_TURLERI.FOTOGRAF, onizlemeUrl: 'blob:2' },
      photo_3: { id: '3', tur: SLOT_TURLERI.FOTOGRAF, onizlemeUrl: 'blob:3' },
      photo_4: { id: '4', tur: SLOT_TURLERI.FOTOGRAF, onizlemeUrl: 'blob:4' },
    }
  );
  assert.equal(tamam.tamamMi, true);

  // Onizleme cozumlemesi eksik poem'i gosterir, opsiyonelleri gizler
  const onizlemeEksik = sablonSlotGorunumleriniHazirla({
    sablon: romantik,
    slotMetinleri: { recipient_name: 'Aylin', sender_name: 'Can', personal_paragraph: 'Mektup' },
    slotMedyalari: {},
    eksikSlotlariGoster: true,
    dil: 'tr',
  });
  assert.equal(
    onizlemeEksik.slotHaritasi.poem.durum,
    SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU
  );
  assert.equal(
    onizlemeEksik.slotHaritasi.photo_5.durum,
    SLOT_GORUNUM_DURUMLARI.GIZLI
  );

  // Eski yayinlanmis hediyeler (sablonId olmadan) ayni legacy yapisiyla normalize edilir
  const legacyAlici = aliciVerisiNormalizeEt(
    {
      site: {
        siteKodu: 'ab34-cd56-ef78',
        ozelGun: 'yildonumu',
        tasarimTemasi: 'vintage',
        kisiselBilgiler: { siteBasligi: 'Eski Hediye', mesaj: 'Merhaba' },
        ekBolumler: [{ baslik: 'Anilar', icerik: 'Birlikte' }],
      },
      fotograflar: [
        { id: 'lf1', ad: 'a.jpg', boyut: 500, onizlemeUrl: 'https://signed.test/a.jpg' },
      ],
      videolar: [],
    },
    'ab34-cd56-ef78'
  );
  assert.equal(legacyAlici.kisiselBilgiler.siteBasligi, 'Eski Hediye');
  assert.equal(legacyAlici.ekBolumler.length, 1);
  assert.equal(legacyAlici.fotograflar.length, 1);
});

test('Faz 3: Sayfalar, formlar, canli onizleme ve navigasyon korumalarinin dogru entegrasyonu', () => {
  const icerikSayfa = oku('src/sayfalar/IcerikEklemeSayfasi.jsx');
  assert.ok(icerikSayfa.includes('SablonIcerikFormu'));
  assert.ok(icerikSayfa.includes('SablonMedyaSlotAlani'));
  assert.ok(icerikSayfa.includes('sablonEksikleri.tamamMi'));
  assert.ok(icerikSayfa.includes('eksikSlotlariGoster'));
  assert.equal(icerikSayfa.includes('EkBolumlerAlani'), false);

  const canli = oku('src/bilesenler/icerik/CanliSiteOnizleme.jsx');
  assert.ok(canli.includes('<KisiselWebSitesi'));
  assert.ok(canli.includes('sablon={sablon}'));

  for (const temaDosya of [
    'src/bilesenler/onizleme/KisiselWebSitesi.jsx',
    'src/bilesenler/onizleme/MinimalistEditorialSite.jsx',
    'src/bilesenler/onizleme/VintageEditorialSite.jsx',
  ]) {
    const kaynak = oku(temaDosya);
    assert.ok(kaynak.includes('if (sablon)'), `${temaDosya}: sablon modu eksik`);
    assert.ok(kaynak.includes('SablonMedyaSlotu'), `${temaDosya}: SablonMedyaSlotu eksik`);
    assert.ok(kaynak.includes('SablonMetinSlotu'), `${temaDosya}: SablonMetinSlotu eksik`);
  }

  const ustCubuk = oku('src/bilesenler/olusturma/OlusturUstCubuk.jsx');
  assert.ok(ustCubuk.includes('icerikTamamMi'));

  const sonOnizleme = oku('src/sayfalar/SonOnizlemeSayfasi.jsx');
  assert.ok(sonOnizleme.includes('sablon={aktifSablon}'));
  assert.ok(sonOnizleme.includes('eksikSlotlariGoster'));
  assert.ok(sonOnizleme.includes('sablonEksikleri.tamamMi'));

  const guvenlik = oku('src/sayfalar/GuvenlikSayfasi.jsx');
  assert.ok(guvenlik.includes('sablonEksikleri.tamamMi'));
  assert.ok(guvenlik.includes('medyaYukleniyorMu'));

  const yayinlama = oku('src/sayfalar/YayinlamaSayfasi.jsx');
  assert.ok(yayinlama.includes('sablonEksikleri.tamamMi'));
  assert.ok(yayinlama.includes('medyaYukleniyorMu'));

  const baglam = oku('src/baglam/OlusturmaBaglami.jsx');
  assert.ok(baglam.includes('slotMetiniGuncelle'));
  assert.ok(baglam.includes('slotMedyasiAta'));
  assert.ok(baglam.includes('slotMedyasiSil'));
  assert.ok(baglam.includes('slotMedyaKadrajGuncelle'));
  assert.ok(baglam.includes('topluFotografSlotlaraEkle'));
  // Sifreler localStorage'a veya IndexedDB'ye yazilmaz
  assert.equal(baglam.includes('hazirlananSifre') && baglam.includes('localStorage.setItem'), false);
});
