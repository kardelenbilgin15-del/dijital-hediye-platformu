import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  fotografKadrajNormalizeEt,
  fotografKadrajStiliAl,
  medyaKadrajNormalizeEt,
  medyaKadrajStiliAl,
  suruklemedenOdakHesapla,
} from '../src/veri/fotografKadraj.js';
import { sablonGetir, sablonIdIleGetir, SLOT_TURLERI } from '../src/veri/sablonTanimlari.js';
import {
  SLOT_GORUNUM_DURUMLARI,
  sablonSlotGorunumleriniHazirla,
  slotEksikEtiketiAl,
  slotGorunumDurumuCoz,
} from '../src/veri/slotGosterimYardimcilari.js';

test('Faz 2: Ortak kadraj yardimcilari mevcut fotograf davranisini korur ve video slot oranlarini destekler', () => {
  // Eski davranis: kadraj null ve sabitOran yoksa bos stil doner
  assert.deepEqual(fotografKadrajStiliAl(null), {
    ozelKadrajMi: false,
    kutuStili: undefined,
    gorselStili: undefined,
  });

  // Sabit yatay video slotu (16/9): ozel kadraj olmasa bile 16 / 9 en-boy orani uygulanir
  const yatayVarsayilan = medyaKadrajStiliAl(null, { sabitOran: '16/9' });
  assert.equal(yatayVarsayilan.ozelKadrajMi, false);
  assert.deepEqual(yatayVarsayilan.kutuStili, { aspectRatio: '16 / 9' });
  assert.equal(yatayVarsayilan.gorselStili.objectFit, 'cover');
  assert.equal(yatayVarsayilan.gorselStili.objectPosition, '50% 50%');

  // Sabit dikey video slotu (4/5) + odak ve yakinlastirma
  const suruklenenVideo = suruklemedenOdakHesapla(
    { odakX: 50, odakY: 50, yakinlastirma: 1.5, oran: '4/5' },
    { deltaX: 30, deltaY: -30, genislik: 200, yukseklik: 250 }
  );
  const normalizeDikey = medyaKadrajNormalizeEt(suruklenenVideo, {
    sabitOran: '4/5',
  });
  assert.equal(normalizeDikey.oran, '4/5');
  assert.equal(normalizeDikey.yakinlastirma, 1.5);

  const dikeyStil = medyaKadrajStiliAl(normalizeDikey, { sabitOran: '4/5' });
  assert.equal(dikeyStil.ozelKadrajMi, true);
  assert.deepEqual(dikeyStil.kutuStili, { aspectRatio: '4 / 5' });
  assert.equal(dikeyStil.gorselStili.transform, 'scale(1.5)');
  assert.equal(
    dikeyStil.gorselStili.objectPosition,
    `${normalizeDikey.odakX}% ${normalizeDikey.odakY}%`
  );

  // Sabit oran varken kullanicinin kaydettigi serbest oran yerine slot orani korunur
  const kilitli = medyaKadrajNormalizeEt(
    { odakX: 40, odakY: 60, yakinlastirma: 1.25, oran: '1/1' },
    { sabitOran: '16/9' }
  );
  assert.equal(kilitli.oran, '16/9');
  assert.equal(fotografKadrajNormalizeEt(null), null);
});

