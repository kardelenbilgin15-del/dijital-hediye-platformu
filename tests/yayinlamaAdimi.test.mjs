import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  DESTEKLENEN_GORSEL_MIMELERI,
  DESTEKLENEN_VIDEO_MIMELERI,
  MAKS_FOTOGRAF_BOYUTU,
  MAKS_FOTOGRAF_SAYISI,
  MAKS_TOPLAM_MEDYA_BOYUTU,
  MAKS_VIDEO_BOYUTU,
  MAKS_VIDEO_SAYISI,
  medyaDosyalariniDogrula,
  mimeTuruNormalizeEt,
} from '../src/veri/icerikLimitleri.js';
import {
  paylasimBaglantisiOlustur,
  taslakDeposuBosMu,
  taslakYerelDepoyuSenkronizeEt,
  yayinBasariVerisiOlustur,
  yayinlamaIlerlemeMetniGetir,
  yayinSonrasiDepoTemizle,
} from '../src/veri/yayinlamaYardimcilari.js';

test('Adim 5 paylasim baglantisi yalnizca sunucudan donen kod ile uretilir', () => {
  assert.equal(paylasimBaglantisiOlustur(''), '');
  assert.equal(paylasimBaglantisiOlustur(null), '');
  assert.equal(
    paylasimBaglantisiOlustur('ab34-cd56-ef78', 'https://hediye.example/'),
    'https://hediye.example/hediye/ab34-cd56-ef78'
  );
  assert.equal(
    paylasimBaglantisiOlustur('ab34-cd56-ef78'),
    '/hediye/ab34-cd56-ef78'
  );
});

test('Adim 5 ilerleme metinleri ve hata sozlugu TR ve EN dillerinde tutarlidir', () => {
  const hataKodlari = [
    'BACKEND_HAZIR_DEGIL',
    'YAPILANDIRMA_EKSIK',
    'TOPLAM_BOYUT_ASIMI',
    'DOSYA_SAYISI_ASIMI',
    'DOSYA_BOYUTU_ASIMI',
    'GECERSIZ_DOSYA_BOYUTU',
    'DESTEKLENMEYEN_DOSYA',
    'GECERSIZ_SIFRE_UZUNLUGU',
    'GECERSIZ_SECIMLER',
    'EKSIK_MEDYA_DOSYASI',
    'MEDYA_OKUMA_HATASI',
    'MEDYA_YUKLEME_HATASI',
    'MEDYA_KAYIT_HATASI',
    'YUKLEME_URL_HATASI',
    'DEPOLAMA_DOGRULAMA_HATASI',
    'MEDYA_METADATA_DOGRULANAMADI',
    'MEDYA_TUTARSIZLIGI',
    'COK_FAZLA_DENEME',
    'HIZ_SINIRI_DOGRULAMA_HATASI',
    'YAYINLAMA_HATASI',
  ];

  for (const dil of ['tr', 'en']) {
    const blok = metinler[dil].yayinlamaAdimi;

    for (const kod of hataKodlari) {
      assert.equal(typeof blok.hatalar[kod], 'string', `${dil}.hatalar.${kod}`);
      assert.ok(blok.hatalar[kod].length > 0);
    }

    assert.equal(
      yayinlamaIlerlemeMetniGetir('baslatiliyor', null, blok.ilerleme),
      blok.ilerleme.baslatiliyor
    );
    assert.equal(
      yayinlamaIlerlemeMetniGetir(
        'medya_yukleniyor',
        { mevcut: 2, toplam: 5 },
        blok.ilerleme
      ),
      `${blok.ilerleme.medya_yukleniyor} (2 / 5)`
    );
    assert.equal(
      yayinlamaIlerlemeMetniGetir('tamamlaniyor', null, blok.ilerleme),
      blok.ilerleme.tamamlaniyor
    );
  }
});

test('Adim 5 TR ve EN cevirileri basari ve kontrol anahtarlarini eksiksiz icerir', () => {
  const anahtarlar = [
    'sayfaBasligi',
    'etiket',
    'baslik',
    'aciklama',
    'ozetBaslik',
    'ozetGun',
    'ozetTema',
    'ozetBaslikEtiket',
    'ozetAliciEtiket',
    'ozetMedyaEtiket',
    'ozetSifreEtiket',
    'sifreAktifMetni',
    'belirtilmedi',
    'yayinlaButonu',
    'oncekiAdim',
    'onizlemeyeBak',
  ];
  const basariAnahtarlari = [
    'etiket',
    'baslik',
    'aciklama',
    'siteKoduEtiketi',
    'baglantiEtiketi',
    'koduKopyala',
    'baglantiyiKopyala',
    'kopyalandi',
    'paylasButonu',
    'paylasMetni',
    'yeniHediyeButonu',
    'kopyalamaBasarisiz',
  ];

  for (const dil of ['tr', 'en']) {
    const blok = metinler[dil].yayinlamaAdimi;
    for (const k of anahtarlar) {
      assert.equal(typeof blok[k], 'string', `${dil}.${k} eksik`);
      assert.ok(blok[k].length > 0, `${dil}.${k} bos`);
    }
    for (const k of basariAnahtarlari) {
      assert.equal(typeof blok.basari[k], 'string', `${dil}.basari.${k} eksik`);
      assert.ok(blok.basari[k].length > 0, `${dil}.basari.${k} bos`);
    }
  }
});

