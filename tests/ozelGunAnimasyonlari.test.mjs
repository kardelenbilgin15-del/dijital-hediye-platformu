import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  aliciSablonunuCoz,
  aliciVerisiNormalizeEt,
} from '../src/veri/aliciErisimYardimcilari.js';
import {
  AKTIF_ANIMASYON_TEMALARI,
  ANIMASYON_KONUMLARI,
  GECERLI_ANIMASYON_GUNLERI,
  OZEL_GUN_ANIMASYON_KONSEPTLERI,
  TEMA_ANIMASYON_GORUNUMLERI,
  animasyonKombinasyonuGecerliMi,
  ortamAnimasyonunuCoz,
} from '../src/veri/ozelGunAnimasyonlari.js';
import { ozelGunlerVerisi } from '../src/veri/ozelGunlerVerisi.js';
import { aktifTasarimTemalari } from '../src/veri/tasarimTemalariVerisi.js';

const PROJE_KOKU = process.cwd();

test('10 kanonik ozel gunun tamami benzersiz animasyon konseptlerine sahiptir', () => {
  const beklenenGunler = ozelGunlerVerisi.map((g) => g.anahtar);
  assert.deepEqual(GECERLI_ANIMASYON_GUNLERI, beklenenGunler);
  assert.equal(GECERLI_ANIMASYON_GUNLERI.length, 10);

  const konseptKimlikleri = new Set();
  const hareketImzalari = new Set();

  for (const gun of GECERLI_ANIMASYON_GUNLERI) {
    const konsept = OZEL_GUN_ANIMASYON_KONSEPTLERI[gun];
    assert.ok(konsept, `${gun} konsepti eksik`);
    assert.equal(konsept.anahtar, gun);
    assert.ok(konsept.konseptId);
    assert.ok(konsept.hareketTurleri.length >= 3);
    assert.ok(
      !konseptKimlikleri.has(konsept.konseptId),
      `${gun} konseptId cakismasi: ${konsept.konseptId}`
    );
    konseptKimlikleri.add(konsept.konseptId);

    const imza = konsept.hareketTurleri.join(',');
    assert.ok(
      !hareketImzalari.has(imza),
      `${gun} hareket imzasi baska bir gunle ayni olmamali: ${imza}`
    );
    hareketImzalari.add(imza);
  }
});

test('4 aktif temanin tamami benzersiz gorsel animasyon dillerine sahiptir', () => {
  const beklenenTemalar = aktifTasarimTemalari.map((t) => t.anahtar);
  assert.deepEqual(AKTIF_ANIMASYON_TEMALARI, beklenenTemalar);
  assert.equal(AKTIF_ANIMASYON_TEMALARI.length, 4);

  const bicimAileleri = new Set();
  for (const tema of AKTIF_ANIMASYON_TEMALARI) {
    const gorunum = TEMA_ANIMASYON_GORUNUMLERI[tema];
    assert.ok(gorunum, `${tema} gorsel yapisi eksik`);
    assert.equal(gorunum.anahtar, tema);
    assert.ok(Array.isArray(gorunum.renkPaleti) && gorunum.renkPaleti.length >= 3);
    assert.ok(gorunum.cizgiKalinligi > 0);
    assert.ok(gorunum.sureCarpani > 0);
    assert.ok(gorunum.yogunlukOrani > 0 && gorunum.yogunlukOrani <= 1);
    assert.ok(!bicimAileleri.has(gorunum.bicimAilesi));
    bicimAileleri.add(gorunum.bicimAilesi);
  }

  // Minimalist en sade ve en yavas, Enerjik daha canli ve hizli olmalidir
  assert.ok(
    TEMA_ANIMASYON_GORUNUMLERI.minimalist.yogunlukOrani <
      TEMA_ANIMASYON_GORUNUMLERI.eglenceli.yogunlukOrani
  );
  assert.ok(
    TEMA_ANIMASYON_GORUNUMLERI.minimalist.sureCarpani >
      TEMA_ANIMASYON_GORUNUMLERI.eglenceli.sureCarpani
  );
});

