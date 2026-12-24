import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  aliciSablonunuCoz,
  aliciVerisiNormalizeEt,
} from '../src/veri/aliciErisimYardimcilari.js';
import { sablonGetir, sablonIdIleGetir } from '../src/veri/sablonTanimlari.js';
import {
  ARSIVLENMIS_TEMA_ANAHTARLARI,
  aktifSecilebilirTemaMi,
  aktifTasarimTemalari,
  tasarimTemalariVerisi,
} from '../src/veri/tasarimTemalariVerisi.js';
import { sunucuSablonDogrula } from '../supabase/functions/_shared/sablonDogrulama.ts';

const PROJE_KOKU = process.cwd();

test('Faz 24 (1/4): Kullanicilara sunulan aktif tema listesi tam olarak 4 temadan olusur', () => {
  assert.equal(aktifTasarimTemalari.length, 4);
  assert.deepEqual(
    aktifTasarimTemalari.map((t) => t.anahtar),
    ['minimalist', 'vintage', 'romantik', 'eglenceli']
  );

  for (const anahtar of ['minimalist', 'vintage', 'romantik', 'eglenceli']) {
    assert.equal(aktifSecilebilirTemaMi(anahtar), true);
  }

  for (const arsivAnahtar of ARSIVLENMIS_TEMA_ANAHTARLARI) {
    assert.equal(aktifSecilebilirTemaMi(arsivAnahtar), false);
    assert.equal(
      aktifTasarimTemalari.some((t) => t.anahtar === arsivAnahtar),
      false
    );
  }

  assert.equal(aktifSecilebilirTemaMi(null), false);
  assert.equal(aktifSecilebilirTemaMi(''), false);
  assert.equal(aktifSecilebilirTemaMi('gecersiz-tema'), false);
});

test('Faz 24 (2/4): Tum secim yuzeyleri ve URL/taslak giris yollari yalnizca 4 aktif temaya izin verir', () => {
  const secimAdimiKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/olusturma/TemaSecimAdimi.jsx'),
    'utf8'
  );
  const vitrinKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/TasarimTemalariBolumu.jsx'),
    'utf8'
  );
  const olusturSayfasiKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/sayfalar/OlusturSayfasi.jsx'),
    'utf8'
  );
  const baglamKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/baglam/OlusturmaBaglami.jsx'),
    'utf8'
  );

  assert.ok(secimAdimiKaynak.includes('aktifTasarimTemalari.map('));
  assert.equal(/\btasarimTemalariVerisi\.(map|find|some)\b/.test(secimAdimiKaynak), false);

  assert.ok(vitrinKaynak.includes('aktifTasarimTemalari.map('));
  assert.equal(/\btasarimTemalariVerisi\.(map|find|some)\b/.test(vitrinKaynak), false);

  assert.ok(olusturSayfasiKaynak.includes('aktifSecilebilirTemaMi(baslangicTema)'));
  assert.equal(/\btasarimTemalariVerisi\.(map|find|some)\b/.test(olusturSayfasiKaynak), false);

  assert.ok(baglamKaynak.includes('aktifSecilebilirTemaMi(ayristirilan?.tasarimTemasi)'));
  assert.ok(baglamKaynak.includes('aktifSecilebilirTemaMi(yeniTema)'));
});

test('Faz 24 (3/4): Glamour ve Editorial tanimlari ve render yollari arsiv uyumlulugu icin korunur', () => {
  assert.equal(tasarimTemalariVerisi.length, 6);
  const glamour = tasarimTemalariVerisi.find((t) => t.anahtar === 'glamour');
  const editorial = tasarimTemalariVerisi.find((t) => t.anahtar === 'editorial');
  assert.ok(glamour && glamour.zeminRengi === '#24211F');
  assert.ok(editorial && editorial.zeminRengi === '#F6F3EE');

  const kwsKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/KisiselWebSitesi.jsx'),
    'utf8'
  );
  const kwsCssKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/KisiselWebSitesi.css'),
    'utf8'
  );

  assert.ok(kwsKaynak.includes('tasarimTemalariVerisi.find('));
  assert.ok(kwsKaynak.includes("tema.anahtar === 'glamour'"));
  assert.ok(kwsKaynak.includes("tema.anahtar === 'editorial'"));
  assert.ok(kwsCssKaynak.includes('.kws-tema-glamour'));
  assert.ok(kwsCssKaynak.includes('.kws-tema-editorial'));
});

test('Faz 24 (4/4): Onceden yayinlanmis Glamour ve Editorial hediye siteleri alici akisinda eksiksiz cozumlenir', () => {
  // Editorial acik tasarimli v1 sablonu ve gecici Glamour/Editorial kayitlari bozulmamali
  const mezuniyetEditorial = sablonIdIleGetir(
    'mezuniyet-editorial-basari-v1',
    1,
    'mezuniyet',
    'editorial'
  );
  assert.ok(mezuniyetEditorial);
  assert.equal(mezuniyetEditorial.tasarimTemasi, 'editorial');

  const glamourGecici = sablonGetir('yildonumu', 'glamour');
  assert.equal(glamourGecici.tasarimTemasi, 'glamour');

  assert.equal(
    sunucuSablonDogrula({
      sablonId: 'mezuniyet-editorial-basari-v1',
      sablonSurumu: 1,
      ozelGun: 'mezuniyet',
      tasarimTemasi: 'editorial',
    }).gecerli,
    true
  );

  // Eski sablonlu Editorial yayinlanmis site alici normalizasyonu
  const aliciEditorial = aliciVerisiNormalizeEt({
    site: {
      siteKodu: 'edit-2026-test',
      ozelGun: 'mezuniyet',
      tasarimTemasi: 'editorial',
      sablonId: 'mezuniyet-editorial-basari-v1',
      sablonSurumu: 1,
      kisiselBilgiler: { hazirlayanAdi: 'Ege' },
      slotMetinleri: {
        recipient_name: 'Deniz',
        sender_name: 'Ege',
        personal_paragraph: 'Tebrikler!',
      },
      ekBolumler: [],
    },
    fotograflar: [
      {
        id: 'f1',
        onizlemeUrl: 'https://ornek.test/f1.jpg',
        slotId: 'photo_1',
        sira: 1,
      },
    ],
    videolar: [],
  });
  const cozulmusEditorial = aliciSablonunuCoz(aliciEditorial);
  assert.equal(aliciEditorial.tasarimTemasi, 'editorial');
  assert.equal(cozulmusEditorial.sablon?.sablonId, 'mezuniyet-editorial-basari-v1');

  // Legacy (sablonId-siz) Glamour yayinlanmis site alici normalizasyonu
  const aliciGlamour = aliciVerisiNormalizeEt({
    site: {
      siteKodu: 'glam-2026-test',
      ozelGun: 'yildonumu',
      tasarimTemasi: 'glamour',
      kisiselBilgiler: {
        siteBasligi: 'Bizim Hikayemiz',
        mesaj: 'Nice yillara.',
      },
      ekBolumler: [],
    },
    fotograflar: [
      {
        id: 'gf1',
        onizlemeUrl: 'https://ornek.test/gf1.jpg',
        sira: 1,
      },
    ],
    videolar: [],
  });
  const cozulmusGlamour = aliciSablonunuCoz(aliciGlamour);
  assert.equal(aliciGlamour.tasarimTemasi, 'glamour');
  assert.equal(cozulmusGlamour.sablon, null);
});
