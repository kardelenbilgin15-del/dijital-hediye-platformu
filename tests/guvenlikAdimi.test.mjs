import assert from 'node:assert/strict';
import test from 'node:test';

import { metinler } from '../src/ceviriler/metinler.js';
import {
  MAKS_SIFRE_UZUNLUGU,
  MIN_SIFRE_UZUNLUGU,
  sifreKurallariniKontrolEt,
} from '../src/veri/sifreDogrulama.js';
import {
  MAKS_SIFRE_UZUNLUGU as SUNUCU_MAKS_SIFRE,
  MIN_SIFRE_UZUNLUGU as SUNUCU_MIN_SIFRE,
} from '../supabase/functions/_shared/guvenlik.ts';

test('Adim 4 sifre sabitleri sunucu kurallariyla birebir uyumludur', () => {
  assert.equal(MIN_SIFRE_UZUNLUGU, SUNUCU_MIN_SIFRE);
  assert.equal(MAKS_SIFRE_UZUNLUGU, SUNUCU_MAKS_SIFRE);
});

test('Adim 4 sifre kurallari: eksik, kisa, sadece bosluk, uzun ve eslesmeyen durumlar', () => {
  const bos = sifreKurallariniKontrolEt('', '');
  assert.equal(bos.gecerliMi, false);
  assert.equal(bos.hataAnahtari, 'uyariEksik');

  const kisa = sifreKurallariniKontrolEt('12345', '12345');
  assert.equal(kisa.gecerliMi, false);
  assert.equal(kisa.uzunlukGecerliMi, false);
  assert.equal(kisa.hataAnahtari, 'uyariEksik');

  const sadeceBosluk = sifreKurallariniKontrolEt('      ', '      ');
  assert.equal(sadeceBosluk.gecerliMi, false);
  assert.equal(sadeceBosluk.uzunlukGecerliMi, false);
  assert.equal(sadeceBosluk.hataAnahtari, 'uyariEksik');

  const tekrarBos = sifreKurallariniKontrolEt('gizli123', '');
  assert.equal(tekrarBos.gecerliMi, false);
  assert.equal(tekrarBos.uzunlukGecerliMi, true);
  assert.equal(tekrarBos.eslesiyorMu, false);
  assert.equal(tekrarBos.hataAnahtari, 'uyariEksik');

  const eslesmeyen = sifreKurallariniKontrolEt('gizli123', 'gizli124');
  assert.equal(eslesmeyen.gecerliMi, false);
  assert.equal(eslesmeyen.uzunlukGecerliMi, true);
  assert.equal(eslesmeyen.eslesiyorMu, false);
  assert.equal(eslesmeyen.hataAnahtari, 'uyariEslesmiyor');

  const cokUzun = sifreKurallariniKontrolEt(
    'a'.repeat(MAKS_SIFRE_UZUNLUGU + 1),
    'a'.repeat(MAKS_SIFRE_UZUNLUGU + 1)
  );
  assert.equal(cokUzun.gecerliMi, false);
  assert.equal(cokUzun.maksUzunlukGecerliMi, false);
  assert.equal(cokUzun.hataAnahtari, 'uyariCokUzun');

  const gecerli = sifreKurallariniKontrolEt('ozel-hediye-2026', 'ozel-hediye-2026');
  assert.equal(gecerli.gecerliMi, true);
  assert.equal(gecerli.uzunlukGecerliMi, true);
  assert.equal(gecerli.eslesiyorMu, true);
  assert.equal(gecerli.hataAnahtari, null);
});

test('Adim 4 TR ve EN cevirileri tum hata ve arayuz anahtarlarini icerir', () => {
  const gerekliAnahtarlar = [
    'sayfaBasligi',
    'etiket',
    'baslik',
    'aciklama',
    'sifreEtiketi',
    'sifreYerTutucu',
    'sifreTekrarEtiketi',
    'sifreTekrarYerTutucu',
    'sifreyiGoster',
    'sifreyiGizle',
    'kurallarBaslik',
    'kuralUzunluk',
    'kuralEslesme',
    'kuralHashNotu',
    'uyariEksik',
    'uyariCokUzun',
    'uyariEslesmiyor',
    'hazirBildirimi',
    'oncekiAdim',
    'devamEt',
  ];

  for (const dil of ['tr', 'en']) {
    const blok = metinler[dil].guvenlikAdimi;
    for (const anahtar of gerekliAnahtarlar) {
      assert.equal(typeof blok[anahtar], 'string', `${dil}.${anahtar} eksik`);
      assert.ok(blok[anahtar].length > 0, `${dil}.${anahtar} bos`);
    }
  }
});
