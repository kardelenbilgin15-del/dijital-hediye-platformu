import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  aliciSablonunuCoz,
  aliciVerisiNormalizeEt,
} from '../src/veri/aliciErisimYardimcilari.js';
import {
  fotografKadrajStiliAl,
  IZINLI_KADRAJ_ORANLARI,
  kadrajOranCssDegeri,
} from '../src/veri/fotografKadraj.js';
import { olusturmaOzelGunleri } from '../src/veri/olusturmaVerisi.js';
import {
  SLOT_TURLERI,
  sablonEksikleriniBul,
  sablonGetir,
  sablonIdIleGetir,
  sablonMatrisiRaporla,
} from '../src/veri/sablonTanimlari.js';
import {
  SLOT_GORUNUM_DURUMLARI,
  sablonSlotGorunumleriniHazirla,
} from '../src/veri/slotGosterimYardimcilari.js';
import {
  medyalardanSlotHaritasiOlustur,
  ozetMedyaSayilariniHesapla,
} from '../src/veri/slotTaslakYardimcilari.js';
import {
  yayinlamaMedyaOgeleriniHazirla,
  yayinlamaSlotMetinleriniSuz,
} from '../src/veri/yayinlamaServisi.js';
import { medyaKadrajTemizle } from '../supabase/functions/_shared/guvenlik.ts';
import {
  SUNUCU_ACIK_SABLONLAR,
  SUNUCU_GECMIS_SABLONLAR,
  sunucuSlotMedyalariDogrula,
  sunucuSlotMetinleriDogrula,
} from '../supabase/functions/_shared/sablonDogrulama.ts';
import { siteErisimIstegiIsle } from '../supabase/functions/site-erisim/isleyici.ts';
import { siteYayinlaIstegiIsle } from '../supabase/functions/site-yayinla/isleyici.ts';

function oku(goreceliYol) {
  return fs.readFileSync(path.resolve(process.cwd(), goreceliYol), 'utf8');
}

function ornekFoto(id, kadraj = null) {
  return {
    id,
    ad: `${id}.jpg`,
    tur: SLOT_TURLERI.FOTOGRAF,
    mimeTuru: 'image/jpeg',
    boyut: 4096,
    onizlemeUrl: `blob:https://test.local/${id}`,
    kadraj,
  };
}

function ornekVideo(id, kadraj = null) {
  return {
    id,
    ad: `${id}.mp4`,
    tur: SLOT_TURLERI.VIDEO,
    mimeTuru: 'video/mp4',
    boyut: 8192,
    onizlemeUrl: `blob:https://test.local/${id}`,
    kadraj,
  };
}

function eksiksizVintageMetinler() {
  return {
    special_date: '2026-06-14',
    note_1: 'İlk fotoğrafımızın sıcaklığını hâlâ aynı heyecanla hatırlıyorum.',
    note_2: 'Bu kahkahanın yankısı bütün bir günü aydınlatmıştı.',
    note_3: 'Zaman geçse de bazı bakışlar hiç eskimiyor.',
    personal_paragraph:
      'Sevgili hatıralarımız,\n\nBirlikte geçirdiğimiz her mevsim bu parşömenin satırlarına sığmayacak kadar kıymetli.',
  };
}

function eksiksizVintageMedyalar() {
  return {
    photo_1: ornekFoto('f1', { odakX: 50, odakY: 40, yakinlastirma: 1.2, oran: '4/3' }),
    photo_2: ornekFoto('f2', { odakX: 45, odakY: 50, yakinlastirma: 1.1, oran: '1/1' }),
    photo_3: ornekFoto('f3'),
    photo_4: ornekFoto('f4', { odakX: 52, odakY: 35, yakinlastirma: 1.5, oran: '2/3' }),
    vertical_video_1: ornekVideo('v1', {
      odakX: 48,
      odakY: 36,
      yakinlastirma: 1.35,
      oran: '4/5',
    }),
    photo_5: ornekFoto('f5', { odakX: 40, odakY: 30, yakinlastirma: 1.25, oran: '2/3' }),
    photo_6: ornekFoto('f6', { odakX: 60, odakY: 45, yakinlastirma: 1.15, oran: '3/2' }),
    photo_7: ornekFoto('f7'),
  };
}

