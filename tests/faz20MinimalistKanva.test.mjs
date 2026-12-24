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
  medyaKadrajNormalizeEt,
  medyaKadrajStiliAl,
} from '../src/veri/fotografKadraj.js';
import { olusturmaOzelGunleri } from '../src/veri/olusturmaVerisi.js';
import {
  ACIK_SABLON_HARITASI,
  GECMIS_SURUM_SABLONLAR,
  SABLON_DURUMLARI,
  SLOT_TURLERI,
  sablonEksikleriniBul,
  sablonGetir,
  sablonIcerikUyumluluguAnalizEt,
  sablonIdIleGetir,
  sablonMatrisiRaporla,
} from '../src/veri/sablonTanimlari.js';
import {
  SLOT_GORUNUM_DURUMLARI,
  sablonSlotGorunumleriniHazirla,
  slotBaslikAl,
} from '../src/veri/slotGosterimYardimcilari.js';
import {
  medyalardanSlotHaritasiOlustur,
  ozetMedyaSayilariniHesapla,
} from '../src/veri/slotTaslakYardimcilari.js';
import {
  yayinlamaMedyaOgeleriniHazirla,
  yayinlamaSlotMetinleriniSuz,
} from '../src/veri/yayinlamaServisi.js';
import {
  medyaKadrajTemizle,
} from '../supabase/functions/_shared/guvenlik.ts';
import {
  SUNUCU_ACIK_SABLONLAR,
  SUNUCU_GECMIS_SABLONLAR,
  sunucuSablonDogrula,
  sunucuSlotMedyalariDogrula,
  sunucuSlotMetinleriDogrula,
} from '../supabase/functions/_shared/sablonDogrulama.ts';
import { siteErisimIstegiIsle } from '../supabase/functions/site-erisim/isleyici.ts';
import { siteYayinlaIstegiIsle } from '../supabase/functions/site-yayinla/isleyici.ts';

function oku(goreceliYol) {
  return fs.readFileSync(path.resolve(process.cwd(), goreceliYol), 'utf8');
}

function ornekFoto(id, ad = `${id}.jpg`, kadraj = null) {
  return {
    id,
    ad,
    tur: SLOT_TURLERI.FOTOGRAF,
    mimeTuru: 'image/jpeg',
    boyut: 4096,
    onizlemeUrl: `blob:https://test.local/${id}`,
    kadraj,
  };
}

function ornekVideo(id, ad = `${id}.mp4`, kadraj = null) {
  return {
    id,
    ad,
    tur: SLOT_TURLERI.VIDEO,
    mimeTuru: 'video/mp4',
    boyut: 8192,
    onizlemeUrl: `blob:https://test.local/${id}`,
    kadraj,
  };
}

function eksiksizMinimalistMetinler() {
  return {
    sender_name: 'Deniz',
    personal_paragraph: 'Birlikte yürümeye başladığımız ilk günden bugüne biriken anılar.',
    personal_paragraph_2: 'Her karede gülüşünün bıraktığı izi taşıyan özel günlerimiz.',
    poem: 'Sessiz bir sabah gibi geldin\nBir ömürlük iz bıraktın\nİyi ki benimle kaldın',
  };
}

function eksiksizMinimalistMedyalar() {
  return {
    photo_1: ornekFoto('f1'),
    photo_2: ornekFoto('f2'),
    photo_3: ornekFoto('f3'),
    photo_4: ornekFoto('f4'),
    vertical_video_1: ornekVideo('v1'),
    vertical_video_2: ornekVideo('v2'),
    photo_5: ornekFoto('f5'),
    photo_6: ornekFoto('f6'),
    vertical_video_3: ornekVideo('v3'),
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
            mod = 'delete';
            return zincir;
          },
          eq(alan, deger) {
            filtreler.push((s) => s[alan] === deger);
            return zincir;
          },
          order() {
            return zincir;
          },
          maybeSingle() {
            tekli = true;
            return zincir;
          },
          single() {
            tekli = true;
            return zincir;
          },
          then(resolve) {
            const kaynak = tablo === 'hediye_siteleri' ? siteler : medyalar;
            const eslesen = kaynak.filter((s) => filtreler.every((fn) => fn(s)));
            if (mod === 'update') {
              eslesen.forEach((s) => Object.assign(s, guncelleme));
            }
            const veri = tekli ? eslesen[0] || null : eslesen;
            resolve({
              data: veri,
              error: tekli && !eslesen[0] ? { message: 'Bulunamadi' } : null,
            });
          },
        };
        return zincir;
      },
      storage: {
        from(bucket) {
          return {
            async createSignedUploadUrl(yol) {
              return {
                data: { signedUrl: `https://upload.test/${yol}`, token: 't' },
                error: null,
              };
            },
            async list(klasor) {
              return {
                data: storageDosyalari.get(`${bucket}/${klasor}`) || [],
                error: null,
              };
            },
            async createSignedUrls(yollar) {
              return {
                data: yollar.map((yol) => ({
                  path: yol,
                  signedUrl: `https://signed.test/${yol}`,
                })),
                error: null,
              };
            },
          };
        },
      },
    },
  };
}

