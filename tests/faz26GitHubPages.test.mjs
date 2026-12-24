import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { publicVarlikYolu, uygulamaTabanYoluAl } from '../src/veri/varlikYolu.js';
import { paylasimBaglantisiOlustur } from '../src/veri/yayinlamaYardimcilari.js';

const PROJE_KOKU = process.cwd();

test('Faz 26 (1/4): publicVarlikYolu alt dizinli ve kok tabanli yollari guvenle uretir', () => {
  assert.equal(uygulamaTabanYoluAl(), '/');
  assert.equal(
    publicVarlikYolu('images/brand/kutla-logo.png'),
    '/images/brand/kutla-logo.png'
  );
  assert.equal(
    publicVarlikYolu('/images/brand/kutla-logo.png', '/dijital-hediye-platformu/'),
    '/dijital-hediye-platformu/images/brand/kutla-logo.png'
  );
  assert.equal(
    publicVarlikYolu('images/vintage/damask-bg.jpeg', '/dijital-hediye-platformu'),
    '/dijital-hediye-platformu/images/vintage/damask-bg.jpeg'
  );
});

test('Faz 26 (2/4): paylasimBaglantisiOlustur GitHub Pages alt diziniyle uyumlu hediye URL uretir', () => {
  assert.equal(
    paylasimBaglantisiOlustur(
      'ab34-cd56-ef78',
      'https://kardelenbilgin15-del.github.io',
      '/dijital-hediye-platformu/'
    ),
    'https://kardelenbilgin15-del.github.io/dijital-hediye-platformu/hediye/ab34-cd56-ef78'
  );
  assert.equal(
    paylasimBaglantisiOlustur(
      'ab34-cd56-ef78',
      'http://localhost:5173',
      '/'
    ),
    'http://localhost:5173/hediye/ab34-cd56-ef78'
  );
});

test('Faz 26 (3/4): Vite config, BrowserRouter basename ve 404.html SPA geri yukleme mekanizmasi mevcuttur', () => {
  const viteConfig = fs.readFileSync(path.join(PROJE_KOKU, 'vite.config.js'), 'utf8');
  const uygulama = fs.readFileSync(path.join(PROJE_KOKU, 'src/Uygulama.jsx'), 'utf8');
  const notFound = fs.readFileSync(path.join(PROJE_KOKU, 'public/404.html'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(PROJE_KOKU, 'index.html'), 'utf8');
  const yayinlama = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/sayfalar/YayinlamaSayfasi.jsx'),
    'utf8'
  );

  assert.ok(viteConfig.includes("'/dijital-hediye-platformu/'"));
  assert.ok(viteConfig.includes("command === 'build' || mode === 'production'"));
  assert.ok(uygulama.includes('<BrowserRouter basename={uygulamaTabanYoluAl()}>'));
  assert.equal(uygulama.includes('HashRouter'), false);
  assert.ok(notFound.includes('pathSegmentsToKeep = 1'));
  assert.ok(notFound.includes("'/?/'"));
  assert.ok(indexHtml.includes("window.history.replaceState"));
  assert.ok(indexHtml.includes("l.search.slice(0, 2) === '?/'"));
  assert.ok(yayinlama.includes('uygulamaTabanYoluAl()'));
});

test('Faz 26 (4/4): GitHub Pages 404 yonlendirme ve index.html geri yukleme betigi ic ice rota, query ve hash korur', () => {
  const notFound = fs.readFileSync(path.join(PROJE_KOKU, 'public/404.html'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(PROJE_KOKU, 'index.html'), 'utf8');

  const script404Match = notFound.match(/<script>([\s\S]*?)<\/script>/);
  const scriptIndexMatch = indexHtml.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(script404Match && scriptIndexMatch);

  // 404 yonlendirmesi simulasyonu: /dijital-hediye-platformu/hediye/abc?dil=en&x=1#kart
  let yonlendirilen = null;
  const sahteLoc404 = {
    protocol: 'https:',
    hostname: 'kardelenbilgin15-del.github.io',
    port: '',
    pathname: '/dijital-hediye-platformu/hediye/abc',
    search: '?dil=en&x=1',
    hash: '#kart',
    replace(u) {
      yonlendirilen = u;
    },
  };
  new Function('window', script404Match[1])({ location: sahteLoc404 });
  assert.equal(
    yonlendirilen,
    'https://kardelenbilgin15-del.github.io/dijital-hediye-platformu/?/hediye/abc&dil=en~and~x=1#kart'
  );

  // index.html geri yukleme simulasyonu
  const parsed = new URL(yonlendirilen);
  let geriYuklenen = null;
  new Function('window', scriptIndexMatch[1])({
    location: {
      pathname: parsed.pathname,
      search: parsed.search,
      hash: parsed.hash,
    },
    history: {
      replaceState(_s, _t, u) {
        geriYuklenen = u;
      },
    },
  });
  assert.equal(geriYuklenen, '/dijital-hediye-platformu/hediye/abc?dil=en&x=1#kart');
});
