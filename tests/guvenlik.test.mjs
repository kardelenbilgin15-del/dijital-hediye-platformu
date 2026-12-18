import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  corsBasliklariGetir,
  GUVENILIR_IP_YOK_FALLBACK,
  guvenilirIpBilgisiAl,
  ipAdresiNormalizeEt,
  istemciIpAl,
  MAKS_FOTOGRAF_BOYUTU,
  MAKS_TOPLAM_MEDYA_BOYUTU,
  MAKS_VIDEO_BOYUTU,
  supabaseSunucuYapilandirmasiAl,
} from '../supabase/functions/_shared/guvenlik.ts';
import { siteErisimIstegiIsle } from '../supabase/functions/site-erisim/isleyici.ts';
import { siteYayinlaIstegiIsle } from '../supabase/functions/site-yayinla/isleyici.ts';

function sahteSupabaseOlustur() {
  const tablolar = {
    hediye_siteleri: [],
    hediye_medyalari: [],
    erisim_denemeleri: new Map(),
    yayinlama_denemeleri: new Map(),
  };

  // bucket yol haritası: `${bucket}/${klasor}` -> [{ name, metadata }]
  const storageDosyalari = new Map();
  let suAnMs = Date.now();
  let rpcKilit = Promise.resolve();

  const siraliCalistir = (fn) => {
    const sonuc = rpcKilit.then(fn, fn);
    rpcKilit = sonuc.catch(() => {});
    return sonuc;
  };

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
        liste.sort((a, b) =>
          artan ? a[alan] - b[alan] : b[alan] - a[alan]
        );
      }
      return liste;
    };

    const calistir = async (tekilMod = null) => {
      // Gerçek ağ/DB gecikmesini simüle ederek eşzamanlı yarış koşullarını sına
      await Promise.resolve();

      if (tabloAdi === 'erisim_denemeleri' && durum.islem === 'delete') {
        for (const f of durum.filtreler) {
          if (f.alan === 'anahtar') {
            tablolar.erisim_denemeleri.delete(f.deger);
          }
        }
        return { data: null, error: null };
      }

      if (durum.islem === 'insert') {
        const yeniKayitlar = Array.isArray(durum.eklenenler)
          ? durum.eklenenler
          : [durum.eklenenler];
        const eklenen = [];
        for (const kayit of yeniKayitlar) {
          if (tabloAdi === 'hediye_siteleri') {
            const cakisma = tablolar.hediye_siteleri.some(
              (s) => s.site_kodu === kayit.site_kodu
            );
            if (cakisma) {
              return { data: null, error: { code: '23505', message: 'unique' } };
            }
            const tam = { id: crypto.randomUUID(), ...kayit };
            tablolar.hediye_siteleri.push(tam);
            eklenen.push({ ...tam });
          } else {
            const tam = { id: kayit.id || crypto.randomUUID(), ...kayit };
            tablolar[tabloAdi].push(tam);
            eklenen.push({ ...tam });
          }
        }
        if (tekilMod === 'single') {
          return { data: eklenen[0] || null, error: null };
        }
        return { data: eklenen, error: null };
      }

      if (durum.islem === 'update') {
        const guncellenenler = [];
        for (const satir of tablolar[tabloAdi]) {
          const uygunMu = durum.filtreler.every(
            (f) => satir[f.alan] === f.deger
          );
          if (uygunMu) {
            Object.assign(satir, durum.guncellemeVerisi);
            guncellenenler.push({ ...satir });
          }
        }
        if (tekilMod === 'maybeSingle') {
          return { data: guncellenenler[0] || null, error: null };
        }
        return { data: guncellenenler, error: null };
      }

      if (durum.islem === 'delete') {
        tablolar[tabloAdi] = tablolar[tabloAdi].filter(
          (satir) => !durum.filtreler.every((f) => satir[f.alan] === f.deger)
        );
        return { data: null, error: null };
      }

      const bulunan = eslesenSatirlar().map((s) => ({ ...s }));
      if (tekilMod === 'single') {
        if (bulunan.length !== 1) {
          return { data: null, error: { message: 'not found' } };
        }
        return { data: bulunan[0], error: null };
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

  const supabase = {
    async rpc(fn, params = {}) {
      await Promise.resolve();
      return siraliCalistir(() => {
        if (fn === 'yayinlama_hiz_siniri_kontrol') {
          const anahtar = params.p_anahtar;
          const maks = Number(params.p_maks_istek || 10);
          const pencereMs = Number(params.p_pencere_saniye || 900) * 1000;
          const mevcut = tablolar.yayinlama_denemeleri.get(anahtar);

          if (!mevcut) {
            tablolar.yayinlama_denemeleri.set(anahtar, {
              anahtar,
              istek_sayisi: 1,
              pencere_baslangici: suAnMs,
              kilit_bitis: null,
            });
            return {
              data: [
                {
                  izinli_mi: true,
                  kalan_saniye: 0,
                  kalan_hak: maks - 1,
                  istek_sayisi: 1,
                },
              ],
              error: null,
            };
          }

          if (mevcut.kilit_bitis !== null && mevcut.kilit_bitis > suAnMs) {
            return {
              data: [
                {
                  izinli_mi: false,
                  kalan_saniye: Math.ceil((mevcut.kilit_bitis - suAnMs) / 1000),
                  kalan_hak: 0,
                  istek_sayisi: mevcut.istek_sayisi,
                },
              ],
              error: null,
            };
          }

          if (
            (mevcut.kilit_bitis !== null && mevcut.kilit_bitis <= suAnMs) ||
            suAnMs - mevcut.pencere_baslangici >= pencereMs
          ) {
            mevcut.istek_sayisi = 1;
            mevcut.pencere_baslangici = suAnMs;
            mevcut.kilit_bitis = null;
            return {
              data: [
                {
                  izinli_mi: true,
                  kalan_saniye: 0,
                  kalan_hak: maks - 1,
                  istek_sayisi: 1,
                },
              ],
              error: null,
            };
          }

          if (mevcut.istek_sayisi >= maks) {
            mevcut.kilit_bitis = mevcut.pencere_baslangici + pencereMs;
            return {
              data: [
                {
                  izinli_mi: false,
                  kalan_saniye: Math.ceil((mevcut.kilit_bitis - suAnMs) / 1000),
                  kalan_hak: 0,
                  istek_sayisi: mevcut.istek_sayisi,
                },
              ],
              error: null,
            };
          }

          mevcut.istek_sayisi += 1;
          return {
            data: [
              {
                izinli_mi: true,
                kalan_saniye: 0,
                kalan_hak: Math.max(0, maks - mevcut.istek_sayisi),
                istek_sayisi: mevcut.istek_sayisi,
              },
            ],
            error: null,
          };
        }

        if (fn === 'erisim_denemesi_rezerve_et') {
          const anahtar = params.p_anahtar;
          const maks = Number(params.p_maks_deneme || 5);
          const pencereMs = Number(params.p_pencere_saniye || 900) * 1000;
          const kilitMs = Number(params.p_kilit_saniye || 900) * 1000;
          let mevcut = tablolar.erisim_denemeleri.get(anahtar);

          if (
            !mevcut ||
            (mevcut.kilit_bitis !== null && mevcut.kilit_bitis <= suAnMs) ||
            suAnMs - mevcut.pencere_baslangici >= pencereMs
          ) {
            mevcut = {
              anahtar,
              basarisiz_sayisi: 1,
              pencere_baslangici: suAnMs,
              kilit_bitis: maks <= 1 ? suAnMs + kilitMs : null,
            };
            tablolar.erisim_denemeleri.set(anahtar, mevcut);
          } else if (
            (mevcut.kilit_bitis !== null && mevcut.kilit_bitis > suAnMs) ||
            mevcut.basarisiz_sayisi >= maks
          ) {
            mevcut.basarisiz_sayisi = maks + 1;
          } else {
            mevcut.basarisiz_sayisi += 1;
            if (mevcut.basarisiz_sayisi >= maks) {
              mevcut.kilit_bitis = suAnMs + kilitMs;
            }
          }

          const izinliMi = mevcut.basarisiz_sayisi <= maks;
          const kilitlendiMi =
            mevcut.kilit_bitis !== null && mevcut.kilit_bitis > suAnMs;
          return {
            data: [
              {
                izinli_mi: izinliMi,
                kilitlendi_mi: kilitlendiMi,
                kalan_saniye: kilitlendiMi
                  ? Math.ceil((mevcut.kilit_bitis - suAnMs) / 1000)
                  : 0,
                kalan_deneme: Math.max(0, maks - mevcut.basarisiz_sayisi),
                basarisiz_sayisi: Math.min(mevcut.basarisiz_sayisi, maks),
              },
            ],
            error: null,
          };
        }

        return { data: null, error: { message: `Bilinmeyen RPC: ${fn}` } };
      });
    },
    from: tabloSorgusu,
    storage: {
      from(bucket) {
        return {
          async createSignedUploadUrl(yol) {
            return {
              data: {
                signedUrl: `https://storage.test/${bucket}/${yol}?token=up`,
                token: 'up-token',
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
          async createSignedUrls(yollar, sureSn) {
            return {
              data: yollar.map((yol) => ({
                path: yol,
                signedUrl: `https://storage.test/${bucket}/${yol}?exp=${sureSn}`,
              })),
              error: null,
            };
          },
        };
      },
    },
  };

  return {
    supabase,
    tablolar,
    storageDosyalari,
    zamaniIlerletMs(ms) {
      suAnMs += ms;
    },
  };
}

function jsonIstek(govde, basliklar = {}) {
  return new Request('https://edge.test/functions/v1/test', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...basliklar,
    },
    body: JSON.stringify(govde),
  });
}

function gecerliBaslatGovdesi(ek = {}) {
  return {
    islem: 'baslat',
    ozelGun: 'dogumGunu',
    tasarimTemasi: 'minimalist',
    kisiselBilgiler: { aliciAdi: 'Ada', hazirlayanAdi: 'Can', mesaj: 'Mutlu yıllar' },
    ekBolumler: [],
    sifre: 'gizli-parola-123',
    medyaListesi: [],
    ...ek,
  };
}

test('1. IP tespiti: sahte X-Forwarded-For yoksayilir ve guvenilir baslik yoksa sabit fallback doner', () => {
  assert.equal(ipAdresiNormalizeEt('192.0.2.10'), '192.0.2.10');
  assert.equal(ipAdresiNormalizeEt('2001:0DB8::1'), '2001:db8::1');
  assert.equal(ipAdresiNormalizeEt('192.0.2.10, 10.0.0.1'), null);
  assert.equal(ipAdresiNormalizeEt('999.0.0.1'), null);

  const sahteXff = new Request('https://edge.test', {
    headers: {
      'x-forwarded-for': '198.51.100.99',
      'cf-connecting-ip': '203.0.113.5',
      'x-real-ip': '192.0.2.7',
    },
  });
  assert.equal(istemciIpAl(sahteXff), '203.0.113.5');
  assert.equal(guvenilirIpBilgisiAl(sahteXff).kaynak, 'cf-connecting-ip');

  const sadeceXReal = new Request('https://edge.test', {
    headers: {
      'x-forwarded-for': '198.51.100.99',
      'x-real-ip': '192.0.2.7',
    },
  });
  assert.equal(istemciIpAl(sadeceXReal), '192.0.2.7');
  assert.equal(guvenilirIpBilgisiAl(sadeceXReal).kaynak, 'x-real-ip');

  const basliksizA = new Request('https://edge.test', {
    headers: { 'x-forwarded-for': '1.2.3.4' },
  });
  const basliksizB = new Request('https://edge.test', {
    headers: { 'x-forwarded-for': '5.6.7.8' },
  });
  assert.equal(istemciIpAl(basliksizA), GUVENILIR_IP_YOK_FALLBACK);
  assert.equal(istemciIpAl(basliksizB), GUVENILIR_IP_YOK_FALLBACK);
  assert.equal(guvenilirIpBilgisiAl(basliksizA).guvenilirMi, false);
});

test('2. site-yayinla: eszamanli isteklerde 10 istek / 15 dk atomik rate limit ve IP hash saklama', async () => {
  const { supabase, tablolar, zamaniIlerletMs } = sahteSupabaseOlustur();

  // 15 eşzamanlı başlatma isteği gönder
  const yanitlar = await Promise.all(
    Array.from({ length: 15 }, (_, i) =>
      siteYayinlaIstegiIsle(
        jsonIstek(gecerliBaslatGovdesi(), {
          'cf-connecting-ip': '203.0.113.42',
          // Her istekte farklı sahte XFF göndermeye çalışsa bile aynı IP sayılmalı
          'x-forwarded-for': `198.51.100.${i + 1}`,
        }),
        { supabase }
      )
    )
  );

  const durumlar = yanitlar.map((y) => y.status);
  assert.equal(durumlar.filter((s) => s === 201).length, 10);
  assert.equal(durumlar.filter((s) => s === 429).length, 5);

  const engellenenGovde = await yanitlar
    .find((y) => y.status === 429)
    .json();
  assert.equal(engellenenGovde.hataKodu, 'COK_FAZLA_DENEME');
  assert.ok(engellenenGovde.kalanSaniye > 0);

  // Ham IP açık metin olarak saklanmamalı (64 karakterlik SHA-256 hex olmalı)
  const anahtarlar = Array.from(tablolar.yayinlama_denemeleri.keys());
  assert.equal(anahtarlar.length, 1);
  assert.match(anahtarlar[0], /^[0-9a-f]{64}$/);
  assert.ok(!anahtarlar[0].includes('203.0.113.42'));

  // Sahte XFF ile basliksiz istekler aynı fallback kovasında tutulur
  for (let i = 0; i < 10; i++) {
    const r = await siteYayinlaIstegiIsle(
      jsonIstek(gecerliBaslatGovdesi(), {
        'x-forwarded-for': `10.0.0.${i + 1}`,
      }),
      { supabase }
    );
    assert.equal(r.status, 201);
  }
  const onBirinci = await siteYayinlaIstegiIsle(
    jsonIstek(gecerliBaslatGovdesi(), { 'x-forwarded-for': '10.0.0.99' }),
    { supabase }
  );
  assert.equal(onBirinci.status, 429);

  // 15 dakika sonra kota yeniden açılır
  zamaniIlerletMs(15 * 60 * 1000 + 1000);
  const yenilenen = await siteYayinlaIstegiIsle(
    jsonIstek(gecerliBaslatGovdesi(), { 'cf-connecting-ip': '203.0.113.42' }),
    { supabase }
  );
  assert.equal(yenilenen.status, 201);
});

test('3. site-erisim: eszamanli hatali parola denemelerinde atomik 5 deneme / 15 dk siniri ve sahte XFF korumasi', async () => {
  const { supabase, tablolar, zamaniIlerletMs } = sahteSupabaseOlustur();

  const olusturma = await siteYayinlaIstegiIsle(
    jsonIstek(gecerliBaslatGovdesi(), { 'cf-connecting-ip': '203.0.113.10' }),
    { supabase }
  );
  const { siteKodu } = await olusturma.json();

  // Aynı anda 10 hatalı deneme gönder (her birinde farklı sahte XFF ile)
  const yanitlar = await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      siteErisimIstegiIsle(
        jsonIstek(
          { siteKodu, sifre: `yanlis-${i}` },
          {
            'cf-connecting-ip': '198.51.100.77',
            'x-forwarded-for': `172.16.0.${i + 1}`,
          }
        ),
        { supabase }
      )
    )
  );

  const durumlar = yanitlar.map((y) => y.status);
  // İlk 4 deneme 401 (kalanDeneme 4..1), 5. ve sonrası 429 (kilitlendi)
  assert.equal(durumlar.filter((s) => s === 401).length, 4);
  assert.equal(durumlar.filter((s) => s === 429).length, 6);

  // Ham IP açık saklanmamalı
  const anahtarlar = Array.from(tablolar.erisim_denemeleri.keys());
  assert.equal(anahtarlar.length, 1);
  assert.match(anahtarlar[0], /^[0-9a-f]{64}$/);
  assert.ok(!anahtarlar[0].includes('198.51.100.77'));

  // 15 dakika sonra doğru parola ile giriş başarılı olup deneme kaydını temizlemeli
  zamaniIlerletMs(15 * 60 * 1000 + 1000);
  const basarili = await siteErisimIstegiIsle(
    jsonIstek(
      { siteKodu, sifre: 'gizli-parola-123' },
      { 'cf-connecting-ip': '198.51.100.77' }
    ),
    { supabase }
  );
  assert.equal(basarili.status, 200);
  assert.equal(tablolar.erisim_denemeleri.size, 0);
});