test('Faz 20 (1/7): Kanonik 10 ozel gunun tamami acik Minimalist Kanva sablonuna sahiptir', () => {
  assert.equal(olusturmaOzelGunleri.length, 10);

  const beklenenMinimalistler = {
    dogumGunu: ['dogumgunu-minimalist-editoryal-v2', 2],
    yildonumu: ['yildonumu-minimalist-editoryal-v2', 2],
    sevgililerGunu: ['sevgililer-minimalist-editoryal-v1', 1],
    annelerGunu: ['anneler-minimalist-editoryal-v1', 1],
    babalarGunu: ['babalar-minimalist-editoryal-v1', 1],
    arkadaslik: ['arkadaslik-minimalist-editoryal-v1', 1],
    mezuniyet: ['mezuniyet-minimalist-editoryal-v1', 1],
    yeniIsBasari: ['yeniis-minimalist-editoryal-v1', 1],
    tesekkur: ['tesekkur-minimalist-editoryal-v1', 1],
    sanaOzel: ['sanaozel-minimalist-editoryal-v1', 1],
  };

  for (const gun of olusturmaOzelGunleri) {
    const [beklenenId, beklenenSurum] = beklenenMinimalistler[gun.anahtar];
    const sablon = sablonGetir(gun.anahtar, 'minimalist');

    assert.equal(sablon.durum, SABLON_DURUMLARI.TASARLANDI);
    assert.equal(sablon.tasarlandiMi, true);
    assert.equal(sablon.geciciMi, false);
    assert.equal(sablon.duzen, 'minimalist_kanva');
    assert.equal(sablon.sablonId, beklenenId);
    assert.equal(sablon.surum, beklenenSurum);
    assert.ok(sablon.sablonId.length >= 3 && sablon.sablonId.length <= 80);
  }

  const matris = sablonMatrisiRaporla();
  assert.equal(matris.toplamKombinasyon, 60);
  assert.equal(matris.tasarlananlar.length, 41);
  assert.equal(matris.geciciler.length, 19);
});

test('Faz 20 (2/7): Tum 10 Minimalist sablon ayni medya ve metin slot spesifikasyonlarini uygular', () => {
  const beklenenOranlar = {
    photo_1: '3/4',
    photo_2: '3/4',
    photo_3: '1/1',
    photo_4: '4/1',
    vertical_video_1: '3/4',
    vertical_video_2: '3/4',
    photo_5: '3/2',
    photo_6: '4/5',
    vertical_video_3: '4/5',
    photo_7: '1/1',
  };

  for (const gun of olusturmaOzelGunleri) {
    const sablon = sablonGetir(gun.anahtar, 'minimalist');
    const slotIds = sablon.slotlar.map((s) => s.slotId);

    assert.deepEqual(slotIds, [
      'sender_name',
      'photo_1',
      'photo_2',
      'photo_3',
      'personal_paragraph',
      'photo_4',
      'personal_paragraph_2',
      'vertical_video_1',
      'vertical_video_2',
      'photo_5',
      'poem',
      'photo_6',
      'vertical_video_3',
      'photo_7',
    ]);

    // Sabit basliklar ve editlenmemesi gereken eski alanlar slot olarak acilmaz
    assert.ok(!slotIds.includes('recipient_name'));
    assert.ok(!slotIds.includes('special_date'));
    assert.ok(!slotIds.includes('horizontal_video_1'));

    for (const [slotId, beklenenOran] of Object.entries(beklenenOranlar)) {
      const slot = sablon.slotlar.find((s) => s.slotId === slotId);
      assert.ok(slot, `${gun.anahtar} eksik slot: ${slotId}`);
      assert.equal(slot.zorunluMu, true, `${gun.anahtar} zorunlu olmali: ${slotId}`);
      assert.equal(slot.hedefOran, beklenenOran);
      assert.ok(IZINLI_KADRAJ_ORANLARI.includes(beklenenOran));
      assert.ok(kadrajOranCssDegeri(beklenenOran));
    }

    const siir = sablon.slotlar.find((s) => s.slotId === 'poem');
    assert.equal(siir.tur, SLOT_TURLERI.SIIR);
    assert.equal(siir.zorunluMu, true);
    assert.equal(siir.gorunumKurallari.satirKoruma, true);
  }

  // Video kadraj ve yeni oranlar istemci + sunucu tarafinda korunur
  for (const oran of ['3/4', '3/2', '4/1']) {
    const normalize = medyaKadrajNormalizeEt(
      { odakX: 35, odakY: 65, yakinlastirma: 1.5, oran },
      { sabitOran: oran }
    );
    assert.equal(normalize.oran, oran);
    assert.equal(medyaKadrajTemizle(normalize).oran, oran);
    assert.equal(medyaKadrajStiliAl(normalize, { sabitOran: oran }).kutuStili.aspectRatio, kadrajOranCssDegeri(oran));
  }
});