test('MIME normalizasyonu ;codecs=... parametrelerini temizler ve mevcut limit/turleri korur', () => {
  assert.equal(mimeTuruNormalizeEt('video/webm;codecs=vp8'), 'video/webm');
  assert.equal(
    mimeTuruNormalizeEt('  VIDEO/MP4; codecs="avc1.42E01E, mp4a.40.2" '),
    'video/mp4'
  );
  assert.equal(mimeTuruNormalizeEt('image/jpeg; charset=utf-8'), 'image/jpeg');
  assert.equal(mimeTuruNormalizeEt(';codecs=vp8'), '');

  assert.deepEqual(DESTEKLENEN_GORSEL_MIMELERI, [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
  ]);
  assert.deepEqual(DESTEKLENEN_VIDEO_MIMELERI, [
    'video/mp4',
    'video/webm',
    'video/quicktime',
  ]);
  assert.equal(MAKS_FOTOGRAF_BOYUTU, 10 * 1024 * 1024);
  assert.equal(MAKS_VIDEO_BOYUTU, 50 * 1024 * 1024);
  assert.equal(MAKS_FOTOGRAF_SAYISI, 20);
  assert.equal(MAKS_VIDEO_SAYISI, 3);
  assert.equal(MAKS_TOPLAM_MEDYA_BOYUTU, 120 * 1024 * 1024);

  const webmCodecSonuc = medyaDosyalariniDogrula({
    secilenDosyalar: [
      { name: 'kayit.webm', type: 'video/webm;codecs=vp8,opus', size: 2048 },
      { name: 'bozuk.webm', type: ';codecs=vp8', size: 2048 },
      { name: 'uzanti.mov', type: '', size: 4096 },
    ],
    tur: 'video',
    mevcutAdet: 0,
    mevcutToplamBoyut: 0,
  });

  assert.equal(webmCodecSonuc.gecerliler.length, 2);
  assert.deepEqual(
    webmCodecSonuc.gecerliler.map((d) => d.name),
    ['kayit.webm', 'uzanti.mov']
  );
  assert.deepEqual(webmCodecSonuc.hataKodlari, ['DESTEKLENMEYEN_DOSYA']);
});