test('4. tamamla: Storage gercek dosya boyutu, MIME turu, toplam 120 MB, eksik dosya ve metadata zorunlulugu', async () => {
  const { supabase, tablolar, storageDosyalari } = sahteSupabaseOlustur();

  const yayinBaslat = async (medyaListesi, ip = '203.0.113.20') => {
    const res = await siteYayinlaIstegiIsle(
      jsonIstek(gecerliBaslatGovdesi({ medyaListesi }), {
        'cf-connecting-ip': ip,
      }),
      { supabase }
    );
    return { res, govde: await res.json() };
  };

  // a) Eksik dosya reddi
  const { res: r1, govde: g1 } = await yayinBaslat([
    {
      tur: 'fotograf',
      dosyaAdi: 'ani.jpg',
      mimeTuru: 'image/jpeg',
      boyut: 1024,
      sira: 0,
    },
  ]);
  assert.equal(r1.status, 201);
  const site1 = tablolar.hediye_siteleri.find((s) => s.site_kodu === g1.siteKodu);
  const dosyaAdi1 = g1.yuklemeler[0].dosyaYolu.split('/').pop();

  const eksikYanit = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: g1.siteKodu,
      yayinlamaAnahtari: g1.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(eksikYanit.status, 400);
  assert.equal((await eksikYanit.json()).hataKodu, 'EKSIK_MEDYA_DOSYASI');

  // b) Metadata alınamıyorsa başarısız kabul et
  storageDosyalari.set(`hediye-medyalari/siteler/${site1.id}`, [
    { name: dosyaAdi1, metadata: null },
  ]);
  const metaYokYanit = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: g1.siteKodu,
      yayinlamaAnahtari: g1.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(metaYokYanit.status, 400);
  assert.equal((await metaYokYanit.json()).hataKodu, 'MEDYA_METADATA_DOGRULANAMADI');

  // c) Tekil dosya boyutu sınırı (fotoğraf > 10 MB)
  storageDosyalari.set(`hediye-medyalari/siteler/${site1.id}`, [
    {
      name: dosyaAdi1,
      metadata: { size: MAKS_FOTOGRAF_BOYUTU + 1, mimetype: 'image/jpeg' },
    },
  ]);
  const buyukFotoYanit = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: g1.siteKodu,
      yayinlamaAnahtari: g1.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(buyukFotoYanit.status, 400);
  assert.equal((await buyukFotoYanit.json()).hataKodu, 'DOSYA_BOYUTU_ASIMI');

  // d) Beyan edilen boyuttan farklı gerçek boyut (bait-and-switch)
  storageDosyalari.set(`hediye-medyalari/siteler/${site1.id}`, [
    { name: dosyaAdi1, metadata: { size: 4096, mimetype: 'image/jpeg' } },
  ]);
  const tutarsizBoyutYanit = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: g1.siteKodu,
      yayinlamaAnahtari: g1.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(tutarsizBoyutYanit.status, 400);
  assert.equal((await tutarsizBoyutYanit.json()).hataKodu, 'MEDYA_TUTARSIZLIGI');

  // e) Yanlış/desteklenmeyen MIME türü (fotoğraf yerine video/mp4 veya uyuşmayan image/png)
  storageDosyalari.set(`hediye-medyalari/siteler/${site1.id}`, [
    { name: dosyaAdi1, metadata: { size: 1024, mimetype: 'video/mp4' } },
  ]);
  const yanlisMimeYanit = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: g1.siteKodu,
      yayinlamaAnahtari: g1.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(yanlisMimeYanit.status, 400);
  assert.equal((await yanlisMimeYanit.json()).hataKodu, 'DESTEKLENMEYEN_DOSYA');

  storageDosyalari.set(`hediye-medyalari/siteler/${site1.id}`, [
    { name: dosyaAdi1, metadata: { size: 1024, mimetype: 'image/png' } },
  ]);
  const farkliMimeYanit = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: g1.siteKodu,
      yayinlamaAnahtari: g1.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(farkliMimeYanit.status, 400);
  assert.equal((await farkliMimeYanit.json()).hataKodu, 'MEDYA_TUTARSIZLIGI');

  // f) Doğru metadata ile tamamlama başarılı
  storageDosyalari.set(`hediye-medyalari/siteler/${site1.id}`, [
    { name: dosyaAdi1, metadata: { size: 1024, mimetype: 'image/jpeg' } },
  ]);
  const gecerliTamamla = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: g1.siteKodu,
      yayinlamaAnahtari: g1.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(gecerliTamamla.status, 200);
  assert.equal((await gecerliTamamla.json()).durum, 'yayinda');

  // g) Toplam 120 MB sınırı: baslat + tamamla katmanlarında reddedilmeli
  const { res: rAsim, govde: gAsim } = await yayinBaslat([
    {
      tur: 'video',
      dosyaAdi: 'v1.mp4',
      mimeTuru: 'video/mp4',
      boyut: 45 * 1024 * 1024,
      sira: 0,
    },
    {
      tur: 'video',
      dosyaAdi: 'v2.mp4',
      mimeTuru: 'video/mp4',
      boyut: 45 * 1024 * 1024,
      sira: 1,
    },
    {
      tur: 'video',
      dosyaAdi: 'v3.mp4',
      mimeTuru: 'video/mp4',
      boyut: 45 * 1024 * 1024,
      sira: 2,
    },
  ]);
  assert.equal(rAsim.status, 400);
  assert.equal(gAsim.hataKodu, 'TOPLAM_BOYUT_ASIMI');

  // Ayrıca DB kayıtları 120 MB altında görünse bile Storage toplamı 120 MB'ı aşarsa tamamla reddeder
  const { res: r2, govde: g2 } = await yayinBaslat([
    {
      tur: 'video',
      dosyaAdi: 'v1.mp4',
      mimeTuru: 'video/mp4',
      boyut: MAKS_VIDEO_BOYUTU,
      sira: 0,
    },
    {
      tur: 'video',
      dosyaAdi: 'v2.mp4',
      mimeTuru: 'video/mp4',
      boyut: MAKS_VIDEO_BOYUTU,
      sira: 1,
    },
    {
      tur: 'video',
      dosyaAdi: 'v3.mp4',
      mimeTuru: 'video/mp4',
      boyut: 20 * 1024 * 1024,
      sira: 2,
    },
  ]);
  assert.equal(r2.status, 201);
  const site2 = tablolar.hediye_siteleri.find((s) => s.site_kodu === g2.siteKodu);
  // Veritabanında 3. videonun boyutu sınır aşacak şekilde değiştirilmiş senaryo
  const m3 = tablolar.hediye_medyalari.find(
    (m) => m.site_id === site2.id && m.sira === 2
  );
  m3.boyut = 21 * 1024 * 1024;
  assert.ok(
    MAKS_VIDEO_BOYUTU * 2 + m3.boyut > MAKS_TOPLAM_MEDYA_BOYUTU
  );
  storageDosyalari.set(
    `hediye-medyalari/siteler/${site2.id}`,
    g2.yuklemeler.map((u, idx) => ({
      name: u.dosyaYolu.split('/').pop(),
      metadata: {
        size: idx < 2 ? MAKS_VIDEO_BOYUTU : 21 * 1024 * 1024,
        mimetype: 'video/mp4',
      },
    }))
  );
  const toplamAsimTamamla = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: g2.siteKodu,
      yayinlamaAnahtari: g2.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(toplamAsimTamamla.status, 400);
  assert.equal((await toplamAsimTamamla.json()).hataKodu, 'TOPLAM_BOYUT_ASIMI');
});