test('Faz 20 (3/7): TR/EN sabit acilis basliklari ve degismez etiketler eksiksizdir; kullanici tarafindan duzenlenemez', () => {
  for (const dil of ['tr', 'en']) {
    const kanva = metinler[dil].sonOnizleme.minimalist.kanva;
    assert.ok(kanva.asagiKaydir.length > 0);
    assert.ok(kanva.anilarimizBaslik.length > 0);
    assert.ok(kanva.senBenimIcinBaslik.length > 0);
    assert.ok(kanva.gununAnlamiBaslik.length > 0);
    assert.ok(kanva.iyiKiVarsinBaslik.length > 0);
    assert.ok(kanva.seniSeven.length > 0);

    for (const gun of olusturmaOzelGunleri) {
      assert.equal(
        typeof kanva.ozelGunBasliklari[gun.anahtar],
        'string',
        `${dil}.kanva.ozelGunBasliklari.${gun.anahtar}`
      );
      assert.ok(kanva.ozelGunBasliklari[gun.anahtar].trim().length > 0);
    }
  }

  assert.equal(metinler.tr.sonOnizleme.minimalist.kanva.asagiKaydir, 'AŞAĞI KAYDIR');
  assert.equal(metinler.tr.sonOnizleme.minimalist.kanva.senBenimIcinBaslik, 'SEN BENİM İÇİN');
  assert.equal(metinler.tr.sonOnizleme.minimalist.kanva.gununAnlamiBaslik, 'GÜNÜN ANLAMI');
  assert.equal(metinler.tr.sonOnizleme.minimalist.kanva.anilarimizBaslik, 'ANILARIMIZ');
  assert.equal(metinler.tr.sonOnizleme.minimalist.kanva.iyiKiVarsinBaslik, 'İYİ Kİ VARSIN');
  assert.equal(metinler.tr.sonOnizleme.minimalist.kanva.seniSeven, 'SENİ SEVEN');
  assert.equal(metinler.tr.sonOnizleme.minimalist.kanva.ozelGunBasliklari.dogumGunu, 'İYİ Kİ DOĞDUN');
  assert.equal(metinler.tr.sonOnizleme.minimalist.kanva.ozelGunBasliklari.annelerGunu, 'ANNELER GÜNÜN KUTLU OLSUN');

  // Sabit basliklar SablonIcerikFormu icinde form alani olarak bulunmaz
  const formKaynak = oku('src/bilesenler/icerik/SablonIcerikFormu.jsx');
  assert.ok(!formKaynak.includes('senBenimIcinBaslik'));
  assert.ok(!formKaynak.includes('gununAnlamiBaslik'));
  assert.ok(!formKaynak.includes('anilarimizBaslik'));
  assert.ok(!formKaynak.includes('iyiKiVarsinBaslik'));
  assert.ok(!formKaynak.includes('seniSeven'));

  const dogum = sablonGetir('dogumGunu', 'minimalist');
  const v1 = dogum.slotlar.find((s) => s.slotId === 'vertical_video_1');
  assert.equal(slotBaslikAl(v1, 'tr'), 'Video 1');
  assert.equal(slotBaslikAl(v1, 'en'), 'Video 1');
});

