import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import { tasarimTemalariVerisi } from '../src/veri/tasarimTemalariVerisi.js';

test('Minimalist tema paleti yeni editorial kimlikle guncel ve diger 5 tema korunmustur', () => {
  assert.equal(tasarimTemalariVerisi.length, 6);

  const minimalist = tasarimTemalariVerisi.find((t) => t.anahtar === 'minimalist');
  assert.equal(minimalist.zeminRengi, '#FFFFFF');
  assert.equal(minimalist.ikincilZemin, '#FAFAFA');
  assert.equal(minimalist.cerceveRengi, '#111111');
  assert.equal(minimalist.metinRengi, '#111111');
  assert.equal(minimalist.ikincilMetinRengi, '#555555');
  assert.deepEqual(minimalist.palet, ['#FFFFFF', '#FAFAFA', '#111111']);

  const digerTemalar = tasarimTemalariVerisi
    .filter((t) => t.anahtar !== 'minimalist')
    .map((t) => t.anahtar);
  assert.deepEqual(digerTemalar, [
    'vintage',
    'romantik',
    'glamour',
    'editorial',
    'eglenceli',
  ]);

  const vintage = tasarimTemalariVerisi.find((t) => t.anahtar === 'vintage');
  assert.equal(vintage.zeminRengi, '#F4F1EA');
  const glamour = tasarimTemalariVerisi.find((t) => t.anahtar === 'glamour');
  assert.equal(glamour.zeminRengi, '#24211F');
});

test('TR ve EN Minimalist editorial metin anahtarlari eksiksizdir', () => {
  for (const dil of ['tr', 'en']) {
    const min = metinler[dil].sonOnizleme.minimalist;
    for (const anahtar of [
      'menuAcAria',
      'menuKapatAria',
      'menuNavAria',
      'hikayeBaslik',
      'alintiBaslik',
      'bolumlerBaslik',
      'fotoTekil',
      'fotoCogul',
      'videoTekil',
      'videoCogul',
      'mektubaGit',
      'galeriyeGit',
      'notlaraGit',
    ]) {
      assert.equal(typeof min[anahtar], 'string', `${dil}.minimalist.${anahtar}`);
      assert.ok(min[anahtar].length > 0);
    }

    for (const bilgiAnahtar of ['gun', 'tarih', 'alici', 'hazirlayan', 'medya']) {
      assert.equal(typeof min.bilgiEtiketleri[bilgiAnahtar], 'string');
      assert.ok(min.bilgiEtiketleri[bilgiAnahtar].length > 0);
    }
  }
});

test('MinimalistEditorialSite yalnizca minimalist temada kullanilir, diger temalar ve veri guvenligi korunur', () => {
  const kwsKaynak = fs.readFileSync(
    path.resolve(process.cwd(), 'src/bilesenler/onizleme/KisiselWebSitesi.jsx'),
    'utf8'
  );
  assert.ok(kwsKaynak.includes("if (tema.anahtar === 'minimalist')"));
  assert.ok(kwsKaynak.includes('<MinimalistEditorialSite'));
  assert.ok(kwsKaynak.includes("tema.anahtar === 'editorial'"));
  assert.ok(kwsKaynak.includes("tema.anahtar === 'romantik'"));

  const minJsx = fs.readFileSync(
    path.resolve(
      process.cwd(),
      'src/bilesenler/onizleme/MinimalistEditorialSite.jsx'
    ),
    'utf8'
  );
  assert.ok(minJsx.includes('min-ed-header'));
  assert.ok(minJsx.includes('min-ed-hamburger'));
  assert.ok(minJsx.includes('min-ed-oval-svg'));
  assert.ok(minJsx.includes('min-ed-genis-banner'));
  assert.ok(minJsx.includes('min-ed-bilgi-seridi'));
  assert.ok(minJsx.includes('min-ed-hikaye'));
  assert.ok(minJsx.includes('min-ed-alinti'));
  assert.ok(minJsx.includes('min-ed-galeri'));
  assert.ok(minJsx.includes('OtomatikVideoOynatici'));
  assert.ok(minJsx.includes('min-ed-bolumler'));
  assert.ok(minJsx.includes('aliciGorunumu'));

  const minCss = fs.readFileSync(
    path.resolve(
      process.cwd(),
      'src/bilesenler/onizleme/MinimalistEditorialSite.css'
    ),
    'utf8'
  );
  assert.ok(minCss.includes('grayscale(100%)'));
  assert.ok(minCss.includes('contrast(1.1)'));
  assert.ok(minCss.includes('object-fit: cover'));
  assert.ok(minCss.includes('@media (max-width: 900px)'));
  assert.ok(minCss.includes('@media (max-width: 680px)'));
});
