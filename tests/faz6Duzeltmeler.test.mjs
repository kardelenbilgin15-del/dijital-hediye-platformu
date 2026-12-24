import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  medyaSlotIdleriniGuncelle,
  tumMedyalariGetir,
} from '../src/veri/medyaDeposu.js';
import {
  SLOT_TURLERI,
  sablonEksikleriniBul,
  sablonGetir,
  sablonIdIleGetir,
} from '../src/veri/sablonTanimlari.js';
import {
  eskiMedyalariSablonaKaliciBagla,
  medyalardanSlotHaritasiOlustur,
  ozetMedyaSayilariniHesapla,
} from '../src/veri/slotTaslakYardimcilari.js';
import {
  eskiTarihiBicimle,
  ozelTarihSlotunuBicimle,
} from '../src/veri/tarihBicimleme.js';

function oku(goreceliYol) {
  return fs.readFileSync(path.resolve(process.cwd(), goreceliYol), 'utf8');
}

function sahteIndexedDbOrtamKur(baslangicKayitlari = []) {
  const kayitDeposu = new Map(
    baslangicKayitlari.map((k) => [k.id, structuredClone(k)])
  );

  function asenkronIstek(calistir) {
    const istek = {
      result: undefined,
      error: null,
      onsuccess: null,
      onerror: null,
    };
    queueMicrotask(() => {
      try {
        istek.result = calistir();
        istek.onsuccess?.();
      } catch (hata) {
        istek.error = hata;
        istek.onerror?.();
      }
    });
    return istek;
  }

  const sahteWindow = {
    indexedDB: {
      open() {
        const db = {
          objectStoreNames: { contains: () => true },
          close() {},
          transaction() {
            const tx = {
              oncomplete: null,
              onerror: null,
              onabort: null,
              objectStore() {
                return {
                  getAll() {
                    return asenkronIstek(() =>
                      Array.from(kayitDeposu.values()).map((k) => ({ ...k }))
                    );
                  },
                  get(id) {
                    return asenkronIstek(() => {
                      const bulunan = kayitDeposu.get(id);
                      return bulunan ? { ...bulunan } : undefined;
                    });
                  },
                  put(kayit) {
                    return asenkronIstek(() => {
                      kayitDeposu.set(kayit.id, { ...kayit });
                      return kayit.id;
                    });
                  },
                  delete(id) {
                    return asenkronIstek(() => {
                      kayitDeposu.delete(id);
                      return undefined;
                    });
                  },
                };
              },
            };
            setTimeout(() => tx.oncomplete?.(), 0);
            return tx;
          },
        };
        return asenkronIstek(() => db);
      },
    },
  };

  return { sahteWindow, kayitDeposu };
}

test('Faz 6 (1/7): Coklu slotId-siz eski fotograflar kalici slotId alir ve fazla foto tasma yaratmaz', () => {
  const sablon5 = sablonIdIleGetir(
    'dogumgunu-eglenceli-kutlama-v1',
    1,
    'dogumGunu',
    'eglenceli'
  );
  const eskiFotolar = Array.from({ length: 6 }, (_, i) => ({
    id: `eski-foto-${i + 1}`,
    ad: `ani-${i + 1}.jpg`,
    onizlemeUrl: `blob:ani-${i + 1}`,
  }));
  const eskiVideolar = [
    {
      id: 'eski-video-1',
      ad: 'klip.mp4',
      onizlemeUrl: 'blob:klip-1',
    },
  ];

  const sonuc = eskiMedyalariSablonaKaliciBagla({
    sablon: sablon5,
    fotograflar: eskiFotolar,
    videolar: eskiVideolar,
  });

  assert.equal(sonuc.degistiMi, true);
  assert.equal(sonuc.fotograflar.length, 6);
  assert.deepEqual(
    sonuc.fotograflar.slice(0, 5).map((f) => f.slotId),
    ['photo_1', 'photo_2', 'photo_3', 'photo_4', 'photo_5']
  );
  // 6. foto silinmez ama sigmadigi icin slotId almaz
  assert.equal(sonuc.fotograflar[5].slotId, undefined);
  assert.equal(sonuc.videolar[0].slotId, 'vertical_video_1');
  assert.equal(sonuc.guncellenenKayitlar.length, 6);
});