test('Faz 20 (4/7): MinimalistEditorialSite ve CSS Bolum A-G yapisini, oranlarini ve responsive kurallarini birebir uygular', () => {
  const jsx = oku('src/bilesenler/onizleme/MinimalistEditorialSite.jsx');
  const css = oku('src/bilesenler/onizleme/MinimalistEditorialSite.css');

  assert.ok(jsx.includes("sablon.duzen === 'minimalist_kanva'"));
  assert.ok(jsx.includes('min-ed-kanva-ust'));
  assert.ok(jsx.includes('min-ed-kanva-hero-izgara'));
  assert.ok(jsx.includes('min-ed-kanva-kapak-ikili'));
  assert.ok(jsx.includes('min-ed-kanva-tanitim'));
  assert.ok(jsx.includes('min-ed-kanva-panoramik'));
  assert.ok(jsx.includes('min-ed-kanva-anilar-serit'));
  assert.ok(jsx.includes('min-ed-kanva-siir'));
  assert.ok(jsx.includes('min-ed-kanva-kapanis-serit'));
  assert.ok(jsx.includes('min-ed-kanva-footer'));

  // Bolum sirasi: A -> B -> C -> D -> E -> F -> G ve 6 bagimsiz ekran bolumu + 5 baslik-cizgi satiri
  const bolumA = jsx.indexOf('min-ed-kanva-ekran min-ed-kanva-acilis');
  const bolumB = jsx.indexOf('min-ed-kanva-ekran min-ed-kanva-tanitim-bolum');
  const bolumC = jsx.indexOf('min-ed-kanva-ekran min-ed-kanva-panoramik');
  const bolumD = jsx.indexOf('min-ed-kanva-ekran min-ed-kanva-anilar');
  const bolumE = jsx.indexOf('min-ed-kanva-ekran min-ed-kanva-siir');
  const bolumF = jsx.indexOf('min-ed-kanva-ekran min-ed-kanva-kapanis-ekran');
  const bolumG = jsx.indexOf('className="min-ed-kanva-footer"');
  assert.ok(
    bolumA > 0 &&
      bolumA < bolumB &&
      bolumB < bolumC &&
      bolumC < bolumD &&
      bolumD < bolumE &&
      bolumE < bolumF &&
      bolumF < bolumG
  );

  // 5 baslik + yatay cizgi duzeni dogrulanir (ust imza + SEN BENIM ICIN + GUNUN ANLAMI + ANILARIMIZ + IYI KI VARSIN)
  const cizgiSayisi = (jsx.match(/className="min-ed-kanva-cizgi"/g) || []).length;
  assert.equal(cizgiSayisi, 5);
  assert.ok(jsx.includes('kanvaMetin.senBenimIcinBaslik'));
  assert.ok(jsx.includes('kanvaMetin.gununAnlamiBaslik'));
  assert.ok(jsx.indexOf('kanvaMetin.senBenimIcinBaslik') < jsx.indexOf('slot={foto3Slot.slot}'));
  assert.ok(jsx.indexOf('kanvaMetin.gununAnlamiBaslik') < jsx.indexOf('slot={foto4Slot.slot}'));

  // Bolum C'de Foto 4, bannerAltiMetinSlot'tan once gelir
  assert.ok(jsx.indexOf('slot={foto4Slot.slot}') < jsx.indexOf('slot={bannerAltiMetinSlot.slot}'));
  // Bolum D'de Video 1 -> Video 2 -> Foto 5 sirasi korunur
  const v1 = jsx.indexOf('slot={video1Slot.slot}');
  const v2 = jsx.indexOf('slot={video2Slot.slot}');
  const p5 = jsx.indexOf('slot={foto5Slot.slot}');
  assert.ok(v1 > 0 && v1 < v2 && v2 < p5);
  // Bolum E'de siir solda, Foto 6 sagda
  assert.ok(jsx.indexOf('slot={siirSlot.slot}') < jsx.indexOf('slot={foto6Slot.slot}'));
  // Bolum F'de Video 3 solda, Foto 7 sagda
  assert.ok(jsx.indexOf('slot={video3Slot.slot}') < jsx.indexOf('slot={foto7Slot.slot}'));
  // Top & footer'da ayni sender_name (hazirlayanSlot)
  assert.ok(jsx.includes('className="min-ed-kanva-ust-yazar"'));
  assert.ok(jsx.includes('className="min-ed-kanva-footer-yazar"'));

  // CSS: foto & video siyah-beyaz filtresi, 6 ekran yuksekligi, footer weight farki, 3:3:6 Anilar orani
  assert.ok(css.includes('.min-ed-kanva-foto-img,'));
  assert.ok(css.includes('.min-ed-kanva .kws-video-oynatici'));
  assert.ok(css.includes('filter: grayscale(100%) contrast(1.08);'));
  assert.ok(css.includes('.min-ed-kanva-ekran'));
  assert.ok(css.includes('min-height: calc(100svh - 3.5rem);'));
  assert.ok(css.includes('.min-ed-kanva-seni-seven') && css.includes('font-weight: 700'));
  assert.ok(css.includes('.min-ed-kanva-footer-yazar') && css.includes('font-weight: 400'));
  assert.ok(css.includes('.min-ed-kanva-anilar-video') && css.includes('flex: 3 1 0%'));
  assert.ok(css.includes('.min-ed-kanva-anilar-foto') && css.includes('flex: 6 1 0%'));
  assert.ok(css.includes('@media (max-width: 860px)'));
  assert.ok(css.includes('@media (max-width: 580px)'));
  // Eksik video slotlari onizlemede gorunur yer tutucu olarak kalir
  const gorunum = sablonSlotGorunumleriniHazirla({
    sablon: sablonGetir('dogumGunu', 'minimalist'),
    slotMetinleri: eksiksizMinimalistMetinler(),
    slotMedyalari: eksiksizMinimalistMedyalar(),
    eksikSlotlariGoster: true,
    dil: 'tr',
  });
  assert.equal(gorunum.eksikZorunluSayisi, 0);
  assert.equal(gorunum.slotHaritasi.vertical_video_1.durum, SLOT_GORUNUM_DURUMLARI.DOLU);
});