test('40 gecerli ozel gun x tema kombinasyonunun tamami cozulur ve ortak hareket davranisini temaya uyarlar', () => {
  let kombinasyonSayisi = 0;

  for (const gun of GECERLI_ANIMASYON_GUNLERI) {
    const temalarArasiHareketler = new Set();
    const temalarArasiBicimler = new Set();

    for (const tema of AKTIF_ANIMASYON_TEMALARI) {
      kombinasyonSayisi += 1;
      assert.equal(animasyonKombinasyonuGecerliMi(gun, tema), true);

      for (const konum of ANIMASYON_KONUMLARI) {
        const yapi = ortamAnimasyonunuCoz(gun, tema, { bolumKonumu: konum });
        assert.ok(yapi, `${gun}/${tema}/${konum} cozulmeli`);
        assert.equal(yapi.aktif, true);
        assert.equal(yapi.ozelGun, gun);
        assert.equal(yapi.tasarimTemasi, tema);
        assert.equal(yapi.bolumKonumu, konum);
        assert.ok(yapi.elementler.length >= 2);
        assert.ok(yapi.elementler.length <= 7);

        for (const oge of yapi.elementler) {
          assert.ok(oge.xYuzde >= 0 && oge.xYuzde <= 100);
          assert.ok(oge.yYuzde >= 0 && oge.yYuzde <= 100);
          assert.ok(oge.sureSaniye > 0);
          assert.ok(oge.renk);
          assert.ok(oge.animasyonSinifi.startsWith('hareket-'));
        }
      }

      const galeriYapi = ortamAnimasyonunuCoz(gun, tema, {
        bolumKonumu: 'galeri',
      });
      temalarArasiHareketler.add(
        `${galeriYapi.konseptId}:${galeriYapi.hareketTurleri.join(',')}`
      );
      temalarArasiBicimler.add(galeriYapi.bicimAilesi);
    }

    // Ayni ozel gun icin hareket kimligi 4 temada da korunur; yalniz gorsel dil degisir
    assert.equal(
      temalarArasiHareketler.size,
      1,
      `${gun} ayni hareket kimligini tum temalarda korumalidir`
    );
    assert.equal(
      temalarArasiBicimler.size,
      4,
      `${gun} 4 temada da farkli gorsel bicim aileleri kullanmalidir`
    );
  }

  assert.equal(kombinasyonSayisi, 40);
});

test('Gecersiz, eksik veya arsivlenmis tema/gun kombinasyonlari animasyonu guvenli sekilde devre disi birakir', () => {
  const gecersizGirdiler = [
    [null, 'minimalist'],
    [undefined, 'vintage'],
    ['', 'romantik'],
    ['bilinmeyenGun', 'eglenceli'],
    ['dogumGunu', null],
    ['dogumGunu', undefined],
    ['dogumGunu', ''],
    ['dogumGunu', 'bilinmeyenTema'],
    ['dogumGunu', 'glamour'],
    ['yildonumu', 'editorial'],
  ];

  for (const [gun, tema] of gecersizGirdiler) {
    assert.equal(animasyonKombinasyonuGecerliMi(gun, tema), false);
    assert.equal(ortamAnimasyonunuCoz(gun, tema), null);
  }
});

test('Azaltilmis hareket secenegi ve CSS kurallari erisilebilirlik ile performans guvenligini saglar', () => {
  const yapi = ortamAnimasyonunuCoz('dogumGunu', 'eglenceli', {
    azaltilmisHareket: true,
    yogunluk: 'dusuk',
  });
  assert.equal(yapi.hareketEngelliMi, true);
  assert.ok(yapi.elementler.length <= 4);

  const css = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/OrtamAnimasyonMotoru.css'),
    'utf8'
  );
  const jsx = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/OrtamAnimasyonMotoru.jsx'),
    'utf8'
  );

  assert.ok(css.includes('prefers-reduced-motion: reduce'));
  assert.ok(css.includes("data-hareket-azaltildi='true'"));
  assert.ok(css.includes("data-sayfa-gorunur='false'"));
  assert.ok(css.includes('pointer-events: none'));
  assert.ok(css.includes('@media (max-width: 767px)'));
  assert.ok(jsx.includes('IntersectionObserver'));
  assert.ok(jsx.includes('visibilitychange'));
  assert.ok(jsx.includes('prefers-reduced-motion: reduce'));
});

