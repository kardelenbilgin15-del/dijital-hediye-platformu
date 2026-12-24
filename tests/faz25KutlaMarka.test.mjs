import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import { markaAyari } from '../src/veri/markaAyari.js';

const PROJE_KOKU = process.cwd();

test('Faz 25 (1/3): Kutla marka varligi PNG formatinda dogru konumda bulunur ve markaAyari gunceldir', () => {
  const pngYolu = path.join(PROJE_KOKU, 'public/images/brand/kutla-logo.png');
  const webpYolu = path.join(PROJE_KOKU, 'public/images/brand/kutla-logo.webp');

  assert.equal(fs.existsSync(pngYolu), true);
  assert.equal(fs.existsSync(webpYolu), false);

  const tampon = fs.readFileSync(pngYolu);
  // PNG sihirli baytlari
  assert.deepEqual(
    Array.from(tampon.subarray(0, 8)),
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  );

  assert.equal(markaAyari.logoGorseli, '/images/brand/kutla-logo.png');
  assert.equal(markaAyari.geciciMod, false);
  assert.equal(markaAyari.slogan, 'Bir kutlama, iki tıklama.');
  assert.equal(markaAyari.ozelMarkaAdi.tr, 'Kutla');
  assert.equal(markaAyari.ozelMarkaAdi.en, 'Kutla');
});

test('Faz 25 (2/3): MarkaAlani ve CSS logo oranini korur, metinle logoyu yeniden uretmez', () => {
  const jsx = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/MarkaAlani.jsx'),
    'utf8'
  );
  const css = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/MarkaAlani.css'),
    'utf8'
  );

  assert.ok(jsx.includes('markaAyari.logoGorseli'));
  assert.ok(jsx.includes('className="marka-logo"'));
  assert.ok(css.includes('object-fit: contain;'));
  assert.ok(css.includes('width: auto;'));
  assert.ok(css.includes('aspect-ratio: 3 / 2;'));
});

test('Faz 25 (3/3): TR ve EN marka metinleri dogru yazimla mevcuttur ve favicon.svg korunmustur', () => {
  assert.equal(metinler.tr.marka.geciciEtiket, 'Kutla');
  assert.equal(metinler.en.marka.geciciEtiket, 'Kutla');
  assert.equal(metinler.tr.marka.slogan, 'Bir kutlama, iki tıklama.');
  assert.equal(metinler.en.marka.slogan, 'Bir kutlama, iki tıklama.');
  assert.ok(metinler.tr.sayfaBasliklari.anaSayfa.includes('Kutla'));
  assert.ok(metinler.en.sayfaBasliklari.anaSayfa.includes('Kutla'));
  assert.equal(
    fs.existsSync(path.join(PROJE_KOKU, 'public/favicon.svg')),
    true
  );
});

test('Faz 25 (4/4): Kutla favicon PNG dosyalari dogru boyutta, RGBA seffaf ve index.html baglantilari tamdir', () => {
  const ihdrBoyutOku = (relYol) => {
    const buf = fs.readFileSync(path.join(PROJE_KOKU, relYol));
    assert.deepEqual(
      Array.from(buf.subarray(0, 8)),
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
    );
    return {
      genislik: buf.readUInt32BE(16),
      yukseklik: buf.readUInt32BE(20),
      renkTuru: buf[25], // 6 = RGBA (alpha kanalli)
    };
  };

  assert.deepEqual(ihdrBoyutOku('public/images/brand/kutla-favicon-master.png'), {
    genislik: 2048,
    yukseklik: 2048,
    renkTuru: 6,
  });
  assert.deepEqual(ihdrBoyutOku('public/favicon-32x32.png'), {
    genislik: 32,
    yukseklik: 32,
    renkTuru: 6,
  });
  assert.deepEqual(ihdrBoyutOku('public/favicon-16x16.png'), {
    genislik: 16,
    yukseklik: 16,
    renkTuru: 6,
  });
  assert.deepEqual(ihdrBoyutOku('public/apple-touch-icon.png'), {
    genislik: 180,
    yukseklik: 180,
    renkTuru: 6,
  });

  const indexHtml = fs.readFileSync(path.join(PROJE_KOKU, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('href="%BASE_URL%favicon-32x32.png?v=2"'));
  assert.ok(indexHtml.includes('href="%BASE_URL%favicon-16x16.png?v=2"'));
  assert.ok(indexHtml.includes('href="%BASE_URL%apple-touch-icon.png?v=2"'));
  assert.equal(indexHtml.includes('rel="icon" type="image/svg+xml"'), false);
});
