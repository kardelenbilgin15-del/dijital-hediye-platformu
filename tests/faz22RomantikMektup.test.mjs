import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  aliciSablonunuCoz,
  aliciVerisiNormalizeEt,
} from '../src/veri/aliciErisimYardimcilari.js';
import { olusturmaOzelGunleri } from '../src/veri/olusturmaVerisi.js';
import {
  SLOT_TURLERI,
  sablonEksikleriniBul,
  sablonGetir,
  sablonIdIleGetir,
} from '../src/veri/sablonTanimlari.js';
import {
  SLOT_GORUNUM_DURUMLARI,
  sablonSlotGorunumleriniHazirla,
} from '../src/veri/slotGosterimYardimcilari.js';
import { ozetMedyaSayilariniHesapla } from '../src/veri/slotTaslakYardimcilari.js';
import {
  yayinlamaMedyaOgeleriniHazirla,
  yayinlamaSlotMetinleriniSuz,
} from '../src/veri/yayinlamaServisi.js';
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

function sahteFoto(id, kadraj = null) {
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

function sahteVideo(id, kadraj = null) {
  return {
    id,
    ad: `${id}.mp4`,
    tur: SLOT_TURLERI.VIDEO,
    mimeTuru: 'video/mp4',
    boyut: 16384,
    onizlemeUrl: `blob:https://test.local/${id}`,
    kadraj,
  };
}

function eksiksizRomantikMetinler() {
  return {
    yazi_1: 'İlk fotoğrafımızın sıcak notu',
    yazi_2: 'İkinci polaroid anımız',
    yazi_3: 'Birlikte güldüğümüz o gün',
    yazi_4: 'Kalbimde saklı dördüncü kare',
    yazi_5: 'Seninle geçen her gün hayatımın en güzel sayfası oldu. İyi ki yollarımız kesişti ve nice yeni hatıralar biriktirdik.',
    yazi_6: 'Kardelen',
  };
}

function eksiksizRomantikMedyalar() {
  return {
    photo_1: sahteFoto('rf1', { odakX: 48, odakY: 42, yakinlastirma: 1.2, oran: '1/1' }),
    photo_2: sahteFoto('rf2'),
    photo_3: sahteFoto('rf3'),
    photo_4: sahteFoto('rf4'),
    photo_5: sahteFoto('rf5', { odakX: 55, odakY: 50, yakinlastirma: 1.1, oran: '16/9' }),
    vertical_video_1: sahteVideo('rv1', { odakX: 52, odakY: 46, yakinlastirma: 1.35, oran: '4/5' }),
  };
}

function sahteSupabaseOlustur() {
  const siteler = [];
  const medyalar = [];
  const storageDosyalari = new Map();
  let siteSayac = 0;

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
          return { data: [{ izinli_mi: true, kalan_deneme: 5, kalan_saniye: 0 }], error: null };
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
              id: s.id || `${tablo}-${++siteSayac}`,
              ...s,
            }));
            if (tablo === 'hediye_siteleri') siteler.push(...eklenenler);
            if (tablo === 'hediye_medyalari') medyalar.push(...eklenenler);
            return {
              select() {
                return { single: async () => ({ data: eklenenler[0], error: null }) };
              },
              then: (r) => r({ data: eklenenler, error: null }),
            };
          },
          select() { return zincir; },
          update(veri) { mod = 'update'; guncelleme = veri; return zincir; },
          delete() { return zincir; },
          eq(alan, deger) { filtreler.push([alan, deger]); return zincir; },
          order() { return zincir; },
          single() { tekli = true; return zincir; },
          maybeSingle() { tekli = true; return zincir; },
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
            async createSignedUploadUrl(dosyaYolu) {
              return { data: { signedUrl: `https://storage.local/${dosyaYolu}`, token: 'tok' }, error: null };
            },
            async list(klasor) {
              const ogeler = [...storageDosyalari.entries()]
                .filter(([yol]) => yol.startsWith(`${klasor}/`))
                .map(([yol, meta]) => ({ name: yol.split('/').pop(), metadata: meta }));
              return { data: ogeler, error: null };
            },
            async createSignedUrl(yol) {
              return { data: { signedUrl: `https://signed.local/${yol}` }, error: null };
            },
            async createSignedUrls(yollar) {
              return {
                data: (yollar || []).map((yol) => ({
                  path: yol,
                  signedUrl: `https://signed.local/${yol}`,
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

test('Faz 22 (1/6): 10 kanonik ozel gunun tamami Romantik Mektup sablonuna sahiptir ve eski v1 surumler arsivde korunur', () => {
  assert.equal(olusturmaOzelGunleri.length, 10);

  for (const gun of olusturmaOzelGunleri) {
    const sablon = sablonGetir(gun.anahtar, 'romantik');
    assert.equal(sablon.ozelGun, gun.anahtar);
    assert.equal(sablon.tasarimTemasi, 'romantik');
    assert.equal(sablon.tasarlandiMi, true);
    assert.equal(sablon.geciciMi, false);
    assert.equal(sablon.duzen, 'romantik_mektup');

    const sunucu = SUNUCU_ACIK_SABLONLAR.find(
      (s) => s.ozelGun === gun.anahtar && s.tasarimTemasi === 'romantik'
    );
    assert.ok(sunucu, `${gun.anahtar} sunucu romantik sablonu bulunamadi`);
    assert.equal(sunucu.sablonId, sablon.sablonId);
    assert.equal(sunucu.surum, sablon.surum);
  }

  assert.equal(sablonGetir('sevgililerGunu', 'romantik').sablonId, 'sevgililer-romantik-mektup-v2');
  assert.equal(sablonGetir('sevgililerGunu', 'romantik').surum, 2);
  assert.equal(sablonGetir('annelerGunu', 'romantik').sablonId, 'anneler-romantik-hatira-v2');
  assert.equal(sablonGetir('annelerGunu', 'romantik').surum, 2);

  // Arsiv v1 surumleri cozumlenebilir kalir
  assert.equal(
    sablonIdIleGetir('sevgililer-romantik-mektup-v1', 1, 'sevgililerGunu', 'romantik').sablonId,
    'sevgililer-romantik-mektup-v1'
  );
  assert.equal(
    sablonIdIleGetir('anneler-romantik-hatira-v1', 1, 'annelerGunu', 'romantik').sablonId,
    'anneler-romantik-hatira-v1'
  );
  assert.ok(SUNUCU_GECMIS_SABLONLAR.some((s) => s.sablonId === 'sevgililer-romantik-mektup-v1'));
  assert.ok(SUNUCU_GECMIS_SABLONLAR.some((s) => s.sablonId === 'anneler-romantik-hatira-v1'));
});

test('Faz 22 (2/6): Her Romantik sablon tam 12 zorunlu ogeden olusur; special_date veya ekstra isim alani icermez', () => {
  const beklenenSlotlar = [
    'vertical_video_1',
    'photo_1',
    'yazi_1',
    'photo_2',
    'yazi_2',
    'photo_3',
    'yazi_3',
    'photo_4',
    'yazi_4',
    'yazi_5',
    'photo_5',
    'yazi_6',
  ];

  const sablon = sablonGetir('dogumGunu', 'romantik');
  assert.deepEqual(
    sablon.slotlar.map((s) => s.slotId),
    beklenenSlotlar
  );
  assert.equal(sablon.slotlar.length, 12);
  assert.ok(sablon.slotlar.every((s) => s.zorunluMu === true));
  assert.ok(!beklenenSlotlar.includes('special_date'));
  assert.ok(!beklenenSlotlar.includes('recipient_name'));
  assert.ok(!beklenenSlotlar.includes('sender_name'));

  const metinler = eksiksizRomantikMetinler();
  const medyalar = eksiksizRomantikMedyalar();
  const tamSonuc = sablonEksikleriniBul(sablon, metinler, medyalar);
  assert.equal(tamSonuc.tamamMi, true);

  const sunucu = SUNUCU_ACIK_SABLONLAR.find((s) => s.sablonId === sablon.sablonId);
  assert.equal(sunucuSlotMetinleriDogrula(sunucu, metinler).gecerli, true);

  for (const tekilSlot of beklenenSlotlar) {
    const eksikMetin = { ...metinler };
    const eksikMedya = { ...medyalar };
    delete eksikMetin[tekilSlot];
    delete eksikMedya[tekilSlot];
    const sonuc = sablonEksikleriniBul(sablon, eksikMetin, eksikMedya);
    assert.equal(sonuc.tamamMi, false, `${tekilSlot} eksikken tamamMi=true dondu`);
    assert.equal(sonuc.eksikZorunluSlotlar[0].slotId, tekilSlot);
  }
});

test('Faz 22 (3/6): TR ve EN sabit zarf basliklari ile kapanis ifadeleri tum 10 ozel gun icin ozgun ve eksiksizdir', () => {
  const trBasliklar = new Set();
  const enBasliklar = new Set();

  for (const gun of olusturmaOzelGunleri) {
    const tr = metinler.tr.sonOnizleme.romantik.mektup.ozelGunBasliklari[gun.anahtar];
    const en = metinler.en.sonOnizleme.romantik.mektup.ozelGunBasliklari[gun.anahtar];
    assert.equal(typeof tr, 'string');
    assert.equal(typeof en, 'string');
    assert.ok(tr.trim().length > 0);
    assert.ok(en.trim().length > 0);
    trBasliklar.add(tr);
    enBasliklar.add(en);
  }

  assert.equal(trBasliklar.size, 10);
  assert.equal(enBasliklar.size, 10);
  assert.equal(metinler.tr.sonOnizleme.romantik.mektup.kapanisIfadesi, 'Seni çok seven');
  assert.equal(typeof metinler.en.sonOnizleme.romantik.mektup.kapanisIfadesi, 'string');
  assert.ok(metinler.en.sonOnizleme.romantik.mektup.kapanisIfadesi.length > 0);
});

test('Faz 22 (4/6): 6 gercek gorsel dosyasi diskte mevcuttur ve 5 bolumlu Polaroid katmanli JSX/CSS yapisi dogrudur', () => {
  const dir = path.resolve(process.cwd(), 'public/images/romantik');
  const diskDosyalari = fs.readdirSync(dir).filter((f) => f !== '.DS_Store');
  assert.equal(diskDosyalari.length, 6);

  const beklenenVarliklar = [
    'arkaplan 65 saydamlıkla kullandım.jpeg',
    'giriş yazısı yazılacak mektup.png',
    'kartpostal video konulacak.png',
    'cercevesoldakullanılacak.png',
    'cercevesagdakullanılacak.png',
    'yazı5 alanı kopyası.png',
  ];

  const jsx = oku('src/bilesenler/onizleme/RomanticEditorialSite.jsx');

  for (const dosyaAdi of beklenenVarliklar) {
    assert.ok(
      fs.existsSync(path.join(dir, dosyaAdi)),
      `Romantik varlik bulunamadi: ${dosyaAdi}`
    );
    assert.ok(
      jsx.includes(dosyaAdi),
      `RomanticEditorialSite.jsx icinde eksik varlik yolu: ${dosyaAdi}`
    );
  }
  const css = oku('src/bilesenler/onizleme/RomanticEditorialSite.css');
  const html = oku('index.html');
  const kws = oku('src/bilesenler/onizleme/KisiselWebSitesi.jsx');

  assert.ok(html.includes('Dancing+Script'));
  assert.ok(html.includes('Great+Vibes'));
  assert.ok(kws.includes("tema.anahtar === 'romantik' && sablon?.duzen === 'romantik_mektup'"));
  assert.ok(kws.includes('<RomanticEditorialSite'));

  // Katmanli Polaroid (z-index: 2 foto, z-index: 1 cerceve, z-index: 3 yazi) ve S-egrisi SVG
  assert.ok(css.includes('opacity: 0.65;'));
  assert.ok(css.includes('z-index: 2;'));
  assert.ok(css.includes('-6.14deg'));
  assert.ok(css.includes('6.35deg'));
  assert.ok(css.includes('#fbf7f2'));
  assert.ok(css.includes('min-height: 100vh;'));
  assert.ok(css.includes('.romantik-svg-ayirici'));
  assert.ok(css.includes('.romantik-svg-zaman-cizgisi'));
  assert.ok(css.includes('display: none;'));
  assert.ok(jsx.includes('romantik-anilar-akisi'));
  assert.ok(jsx.includes('romantik-svg-zaman-cizgisi'));
  assert.ok(jsx.includes('RomantikZamanCizgisi'));
  assert.ok(jsx.includes('#78263B'));
  assert.ok(jsx.includes('strokeWidth="4.5"'));
  assert.ok(!jsx.includes('RomantikSKivrimAyirici'));
  assert.ok(jsx.includes('romantik-svg-cizgi'));
  assert.ok(jsx.includes('<circle'));
  assert.ok(jsx.includes('romantik-mektup-cerceve'));

  const viteYapilandirma = oku('vite.config.js');
  assert.ok(viteYapilandirma.includes('unicodeStatikVarlikEklentisi'));
  assert.ok(viteYapilandirma.includes("normalize('NFC')"));
  assert.ok(jsx.includes(".normalize("));
});

test('Faz 22 (5/6): Romantik Mektup yayinlama, sunucu dogrulama ve alici cozumlemesi 12 slot ile kadraji korur', async () => {
  const { supabase, siteler, medyalar, storageDosyalari } = sahteSupabaseOlustur();
  const sablon = sablonGetir('yildonumu', 'romantik');
  const metinlerGirdi = eksiksizRomantikMetinler();
  const medyaGirdi = eksiksizRomantikMedyalar();

  const hazirMedyalar = yayinlamaMedyaOgeleriniHazirla({
    sablon,
    slotMedyalari: medyaGirdi,
  });
  const suzulmusMetinler = yayinlamaSlotMetinleriniSuz(sablon, metinlerGirdi);

  const sunucuSablon = SUNUCU_ACIK_SABLONLAR.find((s) => s.sablonId === sablon.sablonId);
  assert.equal(
    sunucuSlotMedyalariDogrula(
      sunucuSablon,
      hazirMedyalar.map((m) => ({
        tur: m.tur,
        mimeTuru: m.mimeTuru,
        boyut: m.boyut,
        slotId: m.slotId,
      }))
    ).gecerli,
    true
  );

  const baslatYanit = await siteYayinlaIstegiIsle(
    new Request('https://fn.local/site-yayinla', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        islem: 'baslat',
        ozelGun: 'yildonumu',
        tasarimTemasi: 'romantik',
        kisiselBilgiler: { aliciAdi: '', hazirlayanAdi: '', siteBasligi: '', ozelTarih: '', kisaAciklama: '', mesaj: '' },
        ekBolumler: [],
        sablonId: sablon.sablonId,
        sablonSurumu: sablon.surum,
        slotMetinleri: suzulmusMetinler,
        sifre: 'gucluSifre99',
        medyaListesi: hazirMedyalar.map((m) => ({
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

  assert.equal(baslatYanit.status, 201);
  const baslatVeri = await baslatYanit.json();
  for (const m of hazirMedyalar) {
    const yukleme = baslatVeri.yuklemeler.find((y) =>
      medyalar.some((k) => k.id === y.medyaId && k.slot_id === m.slotId)
    );
    storageDosyalari.set(yukleme.dosyaYolu, { size: m.boyut, mimetype: m.mimeTuru });
  }

  const tamamYanit = await siteYayinlaIstegiIsle(
    new Request('https://fn.local/site-yayinla', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        islem: 'tamamla',
        siteKodu: baslatVeri.siteKodu,
        yayinlamaAnahtari: baslatVeri.yayinlamaAnahtari,
      }),
    }),
    { supabase }
  );
  assert.equal(tamamYanit.status, 200);

  const erisimYanit = await siteErisimIstegiIsle(
    new Request('https://fn.local/site-erisim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteKodu: baslatVeri.siteKodu, sifre: 'gucluSifre99' }),
    }),
    { supabase }
  );
  assert.equal(erisimYanit.status, 200);

  const aliciVeri = aliciVerisiNormalizeEt(await erisimYanit.json());
  const cozumlenen = aliciSablonunuCoz(aliciVeri);
  assert.equal(cozumlenen.sablon.sablonId, sablon.sablonId);
  assert.equal(cozumlenen.slotMetinleri.yazi_5, metinlerGirdi.yazi_5);
  assert.equal(cozumlenen.slotMetinleri.yazi_6, 'Kardelen');
  assert.deepEqual(cozumlenen.slotMedyalari.vertical_video_1.kadraj, {
    odakX: 52,
    odakY: 46,
    yakinlastirma: 1.35,
    oran: '4/5',
  });
  assert.equal(siteler[0].sablon_id, 'yildonumu-romantik-mektup-v1');
});

test('Faz 22 (6/6): Arsiv v1 gorunumu, diger temalarin izolasyonu ve ozet sayaci korunur', () => {
  const arsivV1 = sablonIdIleGetir('sevgililer-romantik-mektup-v1', 1, 'sevgililerGunu', 'romantik');
  assert.equal(arsivV1.duzen, null);

  const v2 = sablonGetir('sevgililerGunu', 'romantik');
  const gorunum = sablonSlotGorunumleriniHazirla({
    sablon: v2,
    slotMetinleri: eksiksizRomantikMetinler(),
    slotMedyalari: eksiksizRomantikMedyalar(),
    eksikSlotlariGoster: true,
    dil: 'tr',
  });
  assert.equal(gorunum.slotHaritasi.yazi_6.durum, SLOT_GORUNUM_DURUMLARI.DOLU);

  const ozet = ozetMedyaSayilariniHesapla({
    sablon: v2,
    slotMedyalari: eksiksizRomantikMedyalar(),
  });
  assert.equal(ozet.fotografSayisi, 5);
  assert.equal(ozet.videoSayisi, 1);

  assert.equal(sablonGetir('dogumGunu', 'vintage').duzen, 'vintage_barok');
  assert.equal(sablonGetir('dogumGunu', 'minimalist').duzen, 'minimalist_kanva');
});
