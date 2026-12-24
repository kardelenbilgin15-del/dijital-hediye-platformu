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
  ACIK_SABLON_HARITASI,
  sablonGetir,
  sablonIdIleGetir,
} from '../src/veri/sablonTanimlari.js';
import {
  yayinlamaMedyaOgeleriniHazirla,
  yayinlamaSlotMetinleriniSuz,
} from '../src/veri/yayinlamaServisi.js';
import { SUNUCU_ACIK_SABLONLAR } from '../supabase/functions/_shared/sablonDogrulama.ts';
import { siteErisimIstegiIsle } from '../supabase/functions/site-erisim/isleyici.ts';
import { siteYayinlaIstegiIsle } from '../supabase/functions/site-yayinla/isleyici.ts';

function sahteSupabaseOlustur() {
  const tablolar = {
    hediye_siteleri: [],
    hediye_medyalari: [],
    erisim_denemeleri: new Map(),
    yayinlama_denemeleri: new Map(),
  };
  const storageDosyalari = new Map();

  const tabloSorgusu = (tabloAdi) => {
    const durum = {
      islem: 'select',
      guncellemeVerisi: null,
      filtreler: [],
      siralama: null,
      eklenenler: null,
    };

    const eslesenSatirlar = () => {
      let liste = Array.from(tablolar[tabloAdi]);
      for (const f of durum.filtreler) {
        liste = liste.filter((satir) => satir[f.alan] === f.deger);
      }
      if (durum.siralama) {
        const { alan, artan } = durum.siralama;
        liste.sort((a, b) => (artan ? a[alan] - b[alan] : b[alan] - a[alan]));
      }
      return liste;
    };

    const calistir = async (tekilMod = null) => {
      if (tabloAdi === 'erisim_denemeleri' && durum.islem === 'delete') {
        for (const f of durum.filtreler) {
          if (f.alan === 'anahtar') tablolar.erisim_denemeleri.delete(f.deger);
        }
        return { data: null, error: null };
      }

      if (durum.islem === 'insert') {
        const yeniKayitlar = Array.isArray(durum.eklenenler)
          ? durum.eklenenler
          : [durum.eklenenler];
        const eklenen = [];
        for (const kayit of yeniKayitlar) {
          const tam = { id: kayit.id || crypto.randomUUID(), ...kayit };
          tablolar[tabloAdi].push(tam);
          eklenen.push({ ...tam });
        }
        if (tekilMod === 'single') return { data: eklenen[0] || null, error: null };
        return { data: eklenen, error: null };
      }

      if (durum.islem === 'update') {
        const guncellenenler = [];
        for (const satir of tablolar[tabloAdi]) {
          if (durum.filtreler.every((f) => satir[f.alan] === f.deger)) {
            Object.assign(satir, durum.guncellemeVerisi);
            guncellenenler.push({ ...satir });
          }
        }
        if (tekilMod === 'maybeSingle') {
          return { data: guncellenenler[0] || null, error: null };
        }
        return { data: guncellenenler, error: null };
      }

      const bulunan = eslesenSatirlar().map((s) => ({ ...s }));
      if (tekilMod === 'single') {
        return bulunan.length === 1
          ? { data: bulunan[0], error: null }
          : { data: null, error: { message: 'not single' } };
      }
      if (tekilMod === 'maybeSingle') {
        return { data: bulunan[0] || null, error: null };
      }
      return { data: bulunan, error: null };
    };

    const zincir = {
      select() {
        return zincir;
      },
      insert(veri) {
        durum.islem = 'insert';
        durum.eklenenler = veri;
        return zincir;
      },
      update(veri) {
        durum.islem = 'update';
        durum.guncellemeVerisi = veri;
        return zincir;
      },
      delete() {
        durum.islem = 'delete';
        return zincir;
      },
      eq(alan, deger) {
        durum.filtreler.push({ alan, deger });
        return zincir;
      },
      order(alan, { ascending = true } = {}) {
        durum.siralama = { alan, artan: ascending };
        return zincir;
      },
      single() {
        return calistir('single');
      },
      maybeSingle() {
        return calistir('maybeSingle');
      },
      then(resolve, reject) {
        return calistir(null).then(resolve, reject);
      },
    };
    return zincir;
  };

  return {
    tablolar,
    storageDosyalari,
    supabase: {
      async rpc(fn) {
        if (fn === 'yayinlama_hiz_siniri_kontrol') {
          return { data: [{ izinli_mi: true, kalan_saniye: 0, kalan_hak: 9 }], error: null };
        }
        if (fn === 'erisim_denemesi_rezerve_et') {
          return {
            data: [{ izinli_mi: true, kilitlendi_mi: false, kalan_saniye: 0, kalan_deneme: 4 }],
            error: null,
          };
        }
        return { data: null, error: { message: 'unknown rpc' } };
      },
      from: tabloSorgusu,
      storage: {
        from(bucket) {
          return {
            async createSignedUploadUrl(yol) {
              return {
                data: {
                  signedUrl: `https://storage.test/${bucket}/${yol}`,
                  token: 'tok',
                },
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
                  signedUrl: `https://signed.test/${yol}?sig=1`,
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

function postIstek(govde, ip = '198.51.100.10') {
  return new Request('https://edge.test/fn', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'cf-connecting-ip': ip,
    },
    body: JSON.stringify(govde),
  });
}

test('Faz 4: Istemci ve sunucu sablon kayitlari birebir uyumludur', () => {
  const istemciListe = Object.values(ACIK_SABLON_HARITASI);
  assert.equal(SUNUCU_ACIK_SABLONLAR.length, istemciListe.length);

  for (const istemciSablon of istemciListe) {
    const sunucuSablon = SUNUCU_ACIK_SABLONLAR.find(
      (s) => s.sablonId === istemciSablon.sablonId
    );
    assert.ok(sunucuSablon, `Sunucuda eksik sablon: ${istemciSablon.sablonId}`);
    assert.equal(sunucuSablon.surum, istemciSablon.surum);
    assert.equal(sunucuSablon.ozelGun, istemciSablon.ozelGun);
    assert.equal(sunucuSablon.tasarimTemasi, istemciSablon.tasarimTemasi);

    assert.deepEqual(
      sunucuSablon.slotlar.map((s) => [s.slotId, s.tur, s.zorunluMu, s.maksUzunluk, s.maksBoyut]),
      istemciSablon.slotlar.map((s) => [s.slotId, s.tur, s.zorunluMu, s.maksUzunluk, s.maksBoyut])
    );
  }
});

test('Faz 4: SQL migration ve schema yeni nullable sablon ve slot sutunlarini icerir', () => {
  const migrationSql = fs.readFileSync(
    path.resolve(
      process.cwd(),
      'supabase/migrations/202612180002_sablon_ve_slot_sistemi.sql'
    ),
    'utf8'
  );
  const schemaSql = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/schema.sql'),
    'utf8'
  );

  for (const sql of [migrationSql, schemaSql]) {
    assert.ok(sql.includes('sablon_id'));
    assert.ok(sql.includes('sablon_surumu'));
    assert.ok(sql.includes('slot_metinleri'));
    assert.ok(sql.includes('slot_id'));
    assert.ok(sql.includes('idx_hediye_medyalari_site_slot_id'));
  }

  for (const dil of ['tr', 'en']) {
    for (const kod of [
      'GECERSIZ_SABLON',
      'EKSIK_ZORUNLU_ALAN',
      'GECERSIZ_SLOT_MEDYASI',
      'SLOT_LIMIT_ASIMI',
    ]) {
      assert.ok(metinler[dil].yayinlamaAdimi.hatalar[kod].length > 0);
    }
  }
});

test('Faz 4: Uctan uca sablon yayinlama ve alici erisimi video kadraj dahil tum verileri korur', async () => {
  const { supabase, tablolar, storageDosyalari } = sahteSupabaseOlustur();
  const sablon = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');

  // Kullanici baska temadan kalan fazladan slot iceriklerine sahip olsa bile yayinlamaya yalnizca aktif sablon slotlari gider
  const tumMetinler = {
    recipient_name: 'Selin',
    sender_name: 'Mert',
    special_date: '2026-06-15',
    personal_paragraph: 'Birlikte harika yillar gecirdik.',
    poem: 'Dize bir\nDize iki',
    short_message: 'Baska temadan kalan metin',
  };
  const suzulmusMetinler = yayinlamaSlotMetinleriniSuz(sablon, tumMetinler);
  assert.equal(suzulmusMetinler.short_message, undefined);
  assert.equal(suzulmusMetinler.poem, 'Dize bir\nDize iki');

  const tumSlotMedyalari = {
    photo_1: { id: 'p1', tur: 'fotograf', ad: '1.jpg', mimeTuru: 'image/jpeg', boyut: 1000, kadraj: { odakX: 30, odakY: 20, yakinlastirma: 1.4, oran: '4/5' } },
    photo_2: { id: 'p2', tur: 'fotograf', ad: '2.jpg', mimeTuru: 'image/jpeg', boyut: 1000, kadraj: null },
    photo_3: { id: 'p3', tur: 'fotograf', ad: '3.jpg', mimeTuru: 'image/jpeg', boyut: 1000, kadraj: null },
    photo_4: { id: 'p4', tur: 'fotograf', ad: '4.jpg', mimeTuru: 'image/jpeg', boyut: 1000, kadraj: null },
    photo_5: { id: 'p5', tur: 'fotograf', ad: '5.jpg', mimeTuru: 'image/jpeg', boyut: 1000, kadraj: null },
    photo_6: { id: 'p6', tur: 'fotograf', ad: '6.jpg', mimeTuru: 'image/jpeg', boyut: 1000, kadraj: null },
    horizontal_video_1: {
      id: 'v1',
      tur: 'video',
      ad: 'ani.mp4',
      mimeTuru: 'video/mp4',
      boyut: 2048,
      kadraj: { odakX: 62, odakY: 38, yakinlastirma: 1.6, oran: '16/9' },
    },
    vertical_video_1: {
      id: 'v-baska-tema',
      tur: 'video',
      ad: 'dikey.mp4',
      mimeTuru: 'video/mp4',
      boyut: 2048,
      kadraj: null,
    },
  };

  const medyaOgeleri = yayinlamaMedyaOgeleriniHazirla({
    sablon,
    slotMedyalari: tumSlotMedyalari,
  });
  assert.equal(medyaOgeleri.some((m) => m.slotId === 'vertical_video_1'), false);

  const medyaListesi = medyaOgeleri.map((m) => ({
    tur: m.tur,
    dosyaAdi: m.ad,
    mimeTuru: m.mimeTuru,
    boyut: m.boyut,
    sira: m.sira,
    slotId: m.slotId,
    kadraj: m.kadraj,
  }));

  const baslatYanit = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'yildonumu',
      tasarimTemasi: 'vintage',
      sablonId: sablon.sablonId,
      sablonSurumu: sablon.surum,
      slotMetinleri: suzulmusMetinler,
      kisiselBilgiler: { aliciAdi: 'Selin', hazirlayanAdi: 'Mert' },
      ekBolumler: [],
      sifre: 'cok-gizli-sifre',
      medyaListesi,
    }),
    { supabase }
  );

  assert.equal(baslatYanit.status, 201);
  const baslatGovde = await baslatYanit.json();
  assert.equal(baslatGovde.yuklemeler.length, 7);

  // Storage'a yuklenen dosyalari simule et
  const siteKaydi = tablolar.hediye_siteleri[0];
  assert.equal(siteKaydi.sablon_id, 'yildonumu-vintage-arsiv-v1');
  assert.equal(siteKaydi.sablon_surumu, 1);
  assert.equal(siteKaydi.slot_metinleri.poem, 'Dize bir\nDize iki');

  const yuklenenDosyalar = tablolar.hediye_medyalari.map((m) => ({
    name: m.dosya_yolu.split('/').pop(),
    metadata: { size: m.boyut, mimetype: m.mime_turu },
  }));
  storageDosyalari.set(
    `hediye-medyalari/siteler/${siteKaydi.id}`,
    yuklenenDosyalar
  );

  const tamamlaYanit = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'tamamla',
      siteKodu: baslatGovde.siteKodu,
      yayinlamaAnahtari: baslatGovde.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(tamamlaYanit.status, 200);

  // Yanlis sifre ile alici erisimi reddedilir
  const yanlisErisim = await siteErisimIstegiIsle(
    postIstek({ siteKodu: baslatGovde.siteKodu, sifre: 'yanlis-sifre' }),
    { supabase }
  );
  assert.equal(yanlisErisim.status, 401);

  // Dogru sifre ile alici erisimi tum sablon/slot/video kadraj bilgilerini doner (sifre ozeti donmez)
  const dogruErisim = await siteErisimIstegiIsle(
    postIstek({ siteKodu: baslatGovde.siteKodu, sifre: 'cok-gizli-sifre' }),
    { supabase }
  );
  assert.equal(dogruErisim.status, 200);
  const erisimGovde = await dogruErisim.json();

  assert.equal(erisimGovde.site.sifre_ozeti, undefined);
  assert.equal(erisimGovde.site.sifre_tuzu, undefined);
  assert.equal(erisimGovde.site.sablonId, 'yildonumu-vintage-arsiv-v1');
  assert.equal(erisimGovde.site.sablonSurumu, 1);
  assert.equal(erisimGovde.site.slotMetinleri.poem, 'Dize bir\nDize iki');
  assert.equal(erisimGovde.fotograflar[0].slotId, 'photo_1');
  assert.deepEqual(erisimGovde.fotograflar[0].kadraj, {
    odakX: 30,
    odakY: 20,
    yakinlastirma: 1.4,
    oran: '4/5',
  });
  assert.equal(erisimGovde.videolar[0].slotId, 'horizontal_video_1');
  assert.deepEqual(erisimGovde.videolar[0].kadraj, {
    odakX: 62,
    odakY: 38,
    yakinlastirma: 1.6,
    oran: '16/9',
  });

  // Istemci alici normalizasyonu ve sablon cozumu
  const normalize = aliciVerisiNormalizeEt(erisimGovde, baslatGovde.siteKodu);
  const cozum = aliciSablonunuCoz(normalize);
  assert.equal(cozum.sablon.sablonId, 'yildonumu-vintage-arsiv-v1');
  assert.equal(cozum.slotMetinleri.poem, 'Dize bir\nDize iki');
  assert.equal(cozum.slotMedyalari.horizontal_video_1.kadraj.yakinlastirma, 1.6);
  assert.equal(cozum.slotMedyalari.photo_1.kadraj.oran, '4/5');
});

test('Faz 4: Sunucu gecersiz sablon, yanlis slot turu, cift slotId, eksik zorunlu alan ve limit asimlarini reddeder', async () => {
  const { supabase } = sahteSupabaseOlustur();

  const temelMedyalar = [1, 2, 3, 4].map((n, i) => ({
    tur: 'fotograf',
    dosyaAdi: `${n}.jpg`,
    mimeTuru: 'image/jpeg',
    boyut: 1000,
    sira: i,
    slotId: `photo_${n}`,
    kadraj: null,
  }));

  // 1. Yedek veya baska gune ait sablon kimligi reddedilir
  const yedekRed = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'eglenceli',
      sablonId: 'yedek-evrensel-v1',
      sablonSurumu: 1,
      slotMetinleri: { recipient_name: 'Can', sender_name: 'Ece', short_message: 'Mutlu yillar' },
      sifre: 'gizli-123',
      medyaListesi: temelMedyalar,
    }),
    { supabase }
  );
  assert.equal(yedekRed.status, 400);
  assert.equal((await yedekRed.json()).hataKodu, 'GECERSIZ_SABLON');

  const caprazSablonRed = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'eglenceli',
      sablonId: 'yildonumu-vintage-arsiv-v1',
      sablonSurumu: 1,
      slotMetinleri: { recipient_name: 'Can', sender_name: 'Ece', short_message: 'Mutlu yillar' },
      sifre: 'gizli-123',
      medyaListesi: temelMedyalar,
    }),
    { supabase }
  );
  assert.equal(caprazSablonRed.status, 400);
  assert.equal((await caprazSablonRed.json()).hataKodu, 'GECERSIZ_SABLON');

  // 2. Yanlis surum reddedilir
  const surumRed = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'eglenceli',
      sablonId: 'dogumgunu-eglenceli-kutlama-v1',
      sablonSurumu: 99,
      slotMetinleri: { recipient_name: 'Can', sender_name: 'Ece', short_message: 'Mutlu yillar' },
      sifre: 'gizli-123',
      medyaListesi: temelMedyalar,
    }),
    { supabase }
  );
  assert.equal(surumRed.status, 400);
  assert.equal((await surumRed.json()).hataKodu, 'GECERSIZ_SABLON');

  // 3. Zorunlu slot eksikse reddedilir
  const eksikRed = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'eglenceli',
      sablonId: 'dogumgunu-eglenceli-kutlama-v1',
      sablonSurumu: 1,
      slotMetinleri: { recipient_name: 'Can', sender_name: 'Ece' }, // short_message eksik!
      sifre: 'gizli-123',
      medyaListesi: temelMedyalar,
    }),
    { supabase }
  );
  assert.equal(eksikRed.status, 400);
  assert.equal((await eksikRed.json()).hataKodu, 'EKSIK_ZORUNLU_ALAN');

  // 4. Metin limiti asilirsa reddedilir
  const limitRed = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'eglenceli',
      sablonId: 'dogumgunu-eglenceli-kutlama-v1',
      sablonSurumu: 1,
      slotMetinleri: {
        recipient_name: 'Can',
        sender_name: 'Ece',
        short_message: 'a'.repeat(601),
      },
      sifre: 'gizli-123',
      medyaListesi: temelMedyalar,
    }),
    { supabase }
  );
  assert.equal(limitRed.status, 400);
  assert.equal((await limitRed.json()).hataKodu, 'SLOT_LIMIT_ASIMI');

  // 5. Video slotuna fotograf veya foto slotuna video reddedilir, cift slotId reddedilir
  const turRed = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'eglenceli',
      sablonId: 'dogumgunu-eglenceli-kutlama-v1',
      sablonSurumu: 1,
      slotMetinleri: { recipient_name: 'Can', sender_name: 'Ece', short_message: 'Selam' },
      sifre: 'gizli-123',
      medyaListesi: [
        ...temelMedyalar,
        {
          tur: 'fotograf',
          dosyaAdi: 'yanlis.jpg',
          mimeTuru: 'image/jpeg',
          boyut: 1000,
          sira: 4,
          slotId: 'vertical_video_1',
          kadraj: null,
        },
      ],
    }),
    { supabase }
  );
  assert.equal(turRed.status, 400);
  assert.equal((await turRed.json()).hataKodu, 'GECERSIZ_SLOT_MEDYASI');

  const ciftSlotRed = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'dogumGunu',
      tasarimTemasi: 'eglenceli',
      sablonId: 'dogumgunu-eglenceli-kutlama-v1',
      sablonSurumu: 1,
      slotMetinleri: { recipient_name: 'Can', sender_name: 'Ece', short_message: 'Selam' },
      sifre: 'gizli-123',
      medyaListesi: [
        ...temelMedyalar,
        { ...temelMedyalar[0], sira: 4 },
      ],
    }),
    { supabase }
  );
  assert.equal(ciftSlotRed.status, 400);
  assert.equal((await ciftSlotRed.json()).hataKodu, 'GECERSIZ_SLOT_MEDYASI');
});