test('Faz 6 (2/7): Ilk veya orta eski foto silindiginde kalan fotograflar baska slotlara kaymaz', () => {
  const sablon8 = sablonGetir('yildonumu', 'minimalist');
  const eskiFotolar = [
    { id: 'f1', ad: '1.jpg', onizlemeUrl: 'blob:1' },
    { id: 'f2', ad: '2.jpg', onizlemeUrl: 'blob:2' },
    { id: 'f3', ad: '3.jpg', onizlemeUrl: 'blob:3' },
    { id: 'f4', ad: '4.jpg', onizlemeUrl: 'blob:4' },
  ];

  const bagli = eskiMedyalariSablonaKaliciBagla({
    sablon: sablon8,
    fotograflar: eskiFotolar,
    videolar: [],
  });

  // Ilk eslenen fotoyu (photo_1) sil
  const ilkSilindi = bagli.fotograflar.filter((f) => f.id !== 'f1');
  const haritaIlkSonrasi = medyalardanSlotHaritasiOlustur({
    sablon: sablon8,
    fotograflar: ilkSilindi,
    videolar: [],
  });

  assert.equal(haritaIlkSonrasi.photo_1, undefined);
  assert.equal(haritaIlkSonrasi.photo_2?.id, 'f2');
  assert.equal(haritaIlkSonrasi.photo_3?.id, 'f3');
  assert.equal(haritaIlkSonrasi.photo_4?.id, 'f4');

  // Orta fotoyu (photo_3) da sil; kalanlar yerini korur
  const ortaSilindi = ilkSilindi.filter((f) => f.id !== 'f3');
  const haritaOrtaSonrasi = medyalardanSlotHaritasiOlustur({
    sablon: sablon8,
    fotograflar: ortaSilindi,
    videolar: [],
  });

  assert.equal(haritaOrtaSonrasi.photo_1, undefined);
  assert.equal(haritaOrtaSonrasi.photo_2?.id, 'f2');
  assert.equal(haritaOrtaSonrasi.photo_3, undefined);
  assert.equal(haritaOrtaSonrasi.photo_4?.id, 'f4');

  // Tasima baglama tamamlandiktan sonra (atanmamislariEsle: false) fazla foto silinen slota sizmaz
  const tasmaHarita = medyalardanSlotHaritasiOlustur({
    sablon: sablon8,
    fotograflar: [
      ...ortaSilindi,
      { id: 'f-tasma', ad: 'tasma.jpg', onizlemeUrl: 'blob:tasma' },
    ],
    videolar: [],
    atanmamislariEsle: false,
  });
  assert.equal(tasmaHarita.photo_1, undefined);
  assert.equal(tasmaHarita.photo_3, undefined);
  assert.equal(tasmaHarita.photo_2?.id, 'f2');
});

