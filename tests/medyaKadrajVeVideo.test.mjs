import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import { aliciVerisiNormalizeEt } from '../src/veri/aliciErisimYardimcilari.js';
import {
  fotografKadrajNormalizeEt,
  fotografKadrajStiliAl,
  ozelKadrajVarMi,
  suruklemedenOdakHesapla,
  VARSAYILAN_KADRAJ,
} from '../src/veri/fotografKadraj.js';

test('Fotograf kadraj normalizasyonu, sinirlama, surukleme ve sifirlama tutarli calisir', () => {
  // Eski veya ayarlanmamis fotograflar null doner ve mevcut davranisi bozmaz
  assert.equal(fotografKadrajNormalizeEt(null), null);
  assert.equal(fotografKadrajNormalizeEt(undefined), null);
  assert.equal(fotografKadrajNormalizeEt(VARSAYILAN_KADRAJ), null);
  assert.equal(ozelKadrajVarMi(null), false);
  assert.deepEqual(fotografKadrajStiliAl(null), {
    ozelKadrajMi: false,
    kutuStili: undefined,
    gorselStili: undefined,
  });

  // Sinir disi ve gecersiz degerler guvenli araliga cekilir
  const normalize = fotografKadrajNormalizeEt({
    odakX: 140,
    odakY: -10,
    yakinlastirma: 5,
    oran: 'gecersiz-oran',
  });
  assert.deepEqual(normalize, {
    odakX: 100,
    odakY: 0,
    yakinlastirma: 3,
    oran: 'otomatik',
  });

  // Surukleme ile odak kaydirma ve yakinlastirma
  const suruklenen = suruklemedenOdakHesapla(
    { odakX: 50, odakY: 50, yakinlastirma: 2, oran: '16/9' },
    { deltaX: -60, deltaY: 45, genislik: 300, yukseklik: 225 }
  );
  assert.deepEqual(suruklenen, {
    odakX: 60,
    odakY: 40,
    yakinlastirma: 2,
    oran: '16/9',
  });

  // Stil uretimi tum temalarda ayni objectPosition ve transform uygular
  const { ozelKadrajMi, kutuStili, gorselStili } =
    fotografKadrajStiliAl(suruklenen);
  assert.equal(ozelKadrajMi, true);
  assert.deepEqual(kutuStili, { aspectRatio: '16 / 9' });
  assert.equal(gorselStili.objectFit, 'cover');
  assert.equal(gorselStili.objectPosition, '60% 40%');
  assert.equal(gorselStili.transform, 'scale(2)');
  assert.equal(gorselStili.transformOrigin, '60% 40%');
});

test('aliciVerisiNormalizeEt fotograf kadraj bilgisini korur, eski kayitlarda null verir', () => {
  const yanit = {
    site: {
      siteKodu: 'ab34-cd56-ef78',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'minimalist',
      kisiselBilgiler: { siteBasligi: 'Test' },
      ekBolumler: [],
    },
    fotograflar: [
      {
        id: 'f1',
        ad: 'kadrajli.jpg',
        boyut: 1000,
        onizlemeUrl: 'https://signed.test/f1.jpg',
        kadraj: { odakX: 25, odakY: 75, yakinlastirma: 1.5, oran: '4/5' },
      },
      {
        id: 'f2',
        ad: 'eski.jpg',
        boyut: 1000,
        onizlemeUrl: 'https://signed.test/f2.jpg',
      },
    ],
    videolar: [],
  };

  const normalize = aliciVerisiNormalizeEt(yanit, 'ab34-cd56-ef78');
  assert.deepEqual(normalize.fotograflar[0].kadraj, {
    odakX: 25,
    odakY: 75,
    yakinlastirma: 1.5,
    oran: '4/5',
  });
  assert.equal(normalize.fotograflar[1].kadraj, null);
});

test('TR ve EN kadraj ile sessiz otomatik video metinleri eksiksizdir', () => {
  for (const dil of ['tr', 'en']) {
    const fotoMetin = metinler[dil].icerikAkisi.fotografYukleme;
    assert.ok(fotoMetin.kadrajButonu.length > 0);
    assert.ok(fotoMetin.kadrajModal.baslik.length > 0);
    assert.ok(fotoMetin.kadrajModal.sifirlaButonu.length > 0);
    assert.ok(fotoMetin.kadrajModal.kaydetButonu.length > 0);
    for (const oran of ['otomatik', '4/3', '16/9', '4/5', '1/1']) {
      assert.ok(fotoMetin.kadrajModal.oranlar[oran].length > 0);
    }

    const onizlemeMetin = metinler[dil].sonOnizleme;
    assert.ok(onizlemeMetin.videoOtomatikBaslatilamadi.length > 0);
    assert.ok(onizlemeMetin.videoSesiAc.length > 0);
    assert.ok(onizlemeMetin.videoSesiKapat.length > 0);
    assert.ok(onizlemeMetin.videoSesiAcAria.length > 0);
    assert.ok(onizlemeMetin.videoSesiKapatAria.length > 0);
  }
});

test('OtomatikVideoOynatici kontrolleri kaldirir, autoPlay/loop/muted/playsInline ve yalnizca ses butonu sunar', () => {
  const oynaticiKaynak = fs.readFileSync(
    path.resolve(
      process.cwd(),
      'src/bilesenler/onizleme/OtomatikVideoOynatici.jsx'
    ),
    'utf8'
  );
  assert.ok(oynaticiKaynak.includes('autoPlay'));
  assert.ok(oynaticiKaynak.includes('loop'));
  assert.ok(oynaticiKaynak.includes('muted={!sesAcikMi}'));
  assert.ok(oynaticiKaynak.includes('playsInline'));
  assert.equal(oynaticiKaynak.includes('controls'), false);
  assert.ok(oynaticiKaynak.includes('kws-video-ses-dugme'));
  assert.ok(oynaticiKaynak.includes('videoOtomatikBaslatilamadi'));

  for (const dosya of [
    'src/bilesenler/onizleme/KisiselWebSitesi.jsx',
    'src/bilesenler/onizleme/MinimalistEditorialSite.jsx',
    'src/bilesenler/icerik/CanliSiteOnizleme.jsx',
  ]) {
    const icerik = fs.readFileSync(path.resolve(process.cwd(), dosya), 'utf8');
    assert.ok(icerik.includes('<OtomatikVideoOynatici'), `${dosya}: OtomatikVideoOynatici eksik`);
    assert.ok(icerik.includes('fotografKadrajStiliAl('), `${dosya}: kadraj stili eksik`);
    assert.equal(icerik.includes('<video'), false, `${dosya}: dogrudan <video> kalmamali`);
  }
});