test('Faz 2: Video kadraj destegi tum oynaticilar, modal, baglam ve cevirilerde tutarli sekilde mevcuttur', () => {
  for (const dil of ['tr', 'en']) {
    const vMetin = metinler[dil].icerikAkisi.videoYukleme;
    assert.ok(vMetin.kadrajButonu.length > 0);
    assert.ok(vMetin.kadrajDuzenlendi.length > 0);
    assert.ok(vMetin.kadrajDuzenleAria.length > 0);
    assert.ok(vMetin.kadrajModal.baslik.length > 0);
    assert.ok(vMetin.kadrajModal.sabitOranEtiketi.length > 0);
    assert.ok(vMetin.kadrajModal.kaydetButonu.length > 0);
  }

  const modalKaynak = fs.readFileSync(
    path.resolve(
      process.cwd(),
      'src/bilesenler/icerik/FotografKadrajModal.jsx'
    ),
    'utf8'
  );
  assert.ok(modalKaynak.includes('sabitOran'));
  assert.ok(modalKaynak.includes('videoMu'));
  assert.ok(modalKaynak.includes('MedyaKadrajModal'));

  const oynaticiKaynak = fs.readFileSync(
    path.resolve(
      process.cwd(),
      'src/bilesenler/onizleme/OtomatikVideoOynatici.jsx'
    ),
    'utf8'
  );
  assert.ok(oynaticiKaynak.includes('kadraj = null'));
  assert.ok(oynaticiKaynak.includes('sabitOran = null'));
  assert.ok(oynaticiKaynak.includes('medyaKadrajStiliAl('));
  assert.ok(oynaticiKaynak.includes('autoPlay'));
  assert.ok(oynaticiKaynak.includes('loop'));
  assert.ok(oynaticiKaynak.includes('muted={!sesAcikMi}'));
  assert.ok(oynaticiKaynak.includes('playsInline'));
  assert.ok(oynaticiKaynak.includes('kws-video-ses-dugme'));
  assert.equal(oynaticiKaynak.includes('controls'), false);

  const baglamKaynak = fs.readFileSync(
    path.resolve(process.cwd(), 'src/baglam/OlusturmaBaglami.jsx'),
    'utf8'
  );
  assert.ok(baglamKaynak.includes('videoKadrajGuncelle'));
  assert.ok(baglamKaynak.includes('medyaKadrajGuncelle'));

  for (const dosya of [
    'src/bilesenler/icerik/CanliSiteOnizleme.jsx',
    'src/bilesenler/onizleme/KisiselWebSitesi.jsx',
    'src/bilesenler/onizleme/MinimalistEditorialSite.jsx',
    'src/bilesenler/onizleme/VintageEditorialSite.jsx',
  ]) {
    const icerik = fs.readFileSync(path.resolve(process.cwd(), dosya), 'utf8');
    assert.ok(icerik.includes('kadraj={video.kadraj}'), `${dosya}: video.kadraj gecilmiyor`);
  }
});