test('Faz 6 (3/7): IndexedDB uzerinde eski slotId-siz kayitlara kalici slotId yazilir ve yeniden acilista korunur', async () => {
  const sablon = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');
  const blob1 = { size: 100, type: 'image/jpeg' };
  const blob2 = { size: 200, type: 'image/jpeg' };
  const blob3 = { size: 300, type: 'image/jpeg' };
  const korunanBlob = { size: 400, type: 'image/jpeg' };

  const { sahteWindow, kayitDeposu } = sahteIndexedDbOrtamKur([
    { id: 'f1', tur: 'fotograf', ad: '1.jpg', sira: 0, dosya: blob1 },
    { id: 'f2', tur: 'fotograf', ad: '2.jpg', sira: 1, dosya: blob2 },
    { id: 'f3', tur: 'fotograf', ad: '3.jpg', sira: 2, dosya: blob3 },
    {
      id: 'f-korunan',
      tur: 'fotograf',
      ad: '8.jpg',
      sira: 3,
      slotId: 'photo_8',
      dosya: korunanBlob,
    },
  ]);

  const oncekiWindow = globalThis.window;
  globalThis.window = sahteWindow;

  try {
    const baslangic = await tumMedyalariGetir();
    const bagli = eskiMedyalariSablonaKaliciBagla({
      sablon,
      fotograflar: baslangic,
      videolar: [],
    });

    await medyaSlotIdleriniGuncelle([
      ...bagli.guncellenenKayitlar,
      // Mevcut gecerli slotId uzerine yazmaya calisan istek yoksayilmali
      { id: 'f-korunan', slotId: 'photo_4' },
    ]);

    assert.equal(kayitDeposu.get('f1').slotId, 'photo_1');
    assert.equal(kayitDeposu.get('f2').slotId, 'photo_2');
    assert.equal(kayitDeposu.get('f3').slotId, 'photo_3');
    // Orijinal Blob ve mevcut korunan slotId bozulmaz
    assert.deepEqual(kayitDeposu.get('f1').dosya, blob1);
    assert.equal(kayitDeposu.get('f-korunan').slotId, 'photo_8');

    // Ilk foto silinip taslak yeniden acildiginda photo_1 bos, f2/f3 yerlerinde kalir
    kayitDeposu.delete('f1');
    const yenidenAcilan = await tumMedyalariGetir();
    const harita = medyalardanSlotHaritasiOlustur({
      sablon,
      fotograflar: yenidenAcilan,
      videolar: [],
    });

    assert.equal(harita.photo_1, undefined);
    assert.equal(harita.photo_2?.id, 'f2');
    assert.equal(harita.photo_3?.id, 'f3');
    assert.equal(harita.photo_8?.id, 'f-korunan');
  } finally {
    globalThis.window = oncekiWindow;
  }
});

test('Faz 6 (4/7): Eksik, yinelenen, yanlis turlu ve gecersiz slot atamalari guvenle yonetilir ve slotlu degisim bozulmaz', () => {
  const sablon = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');
  const karisikFotolar = [
    { id: 'ilk-p1', ad: 'ilk.jpg', slotId: 'photo_1', onizlemeUrl: 'blob:1' },
    // Yinelenen slotId
    { id: 'kopya-p1', ad: 'kopya.jpg', slotId: 'photo_1', onizlemeUrl: 'blob:dup' },
    // Bilinmeyen gecersiz slotId
    { id: 'gecersiz-slot', ad: 'yabanci.jpg', slotId: 'bilinmeyen_slot', onizlemeUrl: 'blob:bad' },
    // Yanlis turde slotId (video slotu fotografta)
    { id: 'yanlis-tur', ad: 'ters.jpg', slotId: 'horizontal_video_1', onizlemeUrl: 'blob:wrong' },
    // Bosluklu/eksik slotId -> bir sonraki uygun bos slot (photo_2) olmali
    { id: 'bosluklu', ad: 'bosluklu.jpg', slotId: '   ', onizlemeUrl: 'blob:space' },
    // Zaten slotlu foto
    { id: 'p3', ad: '3.jpg', slotId: 'photo_3', onizlemeUrl: 'blob:3' },
  ];

  const harita = medyalardanSlotHaritasiOlustur({
    sablon,
    fotograflar: karisikFotolar,
    videolar: [
      { id: 'yanlis-video', ad: 'v.mp4', slotId: 'photo_4', onizlemeUrl: 'blob:vw' },
    ],
  });

  assert.equal(harita.photo_1?.id, 'ilk-p1');
  assert.equal(harita.photo_2?.id, 'bosluklu');
  assert.equal(harita.photo_3?.id, 'p3');
  assert.equal(harita.photo_4, undefined);
  assert.equal(harita.bilinmeyen_slot, undefined);
  assert.equal(harita.horizontal_video_1, undefined);

  // Zaten slotlu photo_3 silindiginde diger slotlar etkilenmez
  const p3Silindi = karisikFotolar.filter((f) => f.id !== 'p3');
  const p3Sonrasi = medyalardanSlotHaritasiOlustur({
    sablon,
    fotograflar: p3Silindi,
    videolar: [],
  });
  assert.equal(p3Sonrasi.photo_1?.id, 'ilk-p1');
  assert.equal(p3Sonrasi.photo_2?.id, 'bosluklu');
  assert.equal(p3Sonrasi.photo_3, undefined);

  // Zaten slotlu photo_1 degistirildiginde diger slotlar yerini korur
  const p1Degisti = p3Sonrasi.photo_2
    ? [
        { id: 'yeni-p1', ad: 'yeni.jpg', slotId: 'photo_1', onizlemeUrl: 'blob:yeni' },
        ...p3Silindi.filter((f) => f.slotId !== 'photo_1'),
      ]
    : [];
  const degisimSonrasi = medyalardanSlotHaritasiOlustur({
    sablon,
    fotograflar: p1Degisti,
    videolar: [],
  });
  assert.equal(degisimSonrasi.photo_1?.id, 'yeni-p1');
  assert.equal(degisimSonrasi.photo_2?.id, 'bosluklu');
  assert.equal(
    sablonEksikleriniBul(sablon, {}, degisimSonrasi).eksikZorunluFotograflar.some(
      (s) => s.slotId === 'photo_3'
    ),
    true
  );

  // OlusturmaBaglami kaynak baglantilari dogrulanir
  const baglamKaynak = oku('src/baglam/OlusturmaBaglami.jsx');
  assert.ok(baglamKaynak.includes('eskiMedyalariSablonaKaliciBagla'));
  assert.ok(baglamKaynak.includes('medyaSlotIdleriniGuncelle'));
  assert.ok(baglamKaynak.includes('islendiEskiSablonMedyaAnahtariRef'));
});