test('Faz 20 (5/7): Istemci ve sunucu Minimalist kayitlari ile arsiv v1 uyumlulugu tam eslesir', () => {
  const istemciAktif = Object.values(ACIK_SABLON_HARITASI);
  assert.equal(SUNUCU_ACIK_SABLONLAR.length, istemciAktif.length);
  for (const s of istemciAktif) {
    const sunucu = SUNUCU_ACIK_SABLONLAR.find((x) => x.sablonId === s.sablonId);
    assert.ok(sunucu, `Sunucu aktif eksik: ${s.sablonId}`);
    assert.equal(sunucu.surum, s.surum);
    assert.deepEqual(
      sunucu.slotlar.map((k) => [k.slotId, k.tur, k.zorunluMu, k.maksUzunluk, k.maksBoyut]),
      s.slotlar.map((k) => [k.slotId, k.tur, k.zorunluMu, k.maksUzunluk, k.maksBoyut])
    );
  }

  assert.equal(SUNUCU_GECMIS_SABLONLAR.length, GECMIS_SURUM_SABLONLAR.length);
  for (const arsiv of GECMIS_SURUM_SABLONLAR) {
    const sunucuArsiv = SUNUCU_GECMIS_SABLONLAR.find((x) => x.sablonId === arsiv.sablonId);
    assert.ok(sunucuArsiv);
    assert.deepEqual(
      sunucuArsiv.slotlar.map((k) => [k.slotId, k.tur, k.zorunluMu, k.maksUzunluk, k.maksBoyut]),
      arsiv.slotlar.map((k) => [k.slotId, k.tur, k.zorunluMu, k.maksUzunluk, k.maksBoyut])
    );

    // Eski v1 sablonlar sablonIdIleGetir ile hala birebir cozulur
    const cozulmus = sablonIdIleGetir(
      arsiv.sablonId,
      arsiv.surum,
      arsiv.ozelGun,
      arsiv.tasarimTemasi
    );
    assert.equal(cozulmus?.sablonId, arsiv.sablonId);
    assert.equal(cozulmus?.duzen, null);
  }

  // Onceden gecici olarak yayinlanmis eski kayitlar da alici tarafinda cozulur
  const eskiGecici = sablonIdIleGetir(
    'gecici-annelerGunu-minimalist-v1',
    1,
    'annelerGunu',
    'minimalist'
  );
  assert.equal(eskiGecici?.sablonId, 'gecici-annelerGunu-minimalist-v1');

  // Ancak yeni yayinda gecici kimlik reddedilir
  assert.equal(
    sunucuSablonDogrula({
      sablonId: 'gecici-annelerGunu-minimalist-v1',
      sablonSurumu: 1,
      ozelGun: 'annelerGunu',
      tasarimTemasi: 'minimalist',
    }).gecerli,
    false
  );
});