test('5. Medyasiz yayinlama anahtar uretmez/saklamaz ve tekrar tamamla reddedilir', async () => {
  const { supabase, tablolar, storageDosyalari } = sahteSupabaseOlustur();

  // Medyasız yayınlama
  const medyasizRes = await siteYayinlaIstegiIsle(
    jsonIstek(gecerliBaslatGovdesi({ medyaListesi: [] }), {
      'cf-connecting-ip': '203.0.113.88',
    }),
    { supabase }
  );
  assert.equal(medyasizRes.status, 201);
  const medyasizGovde = await medyasizRes.json();
  assert.equal(medyasizGovde.durum, 'yayinda');
  assert.equal(medyasizGovde.yayinlamaAnahtari, null);
  assert.deepEqual(medyasizGovde.yuklemeler, []);

  const medyasizKayit = tablolar.hediye_siteleri.find(
    (s) => s.site_kodu === medyasizGovde.siteKodu
  );
  assert.equal(medyasizKayit.yayinlama_anahtari_ozeti, null);
  assert.equal(medyasizKayit.durum, 'yayinda');

  // Medyasız siteye tamamla çağrısı reddedilmeli
  const medyasizTamamla = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: medyasizGovde.siteKodu,
      yayinlamaAnahtari: 'rastgele-anahtar',
    }),
    { supabase }
  );
  assert.equal(medyasizTamamla.status, 404);
  assert.equal((await medyasizTamamla.json()).hataKodu, 'SITE_BULUNAMADI');

  // Medyalı yayınlama + eşzamanlı çift tamamla: yalnızca 1 tanesi 200, diğeri 404 almalı
  const medyaliRes = await siteYayinlaIstegiIsle(
    jsonIstek(
      gecerliBaslatGovdesi({
        medyaListesi: [
          {
            tur: 'fotograf',
            dosyaAdi: 'kapak.jpg',
            mimeTuru: 'image/jpeg',
            boyut: 2048,
            sira: 0,
          },
        ],
      }),
      { 'cf-connecting-ip': '203.0.113.88' }
    ),
    { supabase }
  );
  const medyaliGovde = await medyaliRes.json();
  const medyaliSite = tablolar.hediye_siteleri.find(
    (s) => s.site_kodu === medyaliGovde.siteKodu
  );
  storageDosyalari.set(`hediye-medyalari/siteler/${medyaliSite.id}`, [
    {
      name: medyaliGovde.yuklemeler[0].dosyaYolu.split('/').pop(),
      metadata: { size: 2048, mimetype: 'image/jpeg' },
    },
  ]);

  const [t1, t2] = await Promise.all([
    siteYayinlaIstegiIsle(
      jsonIstek({
        islem: 'tamamla',
        siteKodu: medyaliGovde.siteKodu,
        yayinlamaAnahtari: medyaliGovde.yayinlamaAnahtari,
      }),
      { supabase }
    ),
    siteYayinlaIstegiIsle(
      jsonIstek({
        islem: 'tamamla',
        siteKodu: medyaliGovde.siteKodu,
        yayinlamaAnahtari: medyaliGovde.yayinlamaAnahtari,
      }),
      { supabase }
    ),
  ]);

  const tamamlaDurumlari = [t1.status, t2.status].sort();
  assert.deepEqual(tamamlaDurumlari, [200, 404]);

  // Yayınlandıktan sonra tekrar tamamla isteği 404 döndürmeli
  const ucuncuTamamla = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: medyaliGovde.siteKodu,
      yayinlamaAnahtari: medyaliGovde.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(ucuncuTamamla.status, 404);
  assert.equal((await ucuncuTamamla.json()).hataKodu, 'SITE_BULUNAMADI');
});