test('Faz 6 (5/7): Fazla slotlu sablondan az slotlu sablona geciste ozet medya sayisi yalnizca aktif sablon slotlarini sayar', () => {
  const sablon8 = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');
  const sablon5 = sablonIdIleGetir(
    'dogumgunu-eglenceli-kutlama-v1',
    1,
    'dogumGunu',
    'eglenceli'
  );

  const tumFotolar = Array.from({ length: 8 }, (_, i) => ({
    id: `foto-${i + 1}`,
    ad: `${i + 1}.jpg`,
    slotId: `photo_${i + 1}`,
    tur: SLOT_TURLERI.FOTOGRAF,
  }));
  const videolar = [
    {
      id: 'yatay-v1',
      ad: 'yatay.mp4',
      slotId: 'horizontal_video_1',
      tur: SLOT_TURLERI.VIDEO,
    },
  ];

  // 8 slotlu sablonda: 8 foto + 1 video
  const harita8 = medyalardanSlotHaritasiOlustur({
    sablon: sablon8,
    fotograflar: tumFotolar,
    videolar,
  });
  const sayim8 = ozetMedyaSayilariniHesapla({
    sablon: sablon8,
    slotMedyalari: harita8,
    fotograflar: tumFotolar,
    videolar,
  });
  assert.deepEqual(sayim8, { fotografSayisi: 8, videoSayisi: 1 });

  // 5 foto + vertical_video_1 iceren sablona geciste:
  // photo_6..photo_8 ve horizontal_video_1 korunur ancak ozet sayisini sisirmez
  const harita5 = medyalardanSlotHaritasiOlustur({
    sablon: sablon5,
    fotograflar: tumFotolar,
    videolar,
  });
  assert.equal(harita5.photo_8?.id, 'foto-8');
  assert.equal(harita5.horizontal_video_1?.id, 'yatay-v1');

  const sayim5 = ozetMedyaSayilariniHesapla({
    sablon: sablon5,
    slotMedyalari: harita5,
    fotograflar: tumFotolar,
    videolar,
  });
  assert.deepEqual(sayim5, { fotografSayisi: 5, videoSayisi: 0 });

  // Legacy mod (sablon = null) eski ham sayim davranisini korur
  const eskiSayim = ozetMedyaSayilariniHesapla({
    sablon: null,
    slotMedyalari: {},
    fotograflar: tumFotolar,
    videolar,
  });
  assert.deepEqual(eskiSayim, { fotografSayisi: 8, videoSayisi: 1 });
});