test('Faz 20 (6/7): Yeni Minimalist yayinlama ve alici erisimi tum slotlari, siiri ve 3 video kadrajini korur', async () => {
  const { supabase, siteler, medyalar, storageDosyalari } = sahteSupabaseOlustur();
  const sablon = sablonGetir('annelerGunu', 'minimalist');

  const slotMetinleri = eksiksizMinimalistMetinler();
  const slotMedyalari = {
    photo_1: ornekFoto('f1', '1.jpg', { odakX: 25, odakY: 75, yakinlastirma: 1.3, oran: '3/4' }),
    photo_2: ornekFoto('f2', '2.jpg'),
    photo_3: ornekFoto('f3', '3.jpg'),
    photo_4: ornekFoto('f4', '4.jpg', { odakX: 50, odakY: 30, yakinlastirma: 1.2, oran: '4/1' }),
    vertical_video_1: ornekVideo('v1', 'v1.mp4', { odakX: 40, odakY: 50, yakinlastirma: 1.4, oran: '3/4' }),
    vertical_video_2: ornekVideo('v2', 'v2.mp4', { odakX: 60, odakY: 50, yakinlastirma: 1.2, oran: '3/4' }),
    photo_5: ornekFoto('f5', '5.jpg', { odakX: 45, odakY: 55, yakinlastirma: 1.1, oran: '3/2' }),
    photo_6: ornekFoto('f6', '6.jpg'),
    vertical_video_3: ornekVideo('v3', 'v3.mp4', { odakX: 50, odakY: 40, yakinlastirma: 1.5, oran: '4/5' }),
    photo_7: ornekFoto('f7', '7.jpg'),
  };

  const medyaListesi = yayinlamaMedyaOgeleriniHazirla({ sablon, slotMedyalari }).map((m) => ({
    tur: m.tur,
    dosyaAdi: m.ad,
    mimeTuru: m.mimeTuru,
    boyut: m.boyut,
    sira: m.sira,
    slotId: m.slotId,
    kadraj: m.kadraj,
  }));

  assert.equal(medyaListesi.length, 10);
  const suzulmus = yayinlamaSlotMetinleriniSuz(sablon, {
    ...slotMetinleri,
    recipient_name: 'Olmamali',
  });
  assert.equal(suzulmus.recipient_name, undefined);

  const sunucuMetinKontrol = sunucuSlotMetinleriDogrula(
    SUNUCU_ACIK_SABLONLAR.find((s) => s.sablonId === sablon.sablonId),
    suzulmus
  );
  assert.equal(sunucuMetinKontrol.gecerli, true);
  assert.equal(
    sunucuSlotMedyalariDogrula(
      SUNUCU_ACIK_SABLONLAR.find((s) => s.sablonId === sablon.sablonId),
      medyaListesi
    ).gecerli,
    true
  );

  const baslatYanit = await siteYayinlaIstegiIsle(
    new Request('https://edge.test/fn', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.9' },
      body: JSON.stringify({
        islem: 'baslat',
        ozelGun: 'annelerGunu',
        tasarimTemasi: 'minimalist',
        sablonId: sablon.sablonId,
        sablonSurumu: sablon.surum,
        slotMetinleri: suzulmus,
        kisiselBilgiler: { hazirlayanAdi: 'Deniz' },
        ekBolumler: [],
        sifre: 'anneler-ozel-123',
        medyaListesi,
      }),
    }),
    { supabase }
  );
  assert.equal(baslatYanit.status, 201);
  const baslatGovde = await baslatYanit.json();
  const siteKaydi = siteler.find((s) => s.site_kodu === baslatGovde.siteKodu);
  const siteMedyalari = medyalar.filter((m) => m.site_id === siteKaydi.id);

  storageDosyalari.set(
    `hediye-medyalari/siteler/${siteKaydi.id}`,
    siteMedyalari.map((m) => ({
      name: m.dosya_yolu.split('/').pop(),
      metadata: { size: m.boyut, mimetype: m.mime_turu },
    }))
  );

  const tamamlaYanit = await siteYayinlaIstegiIsle(
    new Request('https://edge.test/fn', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.9' },
      body: JSON.stringify({
        islem: 'tamamla',
        siteKodu: baslatGovde.siteKodu,
        yayinlamaAnahtari: baslatGovde.yayinlamaAnahtari,
      }),
    }),
    { supabase }
  );
  assert.equal(tamamlaYanit.status, 200);

  const erisimYanit = await siteErisimIstegiIsle(
    new Request('https://edge.test/fn', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.9' },
      body: JSON.stringify({
        siteKodu: baslatGovde.siteKodu,
        sifre: 'anneler-ozel-123',
      }),
    }),
    { supabase }
  );
  assert.equal(erisimYanit.status, 200);
  const erisimGovde = await erisimYanit.json();
  const normalize = aliciVerisiNormalizeEt(erisimGovde, baslatGovde.siteKodu);
  const aliciCozum = aliciSablonunuCoz(normalize);

  assert.equal(aliciCozum.sablon.sablonId, 'anneler-minimalist-editoryal-v1');
  assert.equal(aliciCozum.sablon.duzen, 'minimalist_kanva');
  assert.equal(aliciCozum.slotMetinleri.poem, slotMetinleri.poem);
  assert.equal(aliciCozum.slotMedyalari.photo_4.kadraj.oran, '4/1');
  assert.equal(aliciCozum.slotMedyalari.photo_5.kadraj.oran, '3/2');
  assert.equal(aliciCozum.slotMedyalari.vertical_video_1.kadraj.oran, '3/4');
  assert.equal(aliciCozum.slotMedyalari.vertical_video_2.kadraj.oran, '3/4');
  assert.equal(aliciCozum.slotMedyalari.vertical_video_3.kadraj.oran, '4/5');
});