test('Eski yayinlanmis veriler animasyon alani tasimadan guvenle normalize edilir', () => {
  const eskiSiteYaniti = {
    site: {
      siteKodu: 'ESKI-1234',
      ozelGun: 'yildonumu',
      tasarimTemasi: 'vintage',
      sablonId: null,
      sablonSurumu: null,
      slotMetinleri: null,
      kisiselBilgiler: {
        aliciAdi: 'Deniz',
        hazirlayanAdi: 'Ege',
        siteBasligi: 'Anılarımız',
        mesaj: 'Nice yıllara',
        ozelTarih: '2024-06-15',
        kisaAciklama: 'Bizim hikayemiz',
      },
      ekBolumler: [],
    },
    fotograflar: [],
    videolar: [],
  };

  const normalize = aliciVerisiNormalizeEt(eskiSiteYaniti, 'ESKI-1234');
  assert.equal(normalize.ozelGun, 'yildonumu');
  assert.equal(normalize.tasarimTemasi, 'vintage');
  const cozum = aliciSablonunuCoz(normalize);
  assert.equal(cozum.sablon, null);
  assert.ok(ortamAnimasyonunuCoz(normalize.ozelGun, normalize.tasarimTemasi));
});

test('Dort aktif tema olusturucusu da paylasilan OrtamAnimasyonKatmani bilesenini kullanir', () => {
  const bilesenDosyalari = [
    'src/bilesenler/onizleme/MinimalistEditorialSite.jsx',
    'src/bilesenler/onizleme/VintageEditorialSite.jsx',
    'src/bilesenler/onizleme/RomanticEditorialSite.jsx',
    'src/bilesenler/onizleme/EnerjikEditorialSite.jsx',
  ];

  for (const goreliYol of bilesenDosyalari) {
    const icerik = fs.readFileSync(path.join(PROJE_KOKU, goreliYol), 'utf8');
    assert.ok(
      icerik.includes("from './OrtamAnimasyonMotoru'"),
      `${goreliYol} OrtamAnimasyonMotoru icermeli`
    );
    assert.ok(
      icerik.includes('<OrtamAnimasyonKatmani'),
      `${goreliYol} OrtamAnimasyonKatmani kullanmali`
    );
  }
});

test('Gecici QA kum havuzu hicbir kullanici taslak deposuna veya Supabase servisine erismez', () => {
  const qaKaynak = fs.readFileSync(
    path.join(
      PROJE_KOKU,
      'src/bilesenler/onizleme/GeciciAnimasyonQaKumHavuzu.jsx'
    ),
    'utf8'
  );
  const uygulamaKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/Uygulama.jsx'),
    'utf8'
  );

  const yorumsuzKaynak = qaKaynak
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  for (const yasakli of [
    'OlusturmaBaglami',
    'medyaDeposu',
    'yayinlamaServisi',
    'yayinlamaYardimcilari',
    'localStorage',
    'indexedDB',
    'IDBFactory',
    'dijital_hediye_olusturma_durumu_v1',
    'dijital_hediye_medya_db_v1',
  ]) {
    assert.ok(
      !yorumsuzKaynak.includes(yasakli),
      `QA kum havuzu yasakli referans icermemeli: ${yasakli}`
    );
  }

  assert.ok(uygulamaKaynak.includes('import.meta.env.DEV'));
  assert.ok(uygulamaKaynak.includes('<GeciciAnimasyonQaKumHavuzu />'));
});

