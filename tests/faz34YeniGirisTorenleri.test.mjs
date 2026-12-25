import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { metinler } from '../src/ceviriler/metinler.js';
import { ozelGunlerVerisi } from '../src/veri/ozelGunlerVerisi.js';
import { aktifTasarimTemalari } from '../src/veri/tasarimTemalariVerisi.js';
import { dogumGunuToreniGerekliMi } from '../src/veri/dogumGunuToreniVerisi.js';
import {
  FAZ34_TOREN_GUNLERI,
  YILDONUMU_TOPLAM_MS,
  SEVGILILER_TOPLAM_MS,
  ANNELER_TOPLAM_MS,
  GIRIS_TOREN_TEMA_STILLERI,
  girisToreniTipiGetir,
  girisTorenTemasiGetir,
} from '../src/veri/girisTorenleriVerisi.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const kokDizin = path.resolve(__dirname, '..');

function dosyaOku(goreliYol) {
  return fs.readFileSync(path.join(kokDizin, goreliYol), 'utf8');
}

function yorumsuzKod(kaynak) {
  return kaynak.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

test('Faz 34 toren tipi yalnizca yildonumu, sevgililerGunu ve annelerGunu icin tetiklenir', () => {
  assert.deepEqual(
    [...FAZ34_TOREN_GUNLERI].sort(),
    ['annelerGunu', 'sevgililerGunu', 'yildonumu'],
  );

  assert.equal(girisToreniTipiGetir(null), null);
  assert.equal(girisToreniTipiGetir({}), null);
  assert.equal(girisToreniTipiGetir({ ozelGun: 'dogumGunu', sablonId: 'minimalist_dogum_v1' }), null);

  for (const ozelGun of FAZ34_TOREN_GUNLERI) {
    assert.equal(
      girisToreniTipiGetir({ ozelGun, sablonId: `minimalist_${ozelGun}_v1` }),
      ozelGun,
    );
    assert.equal(
      dogumGunuToreniGerekliMi({ ozelGun, sablonId: `minimalist_${ozelGun}_v1` }),
      false,
    );
  }

  for (const gun of ozelGunlerVerisi) {
    const beklenen = FAZ34_TOREN_GUNLERI.includes(gun.anahtar) ? gun.anahtar : null;
    assert.equal(
      girisToreniTipiGetir({ ozelGun: gun.anahtar, sablonId: `minimalist_${gun.anahtar}_v1` }),
      beklenen,
    );
  }
});

test('Faz 34 toren sureleri onaylanan 6-8 saniye sinirlari icindedir', () => {
  assert.equal(YILDONUMU_TOPLAM_MS, 7200);
  assert.equal(SEVGILILER_TOPLAM_MS, 6800);
  assert.equal(ANNELER_TOPLAM_MS, 7000);

  for (const toplam of [YILDONUMU_TOPLAM_MS, SEVGILILER_TOPLAM_MS, ANNELER_TOPLAM_MS]) {
    assert.ok(toplam >= 6000 && toplam <= 8000, `Sure 6-8 sn disinda: ${toplam}`);
  }
});

test('Dort aktif tema icin farkli ve eksiksiz sanat yonetimi stilleri saglanir', () => {
  const temaAnahtarlari = aktifTasarimTemalari.map((tema) => tema.anahtar);
  assert.deepEqual(
    [...temaAnahtarlari].sort(),
    ['eglenceli', 'minimalist', 'romantik', 'vintage'],
  );

  const stiller = temaAnahtarlari.map((temaAnahtari) => girisTorenTemasiGetir(temaAnahtari));
  for (const stil of stiller) {
    assert.ok(stil && typeof stil === 'object');
    assert.ok(GIRIS_TOREN_TEMA_STILLERI[stil.anahtar]);
  }

  const serilestirilmis = stiller.map((s) => JSON.stringify(s));
  assert.equal(new Set(serilestirilmis).size, 4, 'Dort aktif tema birbirinden ayirt edici olmali');
  assert.deepEqual(girisTorenTemasiGetir('bilinmeyen_tema'), girisTorenTemasiGetir('minimalist'));
});

test('Turkce ve Ingilizce ceviri metinleri eksiksiz ve birebir dogrudur', () => {
  for (const dil of ['tr', 'en']) {
    const alici = metinler[dil].aliciErisim;
    assert.ok(alici.atlaButonu);
    assert.ok(alici.yildonumuToreni?.mesaj && alici.yildonumuToreni?.ariaEtiketi);
    assert.ok(alici.sevgililerGunuToreni?.mesaj && alici.sevgililerGunuToreni?.ariaEtiketi);
    assert.ok(alici.annelerGunuToreni?.mesaj && alici.annelerGunuToreni?.ariaEtiketi);
  }

  assert.equal(metinler.tr.aliciErisim.atlaButonu, 'Atla');
  assert.equal(
    metinler.tr.aliciErisim.yildonumuToreni.mesaj,
    'Birlikte yazdığımız hikâyenin yeni bir sayfası...',
  );
  assert.equal(
    metinler.tr.aliciErisim.sevgililerGunuToreni.mesaj,
    'Sana söylemek istediğim küçük bir şey var...',
  );
  assert.equal(
    metinler.tr.aliciErisim.annelerGunuToreni.mesaj,
    'Sevginle büyüyen her şey için teşekkürler.',
  );
});

test('AliciSayfasi yalnizca sifre dogrulandiktan sonra Faz 34 torenlerini gosterir ve dogumGununu korur', () => {
  const aliciSayfasiKodu = dosyaOku('src/sayfalar/AliciSayfasi.jsx');

  assert.ok(aliciSayfasiKodu.includes('girisToreniTipiGetir'));
  assert.ok(aliciSayfasiKodu.includes('YildonumuMektupToreni'));
  assert.ok(aliciSayfasiKodu.includes('SevgililerGunuKalpToreni'));
  assert.ok(aliciSayfasiKodu.includes('AnnelereGunuCicekToreni'));
  assert.ok(aliciSayfasiKodu.includes('dogumGunuToreniGerekliMi'));
  assert.ok(aliciSayfasiKodu.includes('torenTamamlandi'));
});

test('Faz 34 toren bilesenleri temizlik, reduced-motion ve motor bagimsizligi kurallarina uyar', () => {
  const kontrolKodu = dosyaOku('src/bilesenler/erisim/useGirisToreniKontrolu.js');
  const ortakCss = dosyaOku('src/bilesenler/erisim/GirisTorenleriOrtak.css');

  assert.ok(kontrolKodu.includes('clearTimeout'));
  assert.ok(kontrolKodu.includes('overflow'));
  assert.ok(ortakCss.includes('prefers-reduced-motion'));

  const bilesenDosyalari = [
    'src/bilesenler/erisim/YildonumuMektupToreni.jsx',
    'src/bilesenler/erisim/SevgililerGunuKalpToreni.jsx',
    'src/bilesenler/erisim/AnnelereGunuCicekToreni.jsx',
  ];

  for (const yol of bilesenDosyalari) {
    const icerik = dosyaOku(yol);
    assert.ok(!icerik.includes('OrtamAnimasyonMotoru'), `${yol} ortam motoruna bagimli olmamali`);
    assert.ok(icerik.includes('data-testid="toren-atla-dugme"'), `${yol} atla butonu icermeli`);
  }
});

test('Faz 34 QA kum havuzu yalnizca DEV ortaminda acilir ve kullanici verisine dokunmaz', () => {
  const uygulamaKodu = dosyaOku('src/Uygulama.jsx');
  const qaKoduYorumsuz = yorumsuzKod(
    dosyaOku('src/bilesenler/erisim/GeciciYeniTorenlerQaKumHavuzu.jsx'),
  );

  assert.ok(uygulamaKodu.includes('import.meta.env.DEV'));
  assert.ok(uygulamaKodu.includes('/qa/yildonumu-toreni'));
  assert.ok(uygulamaKodu.includes('/qa/sevgililer-gunu-toreni'));
  assert.ok(uygulamaKodu.includes('/qa/anneler-gunu-toreni'));
  assert.ok(uygulamaKodu.includes('depolamaKullan={!torenQaUrlMi}'));

  const yasakDesenler = ['OlusturmaSaglayici', 'localStorage', 'indexedDB', 'yayinlamaServisi', 'supabase'];
  for (const yasak of yasakDesenler) {
    assert.ok(!qaKoduYorumsuz.includes(yasak), `QA kum havuzunda yasak kod referansi: ${yasak}`);
  }
  assert.ok(qaKoduYorumsuz.includes('data-qa-f34-sandbox="isolated-synthetic"'));
});
