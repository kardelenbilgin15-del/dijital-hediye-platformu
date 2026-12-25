import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { metinler } from '../src/ceviriler/metinler.js';
import { ozelGunlerVerisi } from '../src/veri/ozelGunlerVerisi.js';
import { aktifTasarimTemalari } from '../src/veri/tasarimTemalariVerisi.js';
import { dogumGunuToreniGerekliMi } from '../src/veri/dogumGunuToreniVerisi.js';
import { girisToreniTipiGetir } from '../src/veri/girisTorenleriVerisi.js';
import {
  ARKADASLIK_TOPLAM_MS,
  BABALAR_TOPLAM_MS,
  FAZ35_TEMA_STILLERI,
  FAZ35_TOREN_GUNLERI,
  MEZUNIYET_TOPLAM_MS,
  SANA_OZEL_TOPLAM_MS,
  TESEKKUR_TOPLAM_MS,
  YENI_IS_TOPLAM_MS,
  faz35TorenTemasiGetir,
  faz35ToreniTipiGetir,
} from '../src/veri/faz35TorenleriVerisi.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const kokDizin = path.resolve(__dirname, '..');

function dosyaOku(goreliYol) {
  return fs.readFileSync(path.join(kokDizin, goreliYol), 'utf8');
}

function yorumsuzKod(kaynak) {
  return kaynak.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

test('Faz 35 kalan tam 6 ozel gun icin tetiklenir ve Faz 33-34 ile cakismaz', () => {
  assert.deepEqual(
    [...FAZ35_TOREN_GUNLERI].sort(),
    [
      'arkadaslik',
      'babalarGunu',
      'mezuniyet',
      'sanaOzel',
      'tesekkur',
      'yeniIsBasari',
    ],
  );

  assert.equal(faz35ToreniTipiGetir(null), null);
  assert.equal(faz35ToreniTipiGetir({}), null);

  for (const gun of ozelGunlerVerisi) {
    const veri = { ozelGun: gun.anahtar, sablonId: `minimalist_${gun.anahtar}_v1` };
    const faz33 = dogumGunuToreniGerekliMi(veri);
    const faz34 = Boolean(girisToreniTipiGetir(veri));
    const faz35 = Boolean(faz35ToreniTipiGetir(veri));

    assert.equal(
      Number(faz33) + Number(faz34) + Number(faz35),
      1,
      `${gun.anahtar} benzersiz bir giris torenine sahip olmali`,
    );
  }
});

test('Faz 35 toren sureleri onaylanan ritim sinirlarindadir', () => {
  const sureler = [
    BABALAR_TOPLAM_MS,
    ARKADASLIK_TOPLAM_MS,
    MEZUNIYET_TOPLAM_MS,
    YENI_IS_TOPLAM_MS,
    TESEKKUR_TOPLAM_MS,
    SANA_OZEL_TOPLAM_MS,
  ];
  for (const sure of sureler) {
    assert.ok(sure >= 6000 && sure <= 8200, `Sure beklenen aralik disinda: ${sure}`);
  }
});

test('Faz 35 dort aktif tema icin ozgun sanat yonetimi paletleri sunar', () => {
  const temaAnahtarlari = aktifTasarimTemalari.map((t) => t.anahtar);
  assert.deepEqual(
    [...temaAnahtarlari].sort(),
    ['eglenceli', 'minimalist', 'romantik', 'vintage'],
  );

  const stiller = temaAnahtarlari.map((id) => faz35TorenTemasiGetir(id));
  for (const stil of stiller) {
    assert.ok(FAZ35_TEMA_STILLERI[stil.anahtar]);
    assert.ok(stil.geceZemin && stil.zemin && stil.altinAna && stil.govdeRenk);
  }

  assert.equal(new Set(stiller.map((s) => JSON.stringify(s))).size, 4);
  assert.deepEqual(
    faz35TorenTemasiGetir('bilinmeyen'),
    faz35TorenTemasiGetir('minimalist'),
  );
});

test('Faz 35 revize TR ve EN mesajlari birebir dogrudur', () => {
  for (const dil of ['tr', 'en']) {
    const alici = metinler[dil].aliciErisim;
    for (const anahtar of [
      'babalarGunuToreni',
      'arkadaslikToreni',
      'mezuniyetToreni',
      'yeniIsBasariToreni',
      'tesekkurToreni',
      'sanaOzelToreni',
    ]) {
      assert.ok(alici[anahtar]?.mesaj, `${dil}.${anahtar}.mesaj eksik`);
      assert.ok(alici[anahtar]?.ariaEtiketi, `${dil}.${anahtar}.ariaEtiketi eksik`);
    }
  }

  const trAlici = metinler.tr.aliciErisim;
  assert.equal(trAlici.babalarGunuToreni.mesaj, 'Bize kattığın her şey için...');
  assert.equal(trAlici.babalarGunuToreni.vurgu, 'her şey');
  assert.equal(trAlici.arkadaslikToreni.mesaj, 'Biriktirdiğimiz güzel anlar...');
  assert.equal(trAlici.mezuniyetToreni.mesaj, 'Benim gözümde emeklerin...');
  assert.equal(trAlici.yeniIsBasariToreni.mesaj, 'Işığın daha da parlasın.');
  assert.equal(trAlici.tesekkurToreni.merkezBaslik, 'Teşekkür Ederim');
  assert.equal(trAlici.tesekkurToreni.mesaj, 'Her şey için...');
  assert.equal(trAlici.sanaOzelToreni.mesaj, 'Sana ayırdığım küçük dünyam...');

  assert.equal(metinler.en.aliciErisim.tesekkurToreni.merkezBaslik, 'Thank You');
});

test('Faz 35 revize bilesen mimarisi kullanici tariflerine tam uyar', () => {
  const babalarKodu = dosyaOku('src/bilesenler/erisim/BabalarGunuIzToreni.jsx');
  const arkadaslikKodu = dosyaOku('src/bilesenler/erisim/ArkadaslikAnilarToreni.jsx');
  const mezuniyetKodu = dosyaOku('src/bilesenler/erisim/MezuniyetAgacToreni.jsx');
  const yeniIsKodu = dosyaOku('src/bilesenler/erisim/YeniIsBasariYildizToreni.jsx');
  const tesekkurKodu = dosyaOku('src/bilesenler/erisim/TesekkurNotToreni.jsx');
  const sanaOzelKodu = dosyaOku('src/bilesenler/erisim/SanaOzelEvrenToreni.jsx');

  assert.ok(babalarKodu.includes('ASIMETRIK_YILDIZLAR'));
  assert.ok(babalarKodu.includes('babalar-her-sey-parlak'));
  assert.ok(!babalarKodu.includes('babalar-kelime-yildiz-svg'));

  assert.ok(!arkadaslikKodu.includes('Anılarımız'));
  assert.ok(arkadaslikKodu.includes('ani-karalama-svg'));
  assert.ok(dosyaOku('src/bilesenler/erisim/ArkadaslikAnilarToreni.css').includes('defter-yakinlas'));

  assert.ok(!yorumsuzKod(mezuniyetKodu.toLowerCase()).includes('diploma'));
  assert.ok(mezuniyetKodu.includes('SAKURA_KUMELERI'));
  assert.ok(mezuniyetKodu.includes('YERE_DOKULENLER'));

  assert.ok(yeniIsKodu.includes('kivilcim-kanvas'));
  assert.ok(yeniIsKodu.includes('basari-apaydinlik-ekran'));
  assert.ok(!yorumsuzKod(yeniIsKodu.toLowerCase()).includes('firework'));

  assert.ok(tesekkurKodu.includes('sayfa-kat-dikey'));
  assert.ok(tesekkurKodu.includes('sayfa-kat-yatay'));
  assert.ok(tesekkurKodu.includes('Merci') && tesekkurKodu.includes('Gracias'));

  assert.ok(sanaOzelKodu.includes('ORION_YILDIZLARI'));
  assert.ok(sanaOzelKodu.includes('ORION_BAGLANTILARI'));
});

test('AliciSayfasi sifre sonrasi Faz 35 torenlerini baglar ve onceki fazlari bozmaz', () => {
  const aliciSayfasiKodu = dosyaOku('src/sayfalar/AliciSayfasi.jsx');

  for (const ad of [
    'DogumGunuPastaToreni',
    'YildonumuMektupToreni',
    'SevgililerGunuKalpToreni',
    'AnnelereGunuCicekToreni',
    'BabalarGunuIzToreni',
    'ArkadaslikAnilarToreni',
    'MezuniyetAgacToreni',
    'YeniIsBasariYildizToreni',
    'TesekkurNotToreni',
    'SanaOzelEvrenToreni',
    'faz35ToreniTipiGetir',
  ]) {
    assert.ok(aliciSayfasiKodu.includes(ad), `${ad} AliciSayfasi icinde bulunamadi`);
  }
});

test('Faz 35 bilesenleri motor bagimsizdir, Atla ve reduced-motion destekler', () => {
  const dosyalar = [
    'src/bilesenler/erisim/BabalarGunuIzToreni.jsx',
    'src/bilesenler/erisim/ArkadaslikAnilarToreni.jsx',
    'src/bilesenler/erisim/MezuniyetAgacToreni.jsx',
    'src/bilesenler/erisim/YeniIsBasariYildizToreni.jsx',
    'src/bilesenler/erisim/TesekkurNotToreni.jsx',
    'src/bilesenler/erisim/SanaOzelEvrenToreni.jsx',
  ];

  for (const yol of dosyalar) {
    const icerik = dosyaOku(yol);
    assert.ok(!icerik.includes('OrtamAnimasyonMotoru'), `${yol} motor bagimli olmamali`);
    assert.ok(icerik.includes('data-testid="toren-atla-dugme"'), `${yol} Atla icermeli`);
    assert.ok(!yorumsuzKod(icerik).includes('localStorage'));
    assert.ok(!yorumsuzKod(icerik).includes('indexedDB'));
  }

  for (const cssYol of dosyalar.map((f) => f.replace('.jsx', '.css'))) {
    assert.ok(
      dosyaOku(cssYol).includes('prefers-reduced-motion'),
      `${cssYol} reduced-motion icermeli`,
    );
  }
});

test('Faz 35 QA kum havuzu yalnizca DEV ortaminda acilir ve kullanici verisine dokunmaz', () => {
  const uygulamaKodu = dosyaOku('src/Uygulama.jsx');
  const qaKodu = yorumsuzKod(
    dosyaOku('src/bilesenler/erisim/GeciciFaz35TorenlerQaKumHavuzu.jsx'),
  );

  for (const rota of [
    '/qa/babalar-gunu-toreni',
    '/qa/arkadaslik-toreni',
    '/qa/mezuniyet-toreni',
    '/qa/yeni-is-toreni',
    '/qa/tesekkur-toreni',
    '/qa/sana-ozel-toreni',
  ]) {
    assert.ok(uygulamaKodu.includes(rota), `Eksik DEV rotasi: ${rota}`);
  }

  for (const yasak of ['OlusturmaSaglayici', 'localStorage', 'indexedDB', 'yayinlamaServisi', 'supabase']) {
    assert.ok(!qaKodu.includes(yasak), `QA kum havuzunda yasak ifade: ${yasak}`);
  }
  assert.ok(qaKodu.includes('data-qa-f35-sandbox="isolated-synthetic"'));
});