function sahteSupabaseOlustur() {
  const siteler = [];
  const medyalar = [];
  const storageDosyalari = new Map();
  let sayac = 1;

  return {
    siteler,
    medyalar,
    storageDosyalari,
    supabase: {
      async rpc(fn) {
        if (fn === 'yayinlama_hiz_siniri_kontrol') {
          return { data: [{ izinli_mi: true, kalan_saniye: 0 }], error: null };
        }
        if (fn === 'erisim_denemesi_rezerve_et') {
          return {
            data: [{ izinli_mi: true, kalan_deneme: 5, kalan_saniye: 0 }],
            error: null,
          };
        }
        return { data: null, error: null };
      },
      from(tablo) {
        const filtreler = [];
        let tekli = false;
        let mod = 'select';
        let guncelleme = null;

        const zincir = {
          insert(veri) {
            const satirlar = Array.isArray(veri) ? veri : [veri];
            const eklenenler = satirlar.map((s) => ({
              id: s.id || `${tablo}-${sayac++}`,
              ...s,
            }));
            if (tablo === 'hediye_siteleri') siteler.push(...eklenenler);
            if (tablo === 'hediye_medyalari') medyalar.push(...eklenenler);
            return {
              select() {
                return {
                  single: async () => ({ data: eklenenler[0], error: null }),
                };
              },
              then: (r) => r({ data: eklenenler, error: null }),
            };
          },
          select() {
            return zincir;
          },
          update(veri) {
            mod = 'update';
            guncelleme = veri;
            return zincir;
          },
          delete() {
            return zincir;
          },
          eq(alan, deger) {
            filtreler.push([alan, deger]);
            return zincir;
          },
          order() {
            return zincir;
          },
          single() {
            tekli = true;
            return zincir;
          },
          maybeSingle() {
            tekli = true;
            return zincir;
          },
          then(r) {
            const havuz = tablo === 'hediye_siteleri' ? siteler : medyalar;
            const eslesen = havuz.filter((satir) =>
              filtreler.every(([a, d]) => satir[a] === d)
            );
            if (mod === 'update') {
              for (const s of eslesen) Object.assign(s, guncelleme);
            }
            return r({ data: tekli ? eslesen[0] || null : eslesen, error: null });
          },
        };
        return zincir;
      },
      storage: {
        from() {
          return {
            async createSignedUploadUrl(yol) {
              return { data: { signedUrl: `https://storage.test/${yol}`, token: 'tok' }, error: null };
            },
            async createSignedUrl(yol) {
              return { data: { signedUrl: `https://storage.test/read/${yol}` }, error: null };
            },
            async createSignedUrls(yollar) {
              return {
                data: (yollar || []).map((yol) => ({
                  path: yol,
                  signedUrl: `https://storage.test/read/${yol}`,
                })),
                error: null,
              };
            },
            async list(klasor) {
              return { data: storageDosyalari.get(`hediye-medyalari/${klasor}`) || [], error: null };
            },
          };
        },
      },
    },
  };
}

