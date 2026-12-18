import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  aliciVerisiNormalizeEt,
  erisimGirdileriniDogrula,
  erisimHataMetniOlustur,
  geciciAliciVerisiKaydet,
  geciciAliciVerisiOku,
  geciciAliciVerisiTemizle,
  hediyeYoluOlustur,
} from '../src/veri/aliciErisimYardimcilari.js';
import {
  MAKS_SIFRE_UZUNLUGU,
  YayinlamaServisHatasi,
  siteErisimDogrula,
} from '../src/veri/yayinlamaServisi.js';

test('Asama 6: erisimGirdileriniDogrula bos, gecersiz kod, uzun sifre ve gecerli girdiyi ayirir', () => {
  assert.deepEqual(erisimGirdileriniDogrula('', ''), {
    gecerliMi: false,
    hataKodu: 'bosAlan',
    siteKodu: '',
  });

  assert.deepEqual(erisimGirdileriniDogrula('ab34-cd56-ef78', '   '), {
    gecerliMi: false,
    hataKodu: 'bosAlan',
    siteKodu: 'ab34-cd56-ef78',
  });

  assert.deepEqual(erisimGirdileriniDogrula('ab34-cd56', 'gizli123'), {
    gecerliMi: false,
    hataKodu: 'gecersizKod',
    siteKodu: 'ab34-cd56',
  });

  assert.deepEqual(
    erisimGirdileriniDogrula('ab34cd56ef78', 'a'.repeat(MAKS_SIFRE_UZUNLUGU + 1)),
    {
      gecerliMi: false,
      hataKodu: 'GECERSIZ_ERISIM',
      siteKodu: 'ab34-cd56-ef78',
    }
  );

  assert.deepEqual(erisimGirdileriniDogrula('AB34cd56EF78', 'ozel-sifre'), {
    gecerliMi: true,
    hataKodu: null,
    siteKodu: 'ab34-cd56-ef78',
  });
});

test('Asama 6: erisimHataMetniOlustur TR ve EN dillerinde kalan deneme ve kilit suresini bicimler', () => {
  for (const dil of ['tr', 'en']) {
    const sozluk = metinler[dil].ozelSayfaGiris.hatalar;

    const yanlis = erisimHataMetniOlustur(
      new YayinlamaServisHatasi('GECERSIZ_ERISIM', { kalanDeneme: 3 }),
      sozluk
    );
    assert.ok(yanlis.includes(sozluk.GECERSIZ_ERISIM));
    assert.ok(yanlis.includes(`${sozluk.kalanDeneme} 3`));

    const kilitli = erisimHataMetniOlustur(
      new YayinlamaServisHatasi('COK_FAZLA_DENEME', { kalanSaniye: 125 }),
      sozluk
    );
    assert.ok(kilitli.includes(sozluk.COK_FAZLA_DENEME));
    assert.ok(kilitli.includes('3'));

    const bilinmeyen = erisimHataMetniOlustur(
      new YayinlamaServisHatasi('BILINMEYEN_KOD'),
      sozluk
    );
    assert.equal(bilinmeyen, sozluk.SUNUCU_HATASI);
  }
});

test('Asama 6: aliciVerisiNormalizeEt site-erisim yanitini guvenli KisiselWebSitesi yapisina donusturur', () => {
  const hamYanit = {
    site: {
      siteKodu: 'ab34cd56ef78',
      ozelGun: 'yildonumu',
      tasarimTemasi: 'editorial',
      kisiselBilgiler: {
        aliciAdi: 'Deniz',
        siteBasligi: 'Bizim Hikayemiz',
      },
      ekBolumler: [{ baslik: 'Not', icerik: 'Hatira' }],
      yayinlanmaTarihi: '2026-12-17T18:00:00Z',
    },
    fotograflar: [
      { id: 'f1', ad: 'a.jpg', boyut: 1024, onizlemeUrl: 'https://signed.test/a.jpg' },
      { id: 'f2', ad: 'bos.jpg', boyut: 100, onizlemeUrl: '   ' },
    ],
    videolar: [
      { id: 'v1', ad: 'v.mp4', boyut: 2048, onizlemeUrl: 'https://signed.test/v.mp4' },
      { id: 'v2', ad: 'gecersiz.mp4', boyut: 500, onizlemeUrl: '' },
    ],
  };

  const normalize = aliciVerisiNormalizeEt(hamYanit, 'ab34-cd56-ef78');
  assert.equal(normalize.siteKodu, 'ab34-cd56-ef78');
  assert.equal(normalize.ozelGun, 'yildonumu');
  assert.equal(normalize.tasarimTemasi, 'editorial');
  assert.equal(normalize.kisiselBilgiler.aliciAdi, 'Deniz');
  assert.equal(normalize.kisiselBilgiler.hazirlayanAdi, '');
  assert.equal(normalize.kisiselBilgiler.mesaj, '');
  assert.equal(normalize.ekBolumler[0].id, 'bolum-0');
  assert.equal(normalize.fotograflar.length, 1);
  assert.equal(normalize.videolar.length, 1);

  assert.equal(aliciVerisiNormalizeEt(hamYanit, 'ffff-ffff-ffff'), null);
  assert.equal(aliciVerisiNormalizeEt(null), null);
});