test('Faz 4: Eski sablon metadatasi olmayan hediyeler exact legacy yolunu korur ve gecici sablonlar da kalici olur', async () => {
  const { supabase, tablolar, storageDosyalari } = sahteSupabaseOlustur();

  // 1. Legacy site (sablonId yok)
  const legacyBaslat = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'yildonumu',
      tasarimTemasi: 'vintage',
      kisiselBilgiler: { siteBasligi: 'Eski Siteler', mesaj: 'Eski mektup' },
      ekBolumler: [{ id: 'b1', baslik: 'Anilar', icerik: 'Detay' }],
      sifre: 'eski-sifre',
      medyaListesi: [],
    }),
    { supabase }
  );
  assert.equal(legacyBaslat.status, 201);
  const legacyKod = (await legacyBaslat.json()).siteKodu;

  const legacyErisim = await siteErisimIstegiIsle(
    postIstek({ siteKodu: legacyKod, sifre: 'eski-sifre' }),
    { supabase }
  );
  assert.equal(legacyErisim.status, 200);
  const legacyGovde = await legacyErisim.json();
  assert.equal(legacyGovde.site.sablonId, null);
  assert.equal(legacyGovde.site.slotMetinleri, null);

  const normalizeLegacy = aliciVerisiNormalizeEt(legacyGovde, legacyKod);
  const legacyCozum = aliciSablonunuCoz(normalizeLegacy);
  assert.equal(legacyCozum.sablon, null);
  assert.equal(normalizeLegacy.ekBolumler.length, 1);

  // 2. Gecici sablon (babalarGunu + editorial)
  const geciciSablon = sablonGetir('babalarGunu', 'editorial');
  const geciciBaslat = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'baslat',
      ozelGun: 'babalarGunu',
      tasarimTemasi: 'editorial',
      sablonId: geciciSablon.sablonId,
      sablonSurumu: geciciSablon.surum,
      slotMetinleri: {
        recipient_name: 'Baba',
        sender_name: 'Ali',
        personal_paragraph: 'Tesekkurler',
      },
      sifre: 'baba-sifre',
      medyaListesi: [
        {
          tur: 'fotograf',
          dosyaAdi: 'kapak.jpg',
          mimeTuru: 'image/jpeg',
          boyut: 1200,
          sira: 0,
          slotId: 'photo_1',
          kadraj: null,
        },
      ],
    }),
    { supabase }
  );
  assert.equal(geciciBaslat.status, 201);
  const geciciGovde = await geciciBaslat.json();
  const geciciKayit = tablolar.hediye_siteleri.find(
    (s) => s.site_kodu === geciciGovde.siteKodu
  );
  const geciciMedya = tablolar.hediye_medyalari.find(
    (m) => m.site_id === geciciKayit.id
  );
  storageDosyalari.set(`hediye-medyalari/siteler/${geciciKayit.id}`, [
    {
      name: geciciMedya.dosya_yolu.split('/').pop(),
      metadata: { size: 1200, mimetype: 'image/jpeg' },
    },
  ]);

  const geciciTamamla = await siteYayinlaIstegiIsle(
    postIstek({
      islem: 'tamamla',
      siteKodu: geciciGovde.siteKodu,
      yayinlamaAnahtari: geciciGovde.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(geciciTamamla.status, 200);

  const geciciErisim = await siteErisimIstegiIsle(
    postIstek({ siteKodu: geciciGovde.siteKodu, sifre: 'baba-sifre' }),
    { supabase }
  );
  const geciciAlici = aliciVerisiNormalizeEt(
    await geciciErisim.json(),
    geciciGovde.siteKodu
  );
  assert.equal(
    sablonIdIleGetir(
      geciciAlici.sablonId,
      geciciAlici.sablonSurumu,
      geciciAlici.ozelGun,
      geciciAlici.tasarimTemasi
    )?.sablonId,
    'gecici-babalarGunu-editorial-v1'
  );
  assert.equal(sablonIdIleGetir('yedek-evrensel-v1', 1), null);
});