test('6. TR/EN hata anahtarlari ve CORS basliklari tutarli', () => {
  const yayinlamaKodlari = [
    'COK_FAZLA_DENEME',
    'HIZ_SINIRI_DOGRULAMA_HATASI',
    'MEDYA_METADATA_DOGRULANAMADI',
    'MEDYA_TUTARSIZLIGI',
    'EKSIK_MEDYA_DOSYASI',
    'DOSYA_BOYUTU_ASIMI',
    'TOPLAM_BOYUT_ASIMI',
    'DESTEKLENMEYEN_DOSYA',
  ];
  for (const kod of yayinlamaKodlari) {
    assert.equal(typeof metinler.tr.yayinlamaAdimi.hatalar[kod], 'string');
    assert.equal(typeof metinler.en.yayinlamaAdimi.hatalar[kod], 'string');
  }

  for (const kod of ['COK_FAZLA_DENEME', 'HIZ_SINIRI_DOGRULAMA_HATASI']) {
    assert.equal(typeof metinler.tr.ozelSayfaGiris.hatalar[kod], 'string');
    assert.equal(typeof metinler.en.ozelSayfaGiris.hatalar[kod], 'string');
  }

  const ornekIstek = new Request('https://edge.test', {
    headers: { origin: 'https://ornek.example' },
  });
  const cors = corsBasliklariGetir(ornekIstek);
  assert.equal(cors['Access-Control-Allow-Origin'], undefined);
});

