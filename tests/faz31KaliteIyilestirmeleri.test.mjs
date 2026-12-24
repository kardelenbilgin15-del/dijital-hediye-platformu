import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import { ozelGunlerVerisi } from '../src/veri/ozelGunlerVerisi.js';
import { sablonGetir } from '../src/veri/sablonTanimlari.js';
import {
  aktifTasarimTemalari,
  tasarimTemalariVerisi,
} from '../src/veri/tasarimTemalariVerisi.js';
import { sunucuSablonDogrula } from '../supabase/functions/_shared/sablonDogrulama.ts';

const PROJE_KOKU = process.cwd();

const KANONIK_OZEL_GUNLER = [
  'dogumGunu',
  'yildonumu',
  'sevgililerGunu',
  'annelerGunu',
  'babalarGunu',
  'arkadaslik',
  'mezuniyet',
  'yeniIsBasari',
  'tesekkur',
  'sanaOzel',
];

test('Faz 31 (1/7): Enerjik Editorial CSS medya kapsayici secicileri ve video sinif aktarimi duzeltilmistir', () => {
  const cssKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/EnerjikEditorialSite.css'),
    'utf8'
  );
  const slotAlanKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/onizleme/SablonSlotAlanlari.jsx'),
    'utf8'
  );

  assert.equal(cssKaynak.includes('sablon-medya-kapsayici'), false);
  assert.ok(cssKaynak.includes('.enerjik-ed-hero-medya-cerceve.sablon-medya-kapsam'));
  assert.ok(cssKaynak.includes('.enerjik-ed-video-cerceve.sablon-medya-kapsam'));
  assert.ok(cssKaynak.includes('.enerjik-ed-video-cerceve .kws-video-kapsam'));
  assert.ok(cssKaynak.includes('.enerjik-ed-video-cerceve .kws-video-oynatici'));
  assert.ok(slotAlanKaynak.includes('className={gorselSinifi}'));
});

test('Faz 31 (2/7): Adim 3 icerik aciklamasi TR ve EN dillerinde zorunlu slotlari dogru anlatir', () => {
  assert.equal(/isteğe bağlı/i.test(metinler.tr.icerikAkisi.aciklama), false);
  assert.equal(/optional/i.test(metinler.en.icerikAkisi.aciklama), false);
  assert.ok(metinler.tr.icerikAkisi.aciklama.includes('zorunlu') || metinler.tr.icerikAkisi.aciklama.includes('gerektirdiği'));
  assert.ok(/required/i.test(metinler.en.icerikAkisi.aciklama));
});

test('Faz 31 (3/7): Enerjik tema metadata, isimlendirme ve palet bilgileri guncellenmistir', () => {
  assert.equal(metinler.tr.tasarimTemalari.ogeler.eglenceli.ad, 'Enerjik Editorial');
  assert.equal(metinler.en.tasarimTemalari.ogeler.eglenceli.ad, 'Energetic Editorial');

  const enerjikVeri = aktifTasarimTemalari.find((t) => t.anahtar === 'eglenceli');
  assert.ok(enerjikVeri);
  assert.deepEqual(enerjikVeri.palet, ['#D7B4E8', '#FFC7DA', '#FF6B00']);

  // Arsivlenen temalar bozulmamali
  assert.equal(tasarimTemalariVerisi.length, 6);
  assert.ok(tasarimTemalariVerisi.some((t) => t.anahtar === 'glamour'));
  assert.ok(tasarimTemalariVerisi.some((t) => t.anahtar === 'editorial'));
});