test('Faz 6 (6/7): YayinlamaSayfasi ve GuvenlikSayfasi ortak ozet sayimi kullanir ve sablon modunda Site Basligi gostermez', () => {
  const yayinKaynak = oku('src/sayfalar/YayinlamaSayfasi.jsx');
  const guvenlikKaynak = oku('src/sayfalar/GuvenlikSayfasi.jsx');

  assert.ok(yayinKaynak.includes('ozetMedyaSayilariniHesapla'));
  assert.ok(guvenlikKaynak.includes('ozetMedyaSayilariniHesapla'));
  // YayinlamaSayfasi'nda eski Site Basligi satiri yalnizca legacy modda (!aktifSablon) render edilir
  assert.ok(yayinKaynak.includes('{!aktifSablon && ('));
  assert.ok(yayinKaynak.includes('metin.ozetBaslikEtiket'));
  // GuvenlikSayfasi sablon modunda kisiselBilgiler.siteBasligi kullanmaz, alici veya ozel gun gosterir
  assert.ok(guvenlikKaynak.includes('{aktifSablon ? ('));
  assert.ok(guvenlikKaynak.includes('slotMetinleri?.recipient_name'));
});

test('Faz 6 (7/7): Ozel tarih Turkce/Ingilizce bicimlenir, ham YYYY-MM-DD ve gecersiz tarih sizmaz, legacy davranis korunur', () => {
  // Gecerli tarihler
  assert.equal(ozelTarihSlotunuBicimle('2026-06-14', 'tr'), '14 Haziran 2026');
  assert.equal(ozelTarihSlotunuBicimle('2026-06-14', 'en'), 'June 14, 2026');
  assert.equal(ozelTarihSlotunuBicimle(' 2025-01-05 ', 'tr'), '5 Ocak 2025');

  // Bos veya tanimsiz tarihler
  assert.equal(ozelTarihSlotunuBicimle('', 'tr'), '');
  assert.equal(ozelTarihSlotunuBicimle('   ', 'tr'), '');
  assert.equal(ozelTarihSlotunuBicimle(null, 'tr'), '');
  assert.equal(ozelTarihSlotunuBicimle(undefined, 'en'), '');

  // Gecersiz veya takvim tasmali tarihler (asla ham YYYY-MM-DD veya tasmis tarih donmez)
  assert.equal(ozelTarihSlotunuBicimle('gecersiz-tarih', 'tr'), '');
  assert.equal(ozelTarihSlotunuBicimle('2026-13-01', 'tr'), '');
  assert.equal(ozelTarihSlotunuBicimle('2026-02-30', 'tr'), '');
  assert.equal(ozelTarihSlotunuBicimle('2026-04-31', 'tr'), '');
  assert.equal(ozelTarihSlotunuBicimle('14-06-2026', 'tr'), '');
  assert.equal(ozelTarihSlotunuBicimle('2026-06-14-ek', 'tr'), '');

  // Eski mod tarih bicimleme davranisi birebir korunur
  assert.equal(eskiTarihiBicimle('2026-06-14', 'tr'), '14 Haziran 2026');
  assert.equal(eskiTarihiBicimle('', 'tr'), '');
  assert.equal(eskiTarihiBicimle('14 Haziran 2026', 'tr'), '14 Haziran 2026');

  // Bilesen entegrasyonlari dogrulanir
  const minimalistKaynak = oku(
    'src/bilesenler/onizleme/MinimalistEditorialSite.jsx'
  );
  const vintageKaynak = oku(
    'src/bilesenler/onizleme/VintageEditorialSite.jsx'
  );
  const slotAlanKaynak = oku(
    'src/bilesenler/onizleme/SablonSlotAlanlari.jsx'
  );
  const kwsKaynak = oku('src/bilesenler/onizleme/KisiselWebSitesi.jsx');

  assert.ok(minimalistKaynak.includes('ozelTarihSlotunuBicimle'));
  assert.ok(minimalistKaynak.includes('bicimliOzelTarih'));
  assert.ok(!minimalistKaynak.includes('deger: tarihSlot.metinDegeri'));
  assert.ok(vintageKaynak.includes('ozelTarihSlotunuBicimle'));
  assert.ok(slotAlanKaynak.includes('ozelTarihSlotunuBicimle'));
  assert.ok(kwsKaynak.includes('eskiTarihiBicimle'));
});