test('Faz 20 (7/7): Ozel gun degisimi ve diger temalarin izolasyonu korunur', () => {
  const dogumMin = sablonGetir('dogumGunu', 'minimalist');
  const tesekkurMin = sablonGetir('tesekkur', 'minimalist');
  const metinler = eksiksizMinimalistMetinler();
  const medyalar = eksiksizMinimalistMedyalar();

  // Minimalist icinde ozel gun degistirildiginde tum medya ve metinler eksiksiz tasinir
  const gecis = sablonIcerikUyumluluguAnalizEt({
    hedefSablon: tesekkurMin,
    slotMetinleri: metinler,
    slotMedyalari: medyalar,
  });
  assert.equal(gecis.eksikler.tamamMi, true);
  assert.equal(gecis.korunanKullanilmayanMetinler.length, 0);
  assert.equal(gecis.korunanKullanilmayanMedyalar.length, 0);
  assert.equal(
    ozetMedyaSayilariniHesapla({ sablon: dogumMin, slotMedyalari: medyalar }).videoSayisi,
    3
  );

  // Aktif Vintage ve diger temalarin acik sablonlari beklenen kimlikleri tasir
  assert.equal(sablonGetir('yildonumu', 'vintage').sablonId, 'yildonumu-vintage-arsiv-v2');
  assert.equal(sablonGetir('dogumGunu', 'eglenceli').sablonId, 'dogumgunu-eglenceli-kutlama-v2');
  assert.equal(sablonGetir('sevgililerGunu', 'romantik').sablonId, 'sevgililer-romantik-mektup-v2');
  assert.equal(sablonGetir('mezuniyet', 'editorial').sablonId, 'mezuniyet-editorial-basari-v1');
  assert.equal(sablonGetir('annelerGunu', 'romantik').sablonId, 'anneler-romantik-hatira-v2');

  // SlotId'li eski medyalar minimalist guncellemesinden sonra silinmeden eslenir
  const harita = medyalardanSlotHaritasiOlustur({
    sablon: tesekkurMin,
    fotograflar: [ornekFoto('a', '1.jpg'), ornekFoto('b', '2.jpg')],
    videolar: [ornekVideo('v', '1.mp4')],
  });
  assert.equal(harita.photo_1.id, 'a');
  assert.equal(harita.photo_2.id, 'b');
  assert.equal(harita.vertical_video_1.id, 'v');
  assert.equal(sablonEksikleriniBul(tesekkurMin, metinler, medyalar).tamamMi, true);
  assert.equal(fotografKadrajStiliAl({ odakX: 50, odakY: 50, yakinlastirma: 1.5, oran: '4/1' }).kutuStili.aspectRatio, '4 / 1');
});

