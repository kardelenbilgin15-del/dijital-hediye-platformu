import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  TOREN_ASAMALARI,
  TOREN_SURELERI_MS,
  TOREN_TEMA_STILLERI,
  TOREN_TOPLAM_SURE_MS,
  dogumGunuToreniGerekliMi,
  torenTemasiGetir,
} from '../src/veri/dogumGunuToreniVerisi.js';
import { ozelGunlerVerisi } from '../src/veri/ozelGunlerVerisi.js';
import { aktifTasarimTemalari } from '../src/veri/tasarimTemalariVerisi.js';

const PROJE_KOKU = process.cwd();

function oku(goreliYol) {
  return fs.readFileSync(path.resolve(PROJE_KOKU, goreliYol), 'utf8');
}

test('Faz 33 (1/5): Dogum gunu toreni yalnizca ozelGun === dogumGunu icin tetiklenir; diger 9 ozel gunde devre disidir', () => {
  assert.equal(dogumGunuToreniGerekliMi({ ozelGun: 'dogumGunu' }), true);

  const digerGunler = ozelGunlerVerisi
    .map((g) => g.anahtar)
    .filter((anahtar) => anahtar !== 'dogumGunu');

  assert.equal(digerGunler.length, 9);
  for (const gun of digerGunler) {
    assert.equal(
      dogumGunuToreniGerekliMi({ ozelGun: gun, tasarimTemasi: 'minimalist' }),
      false,
      `${gun} icin toren tetiklenmemeli`
    );
  }

  assert.equal(dogumGunuToreniGerekliMi(null), false);
  assert.equal(dogumGunuToreniGerekliMi(undefined), false);
  assert.equal(dogumGunuToreniGerekliMi({}), false);
});

test('Faz 33 (2/5): Toren sureleri ve geri sayim adimlari deterministiktir', () => {
  assert.equal(TOREN_SURELERI_MS.dilekMs, 3000);
  assert.equal(TOREN_SURELERI_MS.geriSayimSaniye, 5);
  assert.equal(TOREN_SURELERI_MS.saniyeAdimMs, 1000);
  assert.ok(TOREN_SURELERI_MS.uflemeMs >= 1000);
  assert.ok(TOREN_SURELERI_MS.kapanisGecisMs >= 400);
  assert.equal(
    TOREN_TOPLAM_SURE_MS,
    3000 + 5 * 1000 + TOREN_SURELERI_MS.uflemeMs + TOREN_SURELERI_MS.kapanisGecisMs
  );
  assert.ok(TOREN_ASAMALARI.PASTA_GIRIS);
  assert.ok(TOREN_ASAMALARI.GERI_SAYIM);
  assert.ok(TOREN_ASAMALARI.MUM_SONME);
  assert.ok(TOREN_ASAMALARI.SAYFA_ACILIS);
});

test('Faz 33 (3/5): 4 aktif temanin tamami ozgun pasta, mum, konfeti ve zemin stillerine sahiptir', () => {
  const zeminler = new Set();
  for (const tema of aktifTasarimTemalari) {
    const stil = torenTemasiGetir(tema.anahtar);
    assert.equal(stil.anahtar, tema.anahtar);
    assert.ok(stil.zemin);
    assert.ok(stil.pastaKrema);
    assert.ok(stil.alevDis);
    assert.ok(Array.isArray(stil.konfetiPalet) && stil.konfetiPalet.length >= 4);
    zeminler.add(stil.zemin);
  }
  assert.equal(zeminler.size, 4);
  assert.equal(torenTemasiGetir('bilinmeyen').anahtar, TOREN_TEMA_STILLERI.minimalist.anahtar);
});

test('Faz 33 (4/5): TR ve EN toren metinleri ile zorunlu Turkce geri sayim kaliplari eksiksizdir', () => {
  assert.equal(metinler.tr.aliciErisim.dogumGunuToreni.dilekMesaji, 'Bir dilek tut...');
  assert.equal(
    metinler.tr.aliciErisim.dogumGunuToreni.geriSayimSablonu,
    '{saniye} saniye sonra üfle...'
  );
  assert.ok(metinler.tr.aliciErisim.dogumGunuToreni.kutlamaMesaji.length > 0);

  for (const dil of ['tr', 'en']) {
    const toren = metinler[dil].aliciErisim.dogumGunuToreni;
    assert.ok(toren.dilekMesaji.length > 0);
    assert.ok(toren.geriSayimSablonu.includes('{saniye}'));
    assert.ok(toren.kutlamaMesaji.length > 0);
    assert.ok(toren.ariaEtiketi.length > 0);
  }
});

test('Faz 33 (5/5): Bilesen izolasyonu, temiz zamanlayici yonetimi, koruma ve erisilebilirlik kurallari saglanir', () => {
  const aliciSayfa = oku('src/sayfalar/AliciSayfasi.jsx');
  const torenJsx = oku('src/bilesenler/erisim/DogumGunuPastaToreni.jsx');
  const torenCss = oku('src/bilesenler/erisim/DogumGunuPastaToreni.css');

  // Dogrulanmamis hediye icerigi ve toren sonrasi gosterim siniri
  assert.ok(aliciSayfa.includes('dogumGunuToreniGerekliMi'));
  assert.ok(aliciSayfa.includes('<DogumGunuPastaToreni'));
  assert.ok(aliciSayfa.includes('if (torenGosterilsinMi)'));

  // Toren bileseni ortak ortam animasyon motoruna ve depolamaya dokunmaz
  assert.equal(torenJsx.includes('OrtamAnimasyonMotoru'), false);
  for (const dosyaIcerik of [torenJsx, aliciSayfa]) {
    for (const yasak of [
      'localStorage',
      'sessionStorage',
      'indexedDB',
      'document.cookie',
      'history.state',
    ]) {
      assert.equal(dosyaIcerik.includes(yasak), false);
    }
  }

  // Zamanlayici temizligi, StrictMode iptal korumasi ve mum/duman/reduced-motion
  assert.ok(torenJsx.includes('clearTimeout'));
  assert.ok(torenJsx.includes('let iptal = false'));
  assert.ok(torenJsx.includes('toren-duman-iz'));
  assert.ok(torenJsx.includes('TorenKonfetiPatlamasi'));
  assert.ok(torenCss.includes('prefers-reduced-motion: reduce'));
  assert.ok(torenCss.includes('@keyframes torenDumanYuksel'));
  assert.ok(torenCss.includes('@keyframes torenAlevSon'));
});

test('Faz 33.1 (6/6): Toren QA kum havuzu yalnizca DEV ortaminda acilir ve depolama/Supabase kullanmaz', () => {
  const torenQa = oku('src/bilesenler/erisim/GeciciTorenQaKumHavuzu.jsx');
  const uygulama = oku('src/Uygulama.jsx');

  const yorumsuz = torenQa
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  for (const yasak of [
    'OlusturmaSaglayici',
    'OlusturmaBaglami',
    'medyaDeposu',
    'yayinlamaServisi',
    'siteErisimDogrula',
    'localStorage',
    'sessionStorage',
    'indexedDB',
    'IDBFactory',
    'document.cookie',
    'history.state',
  ]) {
    assert.equal(yorumsuz.includes(yasak), false, `QA kum havuzunda yasak: ${yasak}`);
  }

  assert.ok(torenQa.includes('toren-qa-cubuk-tekrar'));
  assert.ok(torenQa.includes('toren-qa-tema-'));
  assert.ok(uygulama.includes("import.meta.env.DEV"));
  assert.ok(uygulama.includes('<GeciciTorenQaKumHavuzu />'));
});