test('Asama 6: hediyeYoluOlustur bicimli alici yolu uretir ve TR/EN alici metinleri eksiksizdir', () => {
  assert.equal(hediyeYoluOlustur('AB34CD56EF78'), '/hediye/ab34-cd56-ef78');
  assert.equal(hediyeYoluOlustur(''), '');

  for (const dil of ['tr', 'en']) {
    const alici = metinler[dil].aliciErisim;
    for (const anahtar of [
      'sayfaBasligi',
      'sayfaBasligiAcik',
      'etiket',
      'baslik',
      'aciklama',
      'siteKoduEtiketi',
      'siteKoduYerTutucu',
      'sifreEtiketi',
      'sifreYerTutucu',
      'sifreyiGoster',
      'sifreyiGizle',
      'acButonu',
      'dogrulaniyor',
      'kilitleButonu',
      'gizlilikNotu',
      'anaSayfayaDon',
    ]) {
      assert.equal(typeof alici[anahtar], 'string', `${dil}.aliciErisim.${anahtar}`);
      assert.ok(alici[anahtar].length > 0);
    }

    assert.ok(metinler[dil].ozelSayfaGiris.hatalar.beklemeSuresi.includes('{dakika}'));
    assert.ok(metinler[dil].sonOnizleme.bosIcerikAliciAciklama.length > 0);
    assert.ok(metinler[dil].sonOnizleme.videoYuklenemedi.length > 0);
  }
});

test('Asama 6: bellek ici gecici alici aktarimi hem normalize edilmis hem ham servis yanitini destekler', () => {
  const hamServisYaniti = {
    site: {
      siteKodu: 'ab34-cd56-ef78',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'minimalist',
      kisiselBilgiler: { siteBasligi: 'Mutlu Yillar' },
      ekBolumler: [],
    },
    fotograflar: [
      { id: 'f1', ad: 'a.jpg', boyut: 100, onizlemeUrl: 'https://signed.test/a.jpg' },
    ],
    videolar: [],
  };

  // 1. AliciErisimFormu akisindaki gibi once normalize edilmis veri aktarimi (cift normalizasyon olmadan)
  const normalizeEdilmis = aliciVerisiNormalizeEt(hamServisYaniti, 'ab34-cd56-ef78');
  assert.equal(aliciVerisiNormalizeEt(normalizeEdilmis, 'ab34-cd56-ef78'), normalizeEdilmis);
  assert.equal(aliciVerisiNormalizeEt(normalizeEdilmis, 'ffff-ffff-ffff'), null);

  geciciAliciVerisiKaydet(normalizeEdilmis);
  assert.equal(geciciAliciVerisiOku('ffff-ffff-ffff'), null);
  assert.equal(geciciAliciVerisiOku('ab34-cd56-ef78'), normalizeEdilmis);

  geciciAliciVerisiTemizle();
  assert.equal(geciciAliciVerisiOku('ab34-cd56-ef78'), null);

  // 2. Ham site-erisim yaniti ile aktarim
  geciciAliciVerisiKaydet(hamServisYaniti);
  const okunanHam = geciciAliciVerisiOku('ab34-cd56-ef78');
  assert.equal(okunanHam?.siteKodu, 'ab34-cd56-ef78');
  assert.equal(okunanHam?.kisiselBilgiler.siteBasligi, 'Mutlu Yillar');
  assert.equal(okunanHam?.fotograflar.length, 1);

  geciciAliciVerisiTemizle();
});

test('Asama 6: alici bilesenleri kalici depolama veya history.state kullanmaz ve siteErisimDogrula env yoksa hata firlatir', async () => {
  const kontrolEdilecekDosyalar = [
    'src/bilesenler/erisim/AliciErisimFormu.jsx',
    'src/bilesenler/OzelSayfaGirisBolumu.jsx',
    'src/sayfalar/AliciSayfasi.jsx',
    'src/veri/aliciErisimYardimcilari.js',
  ];

  for (const goreliYol of kontrolEdilecekDosyalar) {
    const icerik = fs.readFileSync(path.resolve(process.cwd(), goreliYol), 'utf8');
    assert.equal(icerik.includes('localStorage'), false, `${goreliYol} localStorage icermemeli`);
    assert.equal(icerik.includes('sessionStorage'), false, `${goreliYol} sessionStorage icermemeli`);
    assert.equal(icerik.includes('document.cookie'), false, `${goreliYol} cookie icermemeli`);
    assert.equal(icerik.includes('history.state'), false, `${goreliYol} history.state icermemeli`);
    assert.equal(icerik.includes('konum.state'), false, `${goreliYol} router state okumamali`);
    assert.equal(icerik.includes('location.state'), false, `${goreliYol} router state okumamali`);
  }

  await assert.rejects(
    () => siteErisimDogrula({ siteKodu: 'ab34-cd56-ef78', sifre: 'gizli123' }),
    (hata) => hata instanceof YayinlamaServisHatasi && hata.kod === 'YAPILANDIRMA_EKSIK'
  );
});