test('7. site-yayinla: ;codecs=... iceren MIME turleri baslat ve tamamla asamalarinda ayni sekilde normalize edilir', async () => {
  const { supabase, tablolar, storageDosyalari } = sahteSupabaseOlustur();

  const baslatRes = await siteYayinlaIstegiIsle(
    jsonIstek(
      gecerliBaslatGovdesi({
        medyaListesi: [
          {
            tur: 'video',
            dosyaAdi: 'ani.webm',
            mimeTuru: 'video/webm;codecs=vp8',
            boyut: 4096,
            sira: 0,
          },
        ],
      }),
      { 'cf-connecting-ip': '203.0.113.99' }
    ),
    { supabase }
  );
  assert.equal(baslatRes.status, 201);
  const baslatGovde = await baslatRes.json();

  const site = tablolar.hediye_siteleri.find(
    (s) => s.site_kodu === baslatGovde.siteKodu
  );
  const medyaKaydi = tablolar.hediye_medyalari.find((m) => m.site_id === site.id);
  assert.equal(medyaKaydi.mime_turu, 'video/webm');

  storageDosyalari.set(`hediye-medyalari/siteler/${site.id}`, [
    {
      name: baslatGovde.yuklemeler[0].dosyaYolu.split('/').pop(),
      metadata: { size: 4096, mimetype: 'video/webm;codecs=vp8' },
    },
  ]);

  const tamamlaRes = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: baslatGovde.siteKodu,
      yayinlamaAnahtari: baslatGovde.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(tamamlaRes.status, 200);
  const tamamlaGovde = await tamamlaRes.json();
  assert.equal(tamamlaGovde.durum, 'yayinda');
});