test('Yayinlama basarisinda localStorage ve IndexedDB taslaklari temizlenir, basari ekrani korunur', async () => {
  const basariVerisi = yayinBasariVerisiOlustur(
    { siteKodu: 'ab34-cd56-ef78', durum: 'yayinda' },
    { siteBasligi: '  Bizim Hikayemiz  ', gunAdi: 'Yildonumu' }
  );
  assert.deepEqual(basariVerisi, {
    siteKodu: 'ab34-cd56-ef78',
    durum: 'yayinda',
    paylasimBasligi: 'Bizim Hikayemiz',
  });

  assert.equal(
    yayinBasariVerisiOlustur(
      { siteKodu: 'ab34-cd56-ef78' },
      { siteBasligi: '   ', gunAdi: 'Dogum Gunu' }
    ).paylasimBasligi,
    'Dogum Gunu'
  );
  assert.equal(yayinBasariVerisiOlustur(null), null);

  const depoHaritasi = new Map();
  const sahteDepo = {
    setItem: (k, v) => depoHaritasi.set(k, v),
    removeItem: (k) => depoHaritasi.delete(k),
  };

  // Dolu taslak yazilir
  const doluTaslak = {
    ozelGun: 'dogumGunu',
    tasarimTemasi: 'minimalist',
    kisiselBilgiler: { aliciAdi: 'Ada', hazirlayanAdi: '', siteBasligi: '', mesaj: '', ozelTarih: '', kisaAciklama: '' },
    ekBolumler: [],
  };
  assert.equal(taslakDeposuBosMu(doluTaslak), false);
  taslakYerelDepoyuSenkronizeEt(sahteDepo, 'taslak_v1', doluTaslak);
  assert.equal(depoHaritasi.has('taslak_v1'), true);

  // Yayinlama sonrasi hem localStorage hem IndexedDB temizlenir
  let medyaTemizlendiMi = false;
  await yayinSonrasiDepoTemizle({
    yerelDepo: sahteDepo,
    depolamaAnahtari: 'taslak_v1',
    medyaTemizle: async () => {
      medyaTemizlendiMi = true;
    },
  });
  assert.equal(depoHaritasi.has('taslak_v1'), false);
  assert.equal(medyaTemizlendiMi, true);

  // Bos taslak senkronizasyonunda localStorage'a bos JSON yazilmaz
  const bosTaslak = {
    ozelGun: null,
    tasarimTemasi: null,
    kisiselBilgiler: { aliciAdi: '', hazirlayanAdi: '', siteBasligi: '', mesaj: '', ozelTarih: '', kisaAciklama: '' },
    ekBolumler: [],
  };
  assert.equal(taslakDeposuBosMu(bosTaslak), true);
  depoHaritasi.set('taslak_v1', 'eski');
  taslakYerelDepoyuSenkronizeEt(sahteDepo, 'taslak_v1', bosTaslak);
  assert.equal(depoHaritasi.has('taslak_v1'), false);

  // Depolama hatalari basari akisini bozmaz
  await assert.doesNotReject(() =>
    yayinSonrasiDepoTemizle({
      yerelDepo: {
        removeItem() {
          throw new Error('storage disabled');
        },
      },
      depolamaAnahtari: 'taslak_v1',
      medyaTemizle: async () => {
        throw new Error('idb blocked');
      },
    })
  );

  // Bilesenlerin temizleme akisini kullandigini dogrula
  const yayinlamaKaynak = fs.readFileSync(
    path.resolve(process.cwd(), 'src/sayfalar/YayinlamaSayfasi.jsx'),
    'utf8'
  );
  const baglamKaynak = fs.readFileSync(
    path.resolve(process.cwd(), 'src/baglam/OlusturmaBaglami.jsx'),
    'utf8'
  );
  assert.ok(yayinlamaKaynak.includes('yayinlamayiTamamla('));
  assert.ok(baglamKaynak.includes('yayinSonrasiDepoTemizle('));
  assert.ok(baglamKaynak.includes('taslakYerelDepoyuSenkronizeEt('));

  // Favicon varligi ve index.html baglantisi
  assert.equal(
    fs.existsSync(path.resolve(process.cwd(), 'public/favicon.svg')),
    true
  );
  assert.equal(
    fs.existsSync(path.resolve(process.cwd(), 'public/favicon-32x32.png')),
    true
  );
  const indexHtml = fs.readFileSync(
    path.resolve(process.cwd(), 'index.html'),
    'utf8'
  );
  assert.ok(indexHtml.includes('favicon-32x32.png'));
  assert.ok(indexHtml.includes('favicon-16x16.png'));
});

test('TR ve EN yasalSayfalar ile altBilgi.asamaliNot guncel ve eksiksizdir', () => {
  for (const dil of ['tr', 'en']) {
    const blok = metinler[dil];
    assert.equal(typeof blok.altBilgi.asamaliNot, 'string');
    assert.ok(blok.altBilgi.asamaliNot.length > 0);
    assert.equal(/ön izleme|preview edition/i.test(blok.altBilgi.asamaliNot), false);

    const yasal = blok.yasalSayfalar;
    assert.equal(typeof yasal.anaSayfayaDon, 'string');
    assert.equal(typeof yasal.sonGuncelleme, 'string');
    assert.equal(/Aşama 1|Phase 1/i.test(yasal.sonGuncelleme), false);

    for (const tur of ['gizlilik', 'kosullar']) {
      const bolum = yasal[tur];
      assert.equal(typeof bolum.baslik, 'string');
      assert.ok(bolum.baslik.length > 0);
      assert.equal(typeof bolum.giris, 'string');
      assert.ok(bolum.giris.length > 0);
      assert.ok(Array.isArray(bolum.maddeler) && bolum.maddeler.length >= 4);

      for (const madde of bolum.maddeler) {
        assert.equal(typeof madde.baslik, 'string');
        assert.ok(madde.baslik.length > 0);
        assert.equal(typeof madde.icerik, 'string');
        assert.ok(madde.icerik.length > 0);
        assert.equal(
          /veritabanı.*bulunmamaktadır|no database/i.test(madde.icerik),
          false,
          `${dil}.yasalSayfalar.${tur}: eski Aşama 1 ifadesi kalmamali`
        );
      }
    }
  }
});
