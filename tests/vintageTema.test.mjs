import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import { tasarimTemalariVerisi } from '../src/veri/tasarimTemalariVerisi.js';
import {
  scriptVurguParcalarinaAyir,
  vintageDergiPlanla,
  vintageKapakBasligiHazirla,
} from '../src/veri/vintageEditorialYardimcilari.js';

function fotoUret(adet) {
  return Array.from({ length: adet }, (_, idx) => ({
    id: `foto-${idx + 1}`,
    ad: `ani-${idx + 1}.jpg`,
    onizlemeUrl: `blob:https://test.local/${idx + 1}`,
    kadraj:
      idx === 0
        ? { odakX: 35, odakY: 25, yakinlastirma: 1.4, oran: '4/5' }
        : null,
  }));
}

function kullanilanFotoIdleriniTopla(plan) {
  return [
    ...plan.heroKucukFotolar,
    plan.heroDetayFoto,
    plan.ilkBannerFoto,
    plan.zamanTuneliFoto,
    plan.ikinciBannerFoto,
    plan.kompozisyonAnaFoto,
    plan.kompozisyonDetayFoto,
    plan.posterSolFoto,
    plan.posterSagFoto,
    ...plan.aniKartlari.map((k) => k.foto),
  ]
    .filter(Boolean)
    .map((f) => f.id);
}

test('Vintage tema paleti ve tipografisi dergi kimligiyle guncel, diger 5 tema korunmustur', () => {
  assert.equal(tasarimTemalariVerisi.length, 6);

  const vintage = tasarimTemalariVerisi.find((t) => t.anahtar === 'vintage');
  assert.equal(vintage.zeminRengi, '#F4F1EA');
  assert.equal(vintage.ikincilZemin, '#EFECE4');
  assert.equal(vintage.cerceveRengi, '#C9C2B6');
  assert.equal(vintage.metinRengi, '#1F1D1A');
  assert.equal(vintage.ikincilMetinRengi, '#6B655D');
  assert.ok(vintage.baslikYaziTipi.includes('Cormorant Garamond'));
  assert.ok(vintage.govdeYaziTipi.includes('Lora'));

  const minimalist = tasarimTemalariVerisi.find((t) => t.anahtar === 'minimalist');
  assert.equal(minimalist.zeminRengi, '#FFFFFF');
  assert.equal(minimalist.metinRengi, '#111111');
});

test('TR ve EN Vintage editoryal metinleri ve index.html Pinyon Script fontu eksiksizdir', () => {
  const indexHtml = fs.readFileSync(
    path.resolve(process.cwd(), 'index.html'),
    'utf8'
  );
  assert.ok(indexHtml.includes('Pinyon+Script'));
  assert.ok(indexHtml.includes('Cormorant+Garamond'));
  assert.ok(indexHtml.includes('Lora'));

  for (const dil of ['tr', 'en']) {
    const vin = metinler[dil].sonOnizleme.vintage;
    for (const anahtar of [
      'navAria',
      'navBiyografi',
      'navAnilar',
      'navSonsoz',
      'ozelSayiOnEki',
      'zamanTuneliBaslik',
      'zamanTuneliAltBaslik',
      'bolumIkincilBaslik',
      'posterEtiketi',
      'arsivKartBaslik',
      'arsivKartNoOnEki',
      'videoBolumBaslik',
      'kapanisEtiketi',
    ]) {
      assert.equal(typeof vin[anahtar], 'string', `${dil}.vintage.${anahtar}`);
      assert.ok(vin[anahtar].length > 0);
    }
  }
});

test('Kapak basligi ve script vurgu yardimcilari uydurma soyadi veya metin eklemez', () => {
  const tekAdKapak = vintageKapakBasligiHazirla({
    siteBasligi: 'İlk Baharımız',
    aliciAdi: 'Aylin',
    gunAd: 'Yıldönümü',
    bicimliTarih: '12 Mayıs 2026',
    ozelSayiOnEki: 'Özel Sayı',
  });
  assert.equal(tekAdKapak.ustAd, 'Aylin');
  assert.equal(tekAdKapak.altSoyad, '');
  assert.equal(tekAdKapak.elYazisiHitap, 'İlk Baharımız');
  assert.match(tekAdKapak.ozelSayiEtiketi, /12 Mayıs 2026/);

  const tamAdKapak = vintageKapakBasligiHazirla({
    siteBasligi: '',
    aliciAdi: 'Aylin Yılmaz',
    gunAd: 'Doğum Günü',
    bicimliTarih: '',
    ozelSayiOnEki: 'Özel Sayı',
  });
  assert.equal(tamAdKapak.ustAd, 'Aylin');
  assert.equal(tamAdKapak.altSoyad, 'Yılmaz');
  assert.equal(tamAdKapak.elYazisiHitap, 'Doğum Günü');

  const parca = scriptVurguParcalarinaAyir('Zamansız bir hatıra defteri');
  assert.equal(
    `${parca.onceki} ${parca.vurgu}${parca.sonraki ? ` ${parca.sonraki}` : ''}`,
    'Zamansız bir hatıra defteri'
  );
});