test('Faz 31 (4/7): Tema minyatur onizlemeleri genel tarayici kromunu kaldirir ve gercek varliklari korur', () => {
  const maketKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/olusturma/TemaOnizlemeMaketi.jsx'),
    'utf8'
  );
  const vitrinKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/TasarimTemalariBolumu.jsx'),
    'utf8'
  );
  const minyaturKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/bilesenler/TemaVitrinMinyatur.jsx'),
    'utf8'
  );

  assert.equal(maketKaynak.includes('maket-noktalar'), false);
  assert.ok(maketKaynak.includes('TemaVitrinMinyatur'));
  assert.ok(vitrinKaynak.includes('TemaVitrinMinyatur'));
  assert.ok(vitrinKaynak.includes('aktifTasarimTemalari.map('));

  for (const tema of ['minimalist', 'vintage', 'romantik', 'eglenceli']) {
    assert.ok(minyaturKaynak.includes(`'${tema}'`));
  }

  for (const [altDizin, dosyaAdi] of [
    ['public/images/vintage', 'damask-bg.jpeg'],
    ['public/images/vintage', 'cerceve1.png'],
    ['public/images/vintage', 'cerceve2.png'],
    ['public/images/romantik', 'arkaplan 65 saydamlıkla kullandım.jpeg'],
    ['public/images/romantik', 'giriş yazısı yazılacak mektup.png'],
    ['public/images/romantik', 'cercevesoldakullanılacak.png'],
  ]) {
    const dosyalar = fs
      .readdirSync(path.join(PROJE_KOKU, altDizin))
      .map((ad) => ad.normalize('NFC'));
    assert.ok(
      dosyalar.includes(dosyaAdi.normalize('NFC')),
      `Minyatur varligi bulunamadi: ${altDizin}/${dosyaAdi}`
    );
  }
});

test('Faz 31 (5/7): Ana sayfa ozel gun vitrini TR ve EN olarak tum 10 ozel gunu icerir', () => {
  assert.equal(ozelGunlerVerisi.length, 10);
  assert.deepEqual(
    ozelGunlerVerisi.map((g) => g.anahtar),
    KANONIK_OZEL_GUNLER
  );

  for (const dil of ['tr', 'en']) {
    for (const gun of KANONIK_OZEL_GUNLER) {
      const oge = metinler[dil].ozelGunler.ogeler[gun];
      assert.ok(oge?.ad, `${dil}.ozelGunler.ogeler.${gun}.ad eksik`);
      assert.ok(oge?.kisaNot, `${dil}.ozelGunler.ogeler.${gun}.kisaNot eksik`);
      assert.ok(oge?.ornekMektup, `${dil}.ozelGunler.ogeler.${gun}.ornekMektup eksik`);
    }
  }
});

test('Faz 31 (6/7): Eski gelistirme asamasi ve .env.local ifadeleri kullanici metinlerinden temizlenmistir', () => {
  for (const dil of ['tr', 'en']) {
    const guvenlikNotu = metinler[dil].guvenlikAdimi.hazirBildirimi;
    assert.equal(/sonraki aşamada|next phase/i.test(guvenlikNotu), false);

    for (const sozluk of [
      metinler[dil].ozelSayfaGiris.hatalar,
      metinler[dil].yayinlamaAdimi.hatalar,
    ]) {
      for (const mesaj of Object.values(sozluk)) {
        assert.equal(/\.env\.local|Edge Function|SQL/i.test(mesaj), false, `Eski ifade: ${mesaj}`);
      }
    }
  }
});

test('Faz 31 (7/7): Olu ve kullanilmayan kodlar temizlenmis ve 4x10 sablon tutarliligi korunmustur', () => {
  const yayinKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/sayfalar/YayinlamaSayfasi.jsx'),
    'utf8'
  );
  const onizlemeKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/sayfalar/SonOnizlemeSayfasi.jsx'),
    'utf8'
  );
  const aliciKaynak = fs.readFileSync(
    path.join(PROJE_KOKU, 'src/sayfalar/AliciSayfasi.jsx'),
    'utf8'
  );

  const ozetSayacCagrilari = yayinKaynak.match(/ozetMedyaSayilariniHesapla\(/g) || [];
  assert.equal(ozetSayacCagrilari.length, 1);
  assert.equal(/yayinBasariVerisiOlustur[\s\S]{0,160}recipient_name/.test(yayinKaynak), false);
  assert.equal(onizlemeKaynak.includes('slotMetinleri?.recipient_name'), false);
  assert.equal(aliciKaynak.includes('slotMetinleri?.recipient_name'), false);

  for (const gun of KANONIK_OZEL_GUNLER) {
    for (const tema of ['minimalist', 'vintage', 'romantik', 'eglenceli']) {
      const istemci = sablonGetir(gun, tema);
      assert.equal(istemci.geciciMi, false);
      const sunucu = sunucuSablonDogrula({
        sablonId: istemci.sablonId,
        sablonSurumu: istemci.surum,
        ozelGun: gun,
        tasarimTemasi: tema,
      });
      assert.equal(sunucu.gecerli, true, `${gun}::${tema} sunucuda dogrulanmali`);
    }
  }
});