test('8. SQL dosyalari RLS, service_role tablo CRUD yetkileri ve SECURITY DEFINER RPC izolasyonunu icerir', () => {
  const sqlDosyalari = [
    'supabase/schema.sql',
    'supabase/migrations/202612170001_guvenlik_ve_rate_limit.sql',
  ];

  for (const goreliYol of sqlDosyalari) {
    const icerik = fs
      .readFileSync(path.resolve(process.cwd(), goreliYol), 'utf8')
      .toLowerCase();

    for (const tablo of [
      'public.hediye_siteleri',
      'public.hediye_medyalari',
      'public.erisim_denemeleri',
      'public.yayinlama_denemeleri',
    ]) {
      assert.ok(
        icerik.includes(`alter table ${tablo} enable row level security`),
        `${goreliYol}: ${tablo} RLS eksik`
      );
      assert.ok(
        icerik.includes(`revoke all on table ${tablo} from public, anon, authenticated`),
        `${goreliYol}: ${tablo} revoke eksik`
      );
      assert.ok(
        icerik.includes(tablo) &&
          icerik.includes('grant select, insert, update, delete on table') &&
          icerik.includes('to service_role'),
        `${goreliYol}: ${tablo} service_role CRUD grant eksik`
      );
    }

    assert.ok(icerik.includes('security definer'), `${goreliYol}: security definer eksik`);
    assert.ok(
      icerik.includes('set search_path = public, pg_temp'),
      `${goreliYol}: search_path eksik`
    );
    assert.ok(
      icerik.includes('grant execute on function public.yayinlama_hiz_siniri_kontrol'),
      `${goreliYol}: yayinlama_hiz_siniri_kontrol grant eksik`
    );
    assert.ok(
      icerik.includes('grant execute on function public.erisim_denemesi_rezerve_et'),
      `${goreliYol}: erisim_denemesi_rezerve_et grant eksik`
    );
  }
});