test('Faz 20.1 (8/8): Tum 7 fotograf ve 3 video zorunludur; herhangi birinin eksikligi istemci ve sunucuda engellenir', async () => {
  const tumMedyalar = eksiksizMinimalistMedyalar();
  const tumMetinler = eksiksizMinimalistMetinler();
  const beklenenMedyaSlotlari = [
    'photo_1',
    'photo_2',
    'photo_3',
    'photo_4',
    'photo_5',
    'photo_6',
    'photo_7',
    'vertical_video_1',
    'vertical_video_2',
    'vertical_video_3',
  ];

  // Herhangi bir ozel gunde tekil medya eksigi hem istemcide hem sunucuda reddedilir
  for (const gun of olusturmaOzelGunleri) {
    const sablon = sablonGetir(gun.anahtar, 'minimalist');
    const sunucuSablon = SUNUCU_ACIK_SABLONLAR.find(
      (s) => s.sablonId === sablon.sablonId
    );
    assert.ok(sunucuSablon);

    const tamIstemci = sablonEksikleriniBul(sablon, tumMetinler, tumMedyalar);
    assert.equal(tamIstemci.tamamMi, true);
    assert.equal(tamIstemci.toplamZorunluSayisi, 14);
    assert.equal(tamIstemci.doluZorunluSayisi, 14);

    const tamMedyaListesi = yayinlamaMedyaOgeleriniHazirla({
      sablon,
      slotMedyalari: tumMedyalar,
    });
    assert.equal(tamMedyaListesi.length, 10);
    assert.equal(
      sunucuSlotMedyalariDogrula(sunucuSablon, tamMedyaListesi).gecerli,
      true
    );

    for (const eksikSlotId of beklenenMedyaSlotlari) {
      const eksikMedyalar = { ...tumMedyalar };
      delete eksikMedyalar[eksikSlotId];

      const eksikIstemci = sablonEksikleriniBul(
        sablon,
        tumMetinler,
        eksikMedyalar
      );
      assert.equal(eksikIstemci.tamamMi, false, `${gun.anahtar}: ${eksikSlotId}`);
      assert.ok(
        eksikIstemci.eksikZorunluSlotlar.some((e) => e.slotId === eksikSlotId),
        `${gun.anahtar} eksik slot raporlamali: ${eksikSlotId}`
      );

      // Yer tutucu gorunumu yuklenmis medya yerine gecmez
      const gorunum = sablonSlotGorunumleriniHazirla({
        sablon,
        slotMetinleri: tumMetinler,
        slotMedyalari: eksikMedyalar,
        eksikSlotlariGoster: true,
        dil: 'tr',
      });
      assert.equal(
        gorunum.slotHaritasi[eksikSlotId].durum,
        SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU
      );
      assert.equal(gorunum.slotHaritasi[eksikSlotId].hataDurumu, true);

      const sunucuKontrol = sunucuSlotMedyalariDogrula(
        sunucuSablon,
        yayinlamaMedyaOgeleriniHazirla({
          sablon,
          slotMedyalari: eksikMedyalar,
        })
      );
      assert.deepEqual(sunucuKontrol, {
        gecerli: false,
        hataKodu: 'EKSIK_ZORUNLU_ALAN',
      });
    }
  }

  // Edge Function endpoint seviyesinde videosuz veya tek videosu eksik istek 400 ile reddedilir
  const { supabase } = sahteSupabaseOlustur();
  const dogumMin = sablonGetir('dogumGunu', 'minimalist');
  const eksikVideoMedyalar = { ...tumMedyalar };
  delete eksikVideoMedyalar.vertical_video_2;

  const redYaniti = await siteYayinlaIstegiIsle(
    new Request('https://edge.test/fn', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '203.0.113.55',
      },
      body: JSON.stringify({
        islem: 'baslat',
        ozelGun: 'dogumGunu',
        tasarimTemasi: 'minimalist',
        sablonId: dogumMin.sablonId,
        sablonSurumu: dogumMin.surum,
        slotMetinleri: tumMetinler,
        kisiselBilgiler: { hazirlayanAdi: 'Deniz' },
        ekBolumler: [],
        sifre: 'test-sifre-201',
        medyaListesi: yayinlamaMedyaOgeleriniHazirla({
          sablon: dogumMin,
          slotMedyalari: eksikVideoMedyalar,
        }).map((m) => ({
          tur: m.tur,
          dosyaAdi: m.ad,
          mimeTuru: m.mimeTuru,
          boyut: m.boyut,
          sira: m.sira,
          slotId: m.slotId,
          kadraj: m.kadraj,
        })),
      }),
    }),
    { supabase }
  );
  assert.equal(redYaniti.status, 400);
  assert.equal((await redYaniti.json()).hataKodu, 'EKSIK_ZORUNLU_ALAN');

  // Diger temalar ve arsiv v1 sablonlarin opsiyonel video kurali degismez
  assert.equal(
    sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage')
      ?.slotlar.find((s) => s.slotId === 'horizontal_video_1')?.zorunluMu,
    false
  );
  assert.equal(
    sablonIdIleGetir('dogumgunu-eglenceli-kutlama-v1', 1, 'dogumGunu', 'eglenceli')
      .slotlar.find((s) => s.slotId === 'vertical_video_1')?.zorunluMu,
    false
  );
  assert.equal(
    sablonIdIleGetir('yildonumu-minimalist-editoryal-v1', 1, 'yildonumu', 'minimalist')
      ?.slotlar.find((s) => s.slotId === 'horizontal_video_1')?.zorunluMu,
    false
  );
  assert.equal(
    sablonIdIleGetir('dogumgunu-minimalist-editoryal-v1', 1, 'dogumGunu', 'minimalist')
      ?.slotlar.find((s) => s.slotId === 'vertical_video_1')?.zorunluMu,
    false
  );
});