test('Faz 21 (1/6): Kanonik 10 ozel gunun tamami Vintage Barok sablonuna sahiptir ve yildonumu v1 arsivde korunur', () => {
  const beklenenler = {
    dogumGunu: ['dogumgunu-vintage-arsiv-v1', 1],
    yildonumu: ['yildonumu-vintage-arsiv-v2', 2],
    sevgililerGunu: ['sevgililer-vintage-arsiv-v1', 1],
    annelerGunu: ['anneler-vintage-arsiv-v1', 1],
    babalarGunu: ['babalar-vintage-arsiv-v1', 1],
    arkadaslik: ['arkadaslik-vintage-arsiv-v1', 1],
    mezuniyet: ['mezuniyet-vintage-arsiv-v1', 1],
    yeniIsBasari: ['yeniis-vintage-arsiv-v1', 1],
    tesekkur: ['tesekkur-vintage-arsiv-v1', 1],
    sanaOzel: ['sanaozel-vintage-arsiv-v1', 1],
  };

  for (const gun of olusturmaOzelGunleri) {
    const [beklenenId, beklenenSurum] = beklenenler[gun.anahtar];
    const sablon = sablonGetir(gun.anahtar, 'vintage');
    assert.equal(sablon.sablonId, beklenenId);
    assert.equal(sablon.surum, beklenenSurum);
    assert.equal(sablon.duzen, 'vintage_barok');
    assert.equal(sablon.tasarlandiMi, true);
    assert.equal(sablon.geciciMi, false);
  }

  // Arsiv v1 yildonumu-vintage-arsiv-v1 istemci ve sunucuda geriye donuk cozulur
  const arsivIstemci = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');
  const arsivSunucu = SUNUCU_GECMIS_SABLONLAR.find(
    (s) => s.sablonId === 'yildonumu-vintage-arsiv-v1'
  );
  assert.ok(arsivIstemci);
  assert.ok(arsivSunucu);
  assert.equal(arsivIstemci.duzen, null);

  const matris = sablonMatrisiRaporla();
  assert.equal(
    matris.tasarlananlar.filter((x) => x.tasarimTemasi === 'vintage').length,
    10
  );
});

test('Faz 21 (2/6): Tum Vintage sablonlar tam 13 zorunlu icerik ogesi icerir; eksik tek ogede engeller ve sahte alan uretmez', async () => {
  const metinler = eksiksizVintageMetinler();
  const medyalar = eksiksizVintageMedyalar();
  const beklenenSlotlar = [
    'special_date',
    'photo_1',
    'photo_2',
    'note_1',
    'note_2',
    'photo_3',
    'photo_4',
    'note_3',
    'personal_paragraph',
    'vertical_video_1',
    'photo_5',
    'photo_6',
    'photo_7',
  ];

  for (const gun of olusturmaOzelGunleri) {
    const sablon = sablonGetir(gun.anahtar, 'vintage');
    const sunucu = SUNUCU_ACIK_SABLONLAR.find((s) => s.sablonId === sablon.sablonId);
    assert.ok(sunucu);
    assert.equal(sablon.slotlar.length, 13);
    assert.equal(sablon.slotlar.every((s) => s.zorunluMu), true);
    assert.deepEqual(
      sablon.slotlar.map((s) => s.slotId),
      beklenenSlotlar
    );
    assert.equal(sablon.slotlar.some((s) => s.slotId === 'recipient_name'), false);
    assert.equal(sablon.slotlar.some((s) => s.slotId === 'sender_name'), false);

    const tam = sablonEksikleriniBul(sablon, metinler, medyalar);
    assert.equal(tam.tamamMi, true);
    assert.equal(tam.toplamZorunluSayisi, 13);
    assert.equal(tam.doluZorunluSayisi, 13);

    // Her bir zorunlu alanin eksikligi engellenir
    for (const slotId of beklenenSlotlar) {
      const m2 = { ...metinler };
      const f2 = { ...medyalar };
      delete m2[slotId];
      delete f2[slotId];
      const eksik = sablonEksikleriniBul(sablon, m2, f2);
      assert.equal(eksik.tamamMi, false, `${gun.anahtar}:${slotId}`);
      assert.ok(eksik.eksikZorunluSlotlar.some((s) => s.slotId === slotId));
    }

    // Sunucu dogrulama birebir ayni 13 zorunlu kurali uygular
    assert.equal(
      sunucuSlotMetinleriDogrula(sunucu, metinler).gecerli,
      true
    );
    const eksikNot = { ...metinler };
    delete eksikNot.note_2;
    assert.deepEqual(sunucuSlotMetinleriDogrula(sunucu, eksikNot), {
      gecerli: false,
      hataKodu: 'EKSIK_ZORUNLU_ALAN',
    });

    const tamMedya = yayinlamaMedyaOgeleriniHazirla({
      sablon,
      slotMedyalari: medyalar,
    });
    assert.equal(tamMedya.length, 8);
    assert.equal(sunucuSlotMedyalariDogrula(sunucu, tamMedya).gecerli, true);

    const eksikMedya = tamMedya.filter((m) => m.slotId !== 'vertical_video_1');
    assert.deepEqual(sunucuSlotMedyalariDogrula(sunucu, eksikMedya), {
      gecerli: false,
      hataKodu: 'EKSIK_ZORUNLU_ALAN',
    });
  }
});