test('Faz 2: Zorunlu bos slotlar konum ve oraniyla gorunur kalir, opsiyoneller hata uretmez ve dolu icerik yer tutucuyu degistirir', () => {
  const sablon = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');

  const slotMetinleri = {
    recipient_name: 'Selin',
    sender_name: 'Emre',
    // personal_paragraph bos -> zorunlu eksik
    // poem bos -> opsiyonel
  };
  const slotMedyalari = {
    photo_1: {
      id: 'f1',
      tur: SLOT_TURLERI.FOTOGRAF,
      ad: 'kapak.jpg',
      onizlemeUrl: 'blob:https://test.local/f1',
      kadraj: { odakX: 30, odakY: 40, yakinlastirma: 1.4, oran: '4/5' },
    },
    photo_2: {
      id: 'f2',
      tur: SLOT_TURLERI.FOTOGRAF,
      ad: 'serit.jpg',
      onizlemeUrl: 'blob:https://test.local/f2',
    },
    photo_3: {
      id: 'f3',
      tur: SLOT_TURLERI.FOTOGRAF,
      ad: 'zaman.jpg',
      onizlemeUrl: 'blob:https://test.local/f3',
    },
    photo_4: {
      id: 'f4',
      tur: SLOT_TURLERI.FOTOGRAF,
      ad: 'serit2.jpg',
      onizlemeUrl: 'blob:https://test.local/f4',
    },
    // photo_5 bilerek bos (zorunlu)
    photo_6: {
      id: 'f6',
      tur: SLOT_TURLERI.FOTOGRAF,
      ad: 'detay.jpg',
      onizlemeUrl: 'blob:https://test.local/f6',
    },
  };

  const cozumTR = sablonSlotGorunumleriniHazirla({
    sablon,
    slotMetinleri,
    slotMedyalari,
    eksikSlotlariGoster: true,
    dil: 'tr',
  });

  // Sira korunur
  assert.deepEqual(
    cozumTR.siraliSlotlar.map((s) => s.slotId),
    sablon.slotlar.map((s) => s.slotId)
  );

  // Zorunlu bos photo_5 kendi konumunda gorunur kalir
  const foto5 = cozumTR.slotHaritasi.photo_5;
  assert.equal(foto5.durum, SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU);
  assert.equal(foto5.gosterilsinMi, true);
  assert.equal(foto5.hataDurumu, true);
  assert.equal(foto5.eksikEtiketi, 'Fotoğraf 5 eksik');
  assert.deepEqual(foto5.kadrajStili.kutuStili, { aspectRatio: '1 / 1' });

  // EN dil etiketi kontrolu
  assert.equal(
    slotEksikEtiketiAl(foto5.slot, 'en'),
    'Photo 5 missing'
  );

  // Zorunlu bos metin slotu gorunur
  const paragraf = cozumTR.slotHaritasi.personal_paragraph;
  assert.equal(paragraf.durum, SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU);
  assert.equal(paragraf.gosterilsinMi, true);
  assert.equal(paragraf.hataDurumu, true);
  assert.equal(paragraf.eksikEtiketi, 'Kişisel Paragraf eksik');

  // Opsiyonel bos slotlar (photo_7, horizontal_video_1, poem) varsayilan 'gizle' kuralina uyar ve HATA URETMEZ
  for (const opsId of ['photo_7', 'horizontal_video_1', 'poem']) {
    const ops = cozumTR.slotHaritasi[opsId];
    assert.equal(ops.durum, SLOT_GORUNUM_DURUMLARI.GIZLI);
    assert.equal(ops.gosterilsinMi, false);
    assert.equal(ops.hataDurumu, false);
  }

  // Opsiyonel slot bosDavranis='yer_tutucu' kuralina sahip oldugunda hata olmadan yer tutucu gosterir
  const opsYerTutucuSlot = {
    ...cozumTR.slotHaritasi.horizontal_video_1.slot,
    gorunumKurallari: { bosDavranis: 'yer_tutucu' },
  };
  const opsYerTutucuSonuc = slotGorunumDurumuCoz(opsYerTutucuSlot, {
    slotMedyalari: {},
    eksikSlotlariGoster: true,
    dil: 'en',
  });
  assert.equal(opsYerTutucuSonuc.durum, SLOT_GORUNUM_DURUMLARI.EKSIK_OPSIYONEL);
  assert.equal(opsYerTutucuSonuc.gosterilsinMi, true);
  assert.equal(opsYerTutucuSonuc.hataDurumu, false);

  // photo_5 dolduruldugunda yer tutucu yerine gercek icerik gecer
  const guncelCozum = sablonSlotGorunumleriniHazirla({
    sablon,
    slotMetinleri: {
      ...slotMetinleri,
      personal_paragraph: 'Nice güzel yıllara.',
    },
    slotMedyalari: {
      ...slotMedyalari,
      photo_5: {
        id: 'f5',
        tur: SLOT_TURLERI.FOTOGRAF,
        ad: 'kare.jpg',
        onizlemeUrl: 'blob:https://test.local/f5',
      },
    },
    eksikSlotlariGoster: true,
    dil: 'tr',
  });
  assert.equal(guncelCozum.slotHaritasi.photo_5.durum, SLOT_GORUNUM_DURUMLARI.DOLU);
  assert.equal(guncelCozum.slotHaritasi.photo_5.medya.id, 'f5');
  assert.equal(guncelCozum.eksikZorunluSayisi, 0);

  // Semantik izolasyon: dogumGunu/eglenceli icinde poem veya personal_paragraph short_message'a kaymaz
  const dogum = sablonIdIleGetir(
    'dogumgunu-eglenceli-kutlama-v1',
    1,
    'dogumGunu',
    'eglenceli'
  );
  const dogumCozum = sablonSlotGorunumleriniHazirla({
    sablon: dogum,
    slotMetinleri: {
      recipient_name: 'Can',
      sender_name: 'Ece',
      personal_paragraph: 'Bu alan short_message degildir.',
      poem: 'Bu da short_message degildir.',
    },
    slotMedyalari: {
      horizontal_video_1: {
        id: 'hv1',
        tur: SLOT_TURLERI.VIDEO,
        onizlemeUrl: 'blob:https://test.local/hv1',
      },
    },
  });
  assert.equal(
    dogumCozum.slotHaritasi.short_message.durum,
    SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU
  );
  assert.equal(
    dogumCozum.slotHaritasi.vertical_video_1.durum,
    SLOT_GORUNUM_DURUMLARI.GIZLI
  );
});

test('Faz 2: SablonSlotAlanlari OtomatikVideoOynatici kullanir ve raw video etiketi tasimaz', () => {
  const bilesenKaynak = fs.readFileSync(
    path.resolve(
      process.cwd(),
      'src/bilesenler/onizleme/SablonSlotAlanlari.jsx'
    ),
    'utf8'
  );
  assert.ok(bilesenKaynak.includes('SablonSlotYerTutucu'));
  assert.ok(bilesenKaynak.includes('SablonMedyaSlotu'));
  assert.ok(bilesenKaynak.includes('SablonMetinSlotu'));
  assert.ok(bilesenKaynak.includes('<OtomatikVideoOynatici'));
  assert.ok(bilesenKaynak.includes('sabitOran={slot.hedefOran || null}'));
  assert.equal(bilesenKaynak.includes('<video'), false);
});