test('9. Edge Function sunucu yapilandirmasi SUPABASE_SECRET_KEYS.default onceligi, legacy fallback ve guvenli hata yonetimi uygular', () => {
  const ortamdan = (degerler) => (anahtar) => degerler[anahtar];

  // a) Hem SUPABASE_SECRET_KEYS.default hem legacy anahtar varsa daima yeni anahtar secilir
  assert.deepEqual(
    supabaseSunucuYapilandirmasiAl(
      ortamdan({
        SUPABASE_URL: 'https://ornek.supabase.co',
        SUPABASE_SECRET_KEYS: JSON.stringify({ default: 'sb_secret_ornek_yeni' }),
        SUPABASE_SERVICE_ROLE_KEY: 'legacy-jwt-ornek',
      })
    ),
    {
      url: 'https://ornek.supabase.co',
      key: 'sb_secret_ornek_yeni',
    }
  );

  // b) Yalnizca SUPABASE_SECRET_KEYS.default tanimliysa calisir
  assert.deepEqual(
    supabaseSunucuYapilandirmasiAl(
      ortamdan({
        SUPABASE_URL: 'https://ornek.supabase.co',
        SUPABASE_SECRET_KEYS: JSON.stringify({ default: '  sb_secret_tekil  ' }),
      })
    ),
    {
      url: 'https://ornek.supabase.co',
      key: 'sb_secret_tekil',
    }
  );

  // c) Yalnizca SUPABASE_SECRET_KEYS hic tanimli degilse legacy fallback calisir
  assert.deepEqual(
    supabaseSunucuYapilandirmasiAl(
      ortamdan({
        SUPABASE_URL: 'https://ornek.supabase.co',
        SUPABASE_SERVICE_ROLE_KEY: 'legacy-jwt-ornek',
      })
    ),
    {
      url: 'https://ornek.supabase.co',
      key: 'legacy-jwt-ornek',
    }
  );

  // d) SUPABASE_SECRET_KEYS tanimliysa bos/eksik/gecersiz default veya bozuk JSON durumunda fallback yapilmaz (null doner)
  for (const gecersizSecretKeys of [
    '',
    '   ',
    '{}',
    JSON.stringify({ ozel: 'sb_secret_baska' }),
    JSON.stringify({ default: '' }),
    JSON.stringify({ default: '   ' }),
    JSON.stringify({ default: 123 }),
    '{gecersiz-json',
    'null',
    '[]',
    '"metin"',
    '123',
  ]) {
    assert.equal(
      supabaseSunucuYapilandirmasiAl(
        ortamdan({
          SUPABASE_URL: 'https://ornek.supabase.co',
          SUPABASE_SECRET_KEYS: gecersizSecretKeys,
          SUPABASE_SERVICE_ROLE_KEY: 'legacy-jwt-ornek',
        })
      ),
      null
    );
  }

  // e) SUPABASE_URL veya her iki anahtar da eksikse null doner
  assert.equal(
    supabaseSunucuYapilandirmasiAl(
      ortamdan({
        SUPABASE_SECRET_KEYS: JSON.stringify({ default: 'sb_secret_ornek' }),
      })
    ),
    null
  );
  assert.equal(
    supabaseSunucuYapilandirmasiAl(
      ortamdan({
        SUPABASE_URL: 'https://ornek.supabase.co',
      })
    ),
    null
  );

  // f) Her iki Edge Function giris noktasi ortak yardimciyi kullanir, secret loglamaz ve verify_jwt = false korunur
  for (const dosya of [
    'supabase/functions/site-yayinla/index.ts',
    'supabase/functions/site-erisim/index.ts',
  ]) {
    const icerik = fs.readFileSync(path.resolve(process.cwd(), dosya), 'utf8');
    assert.ok(icerik.includes('supabaseSunucuYapilandirmasiAl()'), `${dosya}: yardimci eksik`);
    assert.ok(icerik.includes('SUNUCU_YAPILANDIRMA_HATASI'), `${dosya}: hata kodu eksik`);
    assert.equal(icerik.includes('SUPABASE_SERVICE_ROLE_KEY'), false, `${dosya}: dogrudan legacy okuma kalmamali`);
    assert.equal(icerik.includes('console.'), false, `${dosya}: console log icermemeli`);
  }

  const configIcerik = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/config.toml'),
    'utf8'
  );
  assert.match(configIcerik, /\[functions\.site-yayinla\]\s+verify_jwt\s*=\s*false/);
  assert.match(configIcerik, /\[functions\.site-erisim\]\s+verify_jwt\s*=\s*false/);
});