test('Faz 21 (3/6): Sabit hero basliklari ve kapanis cumleleri 10 ozel gunde anlamsal olarak ozgundur ve duzenlenemez', () => {
  const heroSet = new Set();
  const kapanisSet = new Set();

  for (const dil of ['tr', 'en']) {
    const barok = metinler[dil].sonOnizleme.vintage.barok;
    const ipuclari = metinler[dil].icerikAkisi.sablonFormu.vintageIpuclari;
    assert.ok(barok);
    assert.equal(Object.keys(ipuclari).length, 13);

    for (const gun of olusturmaOzelGunleri) {
      const h = barok.ozelGunBasliklari[gun.anahtar];
      const k = barok.ozelGunKapanislari[gun.anahtar];
      assert.ok(h && typeof h.satir1 === 'string' && h.satir1.length > 0);
      assert.ok(typeof h.satir2 === 'string' && h.satir2.length > 0);
      assert.ok(typeof k === 'string' && k.length > 12);

      if (dil === 'tr') {
        heroSet.add(`${h.satir1} ${h.satir2}`);
        kapanisSet.add(k);
        assert.equal(h.satir2.endsWith('.'), false, `${gun.anahtar} satir2 noktasiz olmali`);
        if (gun.anahtar !== 'dogumGunu') {
          assert.equal(/doğdun|yaşın/i.test(`${h.satir1} ${h.satir2} ${k}`), false);
        }
      }
    }
  }

  assert.equal(heroSet.size, 10);
  assert.equal(kapanisSet.size, 10);

  // Sabit metinler kullanici formu alanlarina sizarak duzenlenebilir olmamalidir
  const formKaynak = oku('src/bilesenler/icerik/SablonIcerikFormu.jsx');
  assert.equal(formKaynak.includes('ozelGunBasliklari'), false);
  assert.equal(formKaynak.includes('ozelGunKapanislari'), false);
});