test('vintageDergiPlanla hicbir fotograf sayisinda tekrar veya kayip olusturmaz', () => {
  for (const adet of [0, 1, 2, 3, 5, 8, 12]) {
    const fotograflar = fotoUret(adet);
    const plan = vintageDergiPlanla({
      kisaAciklama: adet > 0 ? 'Giriş notu' : '',
      mesaj:
        adet > 0
          ? 'İlk vurgu cümlesi buraya gelir.\n\nİkinci paragraf zaman tünelinde yer alır.\n\nÜçüncü paragraf devam eder.'
          : '',
      gecerliFotograflar: fotograflar,
      doluEkBolumler:
        adet > 0
          ? [
              { id: 'e1', baslik: 'İstanbul', icerik: 'Boğaz sabahı.' },
              { id: 'e2', baslik: 'İlk Yıllar', icerik: 'Siyah beyaz kareler.' },
              { id: 'e3', baslik: 'Mektuplar', icerik: 'Saklanan satırlar.' },
              { id: 'e4', baslik: 'Gelecek', icerik: 'Yeni duraklar.' },
              {
                id: 'e5',
                baslik: 'Kavramlar',
                icerik: 'Sabah Kahvesi\nEski Plaklar\nVapurlar\nMektup Pulları',
              },
            ]
          : [],
      posterVarsayilanEtiket: 'Anı Dizini',
    });

    const kullanilanlar = kullanilanFotoIdleriniTopla(plan);
    assert.equal(
      kullanilanlar.length,
      fotograflar.length,
      `Adet ${adet} icin tum fotograflar gosterilmeli`
    );
    assert.equal(
      new Set(kullanilanlar).size,
      fotograflar.length,
      `Adet ${adet} icin ayni fotograf tekrar edilmemeli`
    );
  }
});

test('Kullanici poster veya metin girmediginde sahte icerik uretilmez', () => {
  const bosPlan = vintageDergiPlanla({
    kisaAciklama: '',
    mesaj: '',
    gecerliFotograflar: fotoUret(1),
    doluEkBolumler: [],
    posterVarsayilanEtiket: 'Anı Dizini',
  });

  assert.equal(bosPlan.posterVerisi, null);
  assert.equal(bosPlan.ilkVurguMetni, '');
  assert.equal(bosPlan.zamanTuneliFoto, null);
  assert.equal(bosPlan.aniKartlari.length, 1);
  assert.equal(bosPlan.aniKartlari[0].baslik, '');
  assert.equal(bosPlan.aniKartlari[0].not, '');
});

test('VintageEditorialSite ve CSS yalnizca vintage icin kadraj, filtre ve responsive kurallari tasir', () => {
  const kwsKaynak = fs.readFileSync(
    path.resolve(process.cwd(), 'src/bilesenler/onizleme/KisiselWebSitesi.jsx'),
    'utf8'
  );
  assert.ok(kwsKaynak.includes("if (tema.anahtar === 'vintage')"));
  assert.ok(kwsKaynak.includes('<VintageEditorialSite'));
  assert.ok(kwsKaynak.includes("if (tema.anahtar === 'minimalist')"));

  const vinJsx = fs.readFileSync(
    path.resolve(process.cwd(), 'src/bilesenler/onizleme/VintageEditorialSite.jsx'),
    'utf8'
  );
  assert.ok(vinJsx.includes('OtomatikVideoOynatici'));
  assert.ok(vinJsx.includes('fotografKadrajStiliAl'));
  assert.ok(vinJsx.includes('vin-header'));
  assert.ok(vinJsx.includes('vin-hero'));
  assert.ok(vinJsx.includes('vin-zaman-tuneli'));
  assert.ok(vinJsx.includes('vin-poster'));
  assert.ok(vinJsx.includes('vin-ani-kartlari'));
  assert.ok(vinJsx.includes('vin-footer'));

  const vinCss = fs.readFileSync(
    path.resolve(process.cwd(), 'src/bilesenler/onizleme/VintageEditorialSite.css'),
    'utf8'
  );
  assert.ok(vinCss.includes('grayscale(100%) sepia(18%) contrast(1.08) brightness(0.96)'));
  assert.ok(vinCss.includes('object-fit: cover'));
  assert.ok(vinCss.includes('@media (max-width: 960px)'));
  assert.ok(vinCss.includes('@media (max-width: 680px)'));
});