test('Derinlik katmanlari, bolum kontrast uyumu ve guclendirilmis hareket bilesenleri tanimlidir', () => {
  const derinlikSeti = new Set();
  for (const konum of ANIMASYON_KONUMLARI) {
    const yapi = ortamAnimasyonunuCoz('annelerGunu', 'vintage', {
      bolumKonumu: konum,
    });
    for (const oge of yapi.elementler) {
      derinlikSeti.add(oge.derinlik);
    }
  }
  assert.ok(derinlikSeti.has('arka'));
  assert.ok(derinlikSeti.has('orta'));
  assert.ok(derinlikSeti.has('odak'));

  // Vintage acilis pudra panelinde koyu bronz/bordo kontrast paleti kullanilir
  const vinAcilis = ortamAnimasyonunuCoz('babalarGunu', 'vintage', {
    bolumKonumu: 'acilis',
  });
  assert.ok(
    vinAcilis.elementler.some((e) => e.renk === '#4B0910' || e.renk === '#6E4A16')
  );

  // Enerjik Bolum 4 (#FF6B00 turuncu zemin) turuncu parcacik uretmez
  const enerjikTuruncuBolum = ortamAnimasyonunuCoz('yeniIsBasari', 'eglenceli', {
    bolumKonumu: 'baslikCevresi',
  });
  assert.ok(enerjikTuruncuBolum.elementler.every((e) => e.renk !== '#FF6B00'));

  const motorJsx = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/OrtamAnimasyonMotoru.jsx'),
    'utf8'
  );
  assert.ok(motorJsx.includes('ortam-anim-kelebek-kanat-sol'));
  assert.ok(motorJsx.includes('ortam-anim-cicek-dis'));
  assert.ok(motorJsx.includes('ortam-anim-cicek-ic'));
});

test('Faz 32.2 sanat yonetmenligi ilkel clipart ve gereksiz bulanikligi kaldirir', () => {
  const motorJsx = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/OrtamAnimasyonMotoru.jsx'),
    'utf8'
  );
  const motorCss = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/OrtamAnimasyonMotoru.css'),
    'utf8'
  );

  assert.equal(/<(rect|ellipse|polygon)\b/i.test(motorJsx), false);
  assert.equal(motorJsx.includes('<radialGradient'), false);
  assert.equal(motorCss.includes('ortamConfetiDus var(--anim-sure, 6.8s) linear'), false);
  assert.ok(motorCss.includes('--anim-yon'));

  const babaMinimal = ortamAnimasyonunuCoz('babalarGunu', 'minimalist', {
    bolumKonumu: 'baslikCevresi',
  });
  const ilkOge = babaMinimal.elementler[0];
  assert.ok(typeof ilkOge.varyant === 'number');
  assert.ok(ilkOge.yonCarpan === 1 || ilkOge.yonCarpan === -1);
});

test('Faz 32.2.1 medya koruma kancasi ve Romantik kapanis kontrast paleti tanimlidir', () => {
  const motorJsx = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/OrtamAnimasyonMotoru.jsx'),
    'utf8'
  );
  assert.ok(motorJsx.includes('useMedyaCakismaKorumasi'));
  assert.ok(motorJsx.includes('MEDYA_KORUMA_SECICI'));
  assert.ok(motorJsx.includes('ResizeObserver'));
  assert.ok(motorJsx.includes('MutationObserver'));
  assert.ok(motorJsx.includes('yerlesimEsitMi'));

  const romKapanis = ortamAnimasyonunuCoz('annelerGunu', 'romantik', {
    bolumKonumu: 'kapanis',
  });
  const sampanyaGul = new Set(['#F5DCE0', '#EED3B3', '#E6B2BC', '#F0C8CE']);
  assert.ok(romKapanis.elementler.every((e) => sampanyaGul.has(e.renk)));
  assert.ok(
    romKapanis.elementler.every((e) =>
      ['#8E3A50', '#9E5668', '#7D3246', '#9C6A4A'].includes(e.ikincilRenk)
    )
  );

  // Galeri bolumu normal bordo/gul paletini korur
  const romGaleri = ortamAnimasyonunuCoz('annelerGunu', 'romantik', {
    bolumKonumu: 'galeri',
  });
  assert.ok(romGaleri.elementler.some((e) => e.renk === '#78263B'));
});