test('Faz 21 (4/6): 5 bolumlu Vintage JSX/CSS yapisi, oranlar, 2/3 oval kadraj, damask ve dogal renk korunumu dogrulanir', () => {
  const jsx = oku('src/bilesenler/onizleme/VintageEditorialSite.jsx');
  const css = oku('src/bilesenler/onizleme/VintageEditorialSite.css');

  for (const parca of [
    "sablon?.duzen === 'vintage_barok'",
    'vin-barok-damask-katman',
    'vin-barok-ust-serit',
    'vin-barok-pudra-panel',
    'vin-barok-tarih-cerceve',
    'vin-barok-ucgen sol',
    'vin-barok-baslik-satir-2',
    'vin-barok-hero-gorsel-sutun',
    'vin-barok-hero-foto-kutu',
    'vin-barok-kolaj-izgara',
    'vin-barok-parsomen',
    'vin-barok-video-parsomen',
    'vin-barok-galeri-izgara',
    'vin-barok-kapanis-manzara',
    'vin-barok-kapanis-cumle',
    'vertical_video_1',
    'note_1',
    'note_2',
    'note_3',
    'personal_paragraph',
  ]) {
    assert.ok(jsx.includes(parca), `JSX eksik: ${parca}`);
  }

  // 5 bolum sirasi korunmali
  const i1 = jsx.indexOf('vin-barok-bolum-1');
  const i2 = jsx.indexOf('vin-barok-bolum-2');
  const i3 = jsx.indexOf('vin-barok-bolum-3');
  const i4 = jsx.indexOf('vin-barok-bolum-4');
  const i5 = jsx.indexOf('vin-barok-bolum-5');
  assert.ok(i1 > 0 && i1 < i2 && i2 < i3 && i3 < i4 && i4 < i5);

  // 7 ozgun Canva gorseli diskte bulunmali ve bilesen + CSS tarafindan kullanilmali
  for (const dosyaAdi of [
    'damask-bg.jpeg',
    'cerceve1.png',
    'cerceve2.png',
    'cerceve3.png',
    'parsomensol.png',
    'parsomensag.png',
    'landspace.jpeg',
  ]) {
    assert.equal(
      fs.existsSync(path.resolve(process.cwd(), 'public/images/vintage', dosyaAdi)),
      true,
      `Gorsel eksik: ${dosyaAdi}`
    );
    assert.ok(
      jsx.includes(`/images/vintage/${dosyaAdi}`),
      `JSX icinde gorsel yolu eksik: ${dosyaAdi}`
    );
  }
  assert.ok(css.includes("url('/images/vintage/damask-bg.jpeg')"));
  assert.ok(jsx.includes('vin-barok-cerceve-kaplama'));
  assert.ok(jsx.includes('vin-barok-parsomen-sol-gorsel'));
  assert.ok(jsx.includes('vin-barok-parsomen-sag-gorsel'));
  assert.ok(jsx.includes('vin-barok-manzara-gorsel'));

  // CSS: dogal renkler, gercek PNG oval kesim, Bolum 1 ve 5 kurallari, mobil kirilimi
  assert.ok(css.includes('.vin-barok .vin-barok-dogal-img'));
  assert.ok(css.includes('.vin-barok .kws-video-oynatici'));
  assert.ok(css.includes('filter: none;'));
  assert.ok(css.includes('.vin-barok-foto-ic-oval'));
  assert.ok(css.includes('#4b0910'));
  assert.ok(css.includes('rgba(40, 5, 10, 0.35)'));
  assert.ok(css.includes('clamp(4.2rem, 8.33vw, 8.5rem)'));
  assert.ok(css.includes('clamp(2.85rem, 16.3vw, 4.75rem)'));
  assert.ok(css.includes('min-height: 100vh;'));
  assert.ok(css.includes('clamp(220px, 32vh, 300px)'));
  assert.ok(css.includes('object-position: center 80%;'));
  assert.ok(css.includes('white-space: nowrap'));
  assert.ok(css.includes('@media (max-width: 860px)'));
  assert.ok(css.includes('@media (max-width: 768px)'));

  // 2/3 orani istemci ve sunucu kadraj kontrollerinde kabul edilir
  assert.ok(IZINLI_KADRAJ_ORANLARI.includes('2/3'));
  assert.equal(kadrajOranCssDegeri('2/3'), '2 / 3');
  assert.equal(
    fotografKadrajStiliAl({ odakX: 50, odakY: 40, yakinlastirma: 1.5, oran: '2/3' })
      .kutuStili.aspectRatio,
    '2 / 3'
  );
  assert.deepEqual(
    medyaKadrajTemizle({ odakX: 50, odakY: 40, yakinlastirma: 1.5, oran: '2/3' }),
    { odakX: 50, odakY: 40, yakinlastirma: 1.5, oran: '2/3' }
  );
});