test('10. site-yayinla ve site-erisim fotograf kadraj bilgisini temizleyip kalici olarak korur', async () => {
  const { supabase, tablolar, storageDosyalari } = sahteSupabaseOlustur();

  const baslatRes = await siteYayinlaIstegiIsle(
    jsonIstek(
      gecerliBaslatGovdesi({
        medyaListesi: [
          {
            tur: 'fotograf',
            dosyaAdi: 'kadraj.jpg',
            mimeTuru: 'image/jpeg',
            boyut: 2048,
            sira: 0,
            kadraj: {
              odakX: 120,
              odakY: 30,
              yakinlastirma: 1.75,
              oran: '4/5',
              zararliAlan: '<script>',
            },
          },
          {
            tur: 'fotograf',
            dosyaAdi: 'varsayilan.jpg',
            mimeTuru: 'image/jpeg',
            boyut: 2048,
            sira: 1,
            kadraj: {
              odakX: 50,
              odakY: 50,
              yakinlastirma: 1,
              oran: 'otomatik',
            },
          },
        ],
      }),
      { 'cf-connecting-ip': '203.0.113.55' }
    ),
    { supabase }
  );
  assert.equal(baslatRes.status, 201);
  const baslatGovde = await baslatRes.json();

  const site = tablolar.hediye_siteleri.find(
    (s) => s.site_kodu === baslatGovde.siteKodu
  );
  storageDosyalari.set(
    `hediye-medyalari/siteler/${site.id}`,
    baslatGovde.yuklemeler.map((u) => ({
      name: u.dosyaYolu.split('/').pop(),
      metadata: { size: 2048, mimetype: 'image/jpeg' },
    }))
  );

  const tamamlaRes = await siteYayinlaIstegiIsle(
    jsonIstek({
      islem: 'tamamla',
      siteKodu: baslatGovde.siteKodu,
      yayinlamaAnahtari: baslatGovde.yayinlamaAnahtari,
    }),
    { supabase }
  );
  assert.equal(tamamlaRes.status, 200);

  const erisimRes = await siteErisimIstegiIsle(
    jsonIstek(
      { siteKodu: baslatGovde.siteKodu, sifre: 'gizli-parola-123' },
      { 'cf-connecting-ip': '203.0.113.55' }
    ),
    { supabase }
  );
  assert.equal(erisimRes.status, 200);
  const erisimGovde = await erisimRes.json();

  assert.deepEqual(erisimGovde.fotograflar[0].kadraj, {
    odakX: 100,
    odakY: 30,
    yakinlastirma: 1.75,
    oran: '4/5',
  });
  assert.equal(erisimGovde.fotograflar[1].kadraj, null);
});