test('Faz 21 (5/6): Vintage yayinlama ve alici erisimi tum 13 slotu ve foto/video kadrajini korur', async () => {
  const { supabase, siteler, medyalar, storageDosyalari } = sahteSupabaseOlustur();
  const sablon = sablonGetir('mezuniyet', 'vintage');
  const metinlerGirdi = eksiksizVintageMetinler();
  const medyaGirdi = eksiksizVintageMedyalar();

  const suzulmus = yayinlamaSlotMetinleriniSuz(sablon, metinlerGirdi);
  const medyaListesi = yayinlamaMedyaOgeleriniHazirla({
    sablon,
    slotMedyalari: medyaGirdi,
  }).map((m) => ({
    tur: m.tur,
    dosyaAdi: m.ad,
    mimeTuru: m.mimeTuru,
    boyut: m.boyut,
    sira: m.sira,
    slotId: m.slotId,
    kadraj: m.kadraj,
  }));

  const baslat = await siteYayinlaIstegiIsle(
    new Request('https://edge.test/fn', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '198.51.100.77',
      },
      body: JSON.stringify({
        islem: 'baslat',
        ozelGun: 'mezuniyet',
        tasarimTemasi: 'vintage',
        sablonId: sablon.sablonId,
        sablonSurumu: sablon.surum,
        slotMetinleri: suzulmus,
        kisiselBilgiler: {},
        ekBolumler: [],
        sifre: 'vintage-21-sifre',
        medyaListesi,
      }),
    }),
    { supabase }
  );

  assert.equal(baslat.status, 201);
  const baslatGovde = await baslat.json();
  const siteKaydi = siteler[0];
  assert.equal(siteKaydi.sablon_id, 'mezuniyet-vintage-arsiv-v1');
  assert.equal(siteKaydi.slot_metinleri.note_1, metinlerGirdi.note_1);

  storageDosyalari.set(
    `hediye-medyalari/siteler/${siteKaydi.id}`,
    medyalar.map((m) => ({
      name: m.dosya_yolu.split('/').pop(),
      metadata: { size: m.boyut, mimetype: m.mime_turu },
    }))
  );

  const tamamla = await siteYayinlaIstegiIsle(
    new Request('https://edge.test/fn', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        islem: 'tamamla',
        siteKodu: baslatGovde.siteKodu,
        yayinlamaAnahtari: baslatGovde.yayinlamaAnahtari,
      }),
    }),
    { supabase }
  );
  assert.equal(tamamla.status, 200);

  const erisim = await siteErisimIstegiIsle(
    new Request('https://edge.test/fn', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '198.51.100.78',
      },
      body: JSON.stringify({
        siteKodu: baslatGovde.siteKodu,
        sifre: 'vintage-21-sifre',
      }),
    }),
    { supabase }
  );
  assert.equal(erisim.status, 200);
  const govde = await erisim.json();

  const normalize = aliciVerisiNormalizeEt(govde, baslatGovde.siteKodu);
  const cozum = aliciSablonunuCoz(normalize);
  assert.equal(cozum.sablon.sablonId, 'mezuniyet-vintage-arsiv-v1');
  assert.equal(cozum.sablon.duzen, 'vintage_barok');
  assert.equal(cozum.slotMetinleri.note_3, metinlerGirdi.note_3);
  assert.equal(cozum.slotMedyalari.photo_4.kadraj.oran, '2/3');
  assert.equal(cozum.slotMedyalari.vertical_video_1.kadraj.oran, '4/5');
});

test('Faz 21 (6/6): Minimalist izolasyonu, ozet sayaci ve gorunum cozumlemesi korunur', () => {
  const min = sablonGetir('yildonumu', 'minimalist');
  assert.equal(min.duzen, 'minimalist_kanva');
  assert.equal(min.slotlar.filter((s) => s.tur === SLOT_TURLERI.VIDEO).length, 3);

  const vin = sablonGetir('dogumGunu', 'vintage');
  const medyalar = eksiksizVintageMedyalar();
  assert.deepEqual(
    ozetMedyaSayilariniHesapla({ sablon: vin, slotMedyalari: medyalar }),
    { fotografSayisi: 7, videoSayisi: 1 }
  );

  // Temalar arasi taslakta silinmeyen slotlar ozet sayacina girmez
  const slottedHarita = medyalardanSlotHaritasiOlustur({
    sablon: vin,
    fotograflar: Object.entries(medyalar)
      .filter(([k]) => k.startsWith('photo_'))
      .map(([slotId, v]) => ({ ...v, slotId })),
    videolar: [{ ...medyalar.vertical_video_1, slotId: 'vertical_video_1' }],
  });
  assert.equal(Object.keys(slottedHarita).length, 8);

  const gorunum = sablonSlotGorunumleriniHazirla({
    sablon: vin,
    slotMetinleri: { special_date: '2026-06-14' },
    slotMedyalari: { photo_4: medyalar.photo_4 },
    eksikSlotlariGoster: true,
    dil: 'tr',
  });
  assert.equal(gorunum.slotHaritasi.photo_4.durum, SLOT_GORUNUM_DURUMLARI.DOLU);
  assert.equal(gorunum.slotHaritasi.photo_4.kadrajStili.kutuStili.aspectRatio, '2 / 3');
  assert.equal(gorunum.slotHaritasi.note_1.durum, SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU);
});
