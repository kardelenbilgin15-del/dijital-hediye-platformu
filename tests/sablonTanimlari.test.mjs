import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ACIK_SABLON_HARITASI,
  MEDYA_YONLERI,
  SABLON_DURUMLARI,
  SLOT_TURLERI,
  sablonEksikleriniBul,
  sablonGetir,
  sablonIdIleGetir,
  sablonIcerikUyumluluguAnalizEt,
  sablonMatrisiRaporla,
  slotDosyaKabulKontrolu,
  topluFotograflariSlotlaraAta,
  uygunBosFotografSlotunuBul,
} from '../src/veri/sablonTanimlari.js';

function sahteFotograf(id, ad = `${id}.jpg`, ekstra = {}) {
  return {
    id,
    ad,
    tur: SLOT_TURLERI.FOTOGRAF,
    mimeTuru: 'image/jpeg',
    boyut: 1024 * 400,
    onizlemeUrl: `blob:https://test.local/${id}`,
    ...ekstra,
  };
}

function sahteVideo(id, ad = `${id}.mp4`, ekstra = {}) {
  return {
    id,
    ad,
    tur: SLOT_TURLERI.VIDEO,
    mimeTuru: 'video/mp4',
    boyut: 1024 * 1024 * 4,
    onizlemeUrl: `blob:https://test.local/${id}`,
    ...ekstra,
  };
}

test('1. Acikca desteklenen tum ozel gun ve tema kombinasyonlari deterministik cozulur', () => {
  const acikSablonlar = Object.values(ACIK_SABLON_HARITASI);
  assert.ok(acikSablonlar.length >= 7);

  for (const beklenen of acikSablonlar) {
    const birinci = sablonGetir(beklenen.ozelGun, beklenen.tasarimTemasi);
    const ikinci = sablonGetir(beklenen.ozelGun, beklenen.tasarimTemasi);

    assert.equal(birinci, ikinci);
    assert.equal(birinci.sablonId, beklenen.sablonId);
    assert.equal(birinci.surum, beklenen.surum);
    assert.ok(Number.isInteger(birinci.surum) && birinci.surum >= 1);
    assert.equal(birinci.durum, SABLON_DURUMLARI.TASARLANDI);
    assert.equal(birinci.tasarlandiMi, true);
    assert.equal(birinci.geciciMi, false);
    assert.equal(birinci.yedekMi, false);
    assert.equal(birinci.gecerliKombinasyonMu, true);
  }
});

test('2. Desteklenmeyen/gecersiz ve henuz ozel tasarlanmamis kombinasyonlar acik strateji izler', () => {
  // Gecersiz ozel gun veya tema -> acik yedek sablon, baska bir sablonu sessizce donmez
  const gecersizGun = sablonGetir('olmayanGun', 'vintage');
  assert.equal(gecersizGun.sablonId, 'yedek-evrensel-v1');
  assert.equal(gecersizGun.durum, SABLON_DURUMLARI.YEDEK_VARSAYILAN);
  assert.equal(gecersizGun.yedekMi, true);
  assert.equal(gecersizGun.gecerliKombinasyonMu, false);
  assert.equal(gecersizGun.neden, 'GECERSIZ_OZEL_GUN');

  const gecersizTema = sablonGetir('yildonumu', 'neonTema');
  assert.equal(gecersizTema.sablonId, 'yedek-evrensel-v1');
  assert.equal(gecersizTema.yedekMi, true);
  assert.equal(gecersizTema.neden, 'GECERSIZ_TEMA');

  const eksikSecim = sablonGetir(null, null);
  assert.equal(eksikSecim.sablonId, 'yedek-evrensel-v1');
  assert.equal(eksikSecim.neden, 'EKSIK_SECIM');

  // Gecerli ancak henuz ozel tasarlanmamis kombinasyon -> kendi gecici sablonu (baska gunun sablonunu almaz)
  const gecici = sablonGetir('babalarGunu', 'editorial');
  assert.equal(gecici.sablonId, 'gecici-babalarGunu-editorial-v1');
  assert.equal(gecici.durum, SABLON_DURUMLARI.GECICI);
  assert.equal(gecici.geciciMi, true);
  assert.equal(gecici.tasarlandiMi, false);
  assert.equal(gecici.yedekMi, false);
  assert.equal(gecici.gecerliKombinasyonMu, true);

  const matris = sablonMatrisiRaporla();
  assert.equal(matris.toplamKombinasyon, 60);
  assert.equal(matris.tasarlananlar.length, Object.keys(ACIK_SABLON_HARITASI).length);
  assert.equal(
    matris.geciciler.length,
    60 - Object.keys(ACIK_SABLON_HARITASI).length
  );
});

test('3. Farkli sablonlar farkli slot gereksinimlerine, yonlere ve turlere sahiptir', () => {
  const yildonumuVintage = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');
  const dogumEglenceli = sablonIdIleGetir(
    'dogumgunu-eglenceli-kutlama-v1',
    1,
    'dogumGunu',
    'eglenceli'
  );
  const sevgililerRomantik = sablonIdIleGetir('sevgililer-romantik-mektup-v1', 1, 'sevgililerGunu', 'romantik');

  const vintageSlotIds = yildonumuVintage.slotlar.map((s) => s.slotId);
  const eglenceliSlotIds = dogumEglenceli.slotlar.map((s) => s.slotId);
  const romantikSlotIds = sevgililerRomantik.slotlar.map((s) => s.slotId);

  // Yildonumu / Vintage: 8 foto, 1 yatay video, 1 paragraf, 1 siir
  assert.equal(
    yildonumuVintage.slotlar.filter((s) => s.tur === SLOT_TURLERI.FOTOGRAF).length,
    8
  );
  assert.ok(vintageSlotIds.includes('horizontal_video_1'));
  assert.ok(!vintageSlotIds.includes('vertical_video_1'));
  assert.ok(vintageSlotIds.includes('personal_paragraph'));
  assert.ok(vintageSlotIds.includes('poem'));

  // Dogum Gunu / Eglenceli: 5 foto, 1 dikey video, kisa mesaj (siir yok)
  assert.equal(
    dogumEglenceli.slotlar.filter((s) => s.tur === SLOT_TURLERI.FOTOGRAF).length,
    5
  );
  assert.ok(eglenceliSlotIds.includes('vertical_video_1'));
  assert.ok(!eglenceliSlotIds.includes('horizontal_video_1'));
  assert.ok(eglenceliSlotIds.includes('short_message'));
  assert.ok(!eglenceliSlotIds.includes('poem'));

  // Sevgililer / Romantik: 6 foto, 2 paragraf, zorunlu siir (video yok)
  assert.equal(
    sevgililerRomantik.slotlar.filter((s) => s.tur === SLOT_TURLERI.FOTOGRAF).length,
    6
  );
  assert.ok(romantikSlotIds.includes('personal_paragraph'));
  assert.ok(romantikSlotIds.includes('personal_paragraph_2'));
  assert.ok(romantikSlotIds.includes('poem'));

  const yatayVideoSlot = yildonumuVintage.slotlar.find(
    (s) => s.slotId === 'horizontal_video_1'
  );
  assert.equal(yatayVideoSlot.beklenenYon, MEDYA_YONLERI.YATAY);
  assert.equal(yatayVideoSlot.hedefOran, '16/9');

  const dikeyVideoSlot = dogumEglenceli.slotlar.find(
    (s) => s.slotId === 'vertical_video_1'
  );
  assert.equal(dikeyVideoSlot.beklenenYon, MEDYA_YONLERI.DIKEY);
  assert.equal(dikeyVideoSlot.hedefOran, '4/5');
});

test('4-7. Zorunlu ve opsiyonel foto/video/metin slotlari tekil olarak dogrulanir', () => {
  const sablon = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');

  // Tum zorunlulari doldur, yalnizca photo_5 ve personal_paragraph bos kalsin; opsiyoneller bos
  const metinler = {
    recipient_name: 'Deniz',
    sender_name: 'Ege',
    // personal_paragraph eksik (zorunlu)
    // special_date ve poem opsiyonel -> eksik olsa da hata sayilmamali
  };
  const medyalar = {
    photo_1: sahteFotograf('p1'),
    photo_2: sahteFotograf('p2'),
    photo_3: sahteFotograf('p3'),
    photo_4: sahteFotograf('p4'),
    // photo_5 bilerek bos (zorunlu)
    photo_6: sahteFotograf('p6'),
    // photo_7, photo_8, horizontal_video_1 opsiyonel -> bos
  };

  const sonuc = sablonEksikleriniBul(sablon, metinler, medyalar);
  assert.equal(sonuc.tamamMi, false);

  assert.deepEqual(
    sonuc.eksikZorunluFotograflar.map((e) => e.slotId),
    ['photo_5']
  );
  assert.equal(sonuc.eksikZorunluFotograflar[0].eksikMesaji, 'Fotoğraf 5 eksik');

  assert.deepEqual(
    sonuc.eksikZorunluMetinler.map((e) => e.slotId),
    ['personal_paragraph']
  );
  assert.equal(
    sonuc.eksikZorunluMetinler[0].eksikMesaji,
    'Kişisel Paragraf eksik'
  );

  // Opsiyonel slotlar eksikOpsiyonelSlotlar icinde raporlanir ama tamamMi=true olmasini engellemez
  assert.deepEqual(
    sonuc.eksikOpsiyonelSlotlar.map((e) => e.slotId),
    ['special_date', 'photo_7', 'photo_8', 'horizontal_video_1', 'poem']
  );

  // Eksik zorunlular tamamlaninca opsiyoneller hala bosken tamamMi=true olmalidir
  const tamamSonuc = sablonEksikleriniBul(
    sablon,
    { ...metinler, personal_paragraph: 'Birlikte geçen yıllarımızın anısına.' },
    { ...medyalar, photo_5: sahteFotograf('p5') }
  );
  assert.equal(tamamSonuc.tamamMi, true);
  assert.equal(tamamSonuc.eksikZorunluSlotlar.length, 0);
  assert.equal(tamamSonuc.eksikOpsiyonelSlotlar.length, 5);

  // Zorunlu video veya zorunlu siir olan senaryolar tekil yakalanir
  const romantik = sablonIdIleGetir('sevgililer-romantik-mektup-v1', 1, 'sevgililerGunu', 'romantik');
  const romantikEksikler = sablonEksikleriniBul(
    romantik,
    {
      recipient_name: 'Aylin',
      sender_name: 'Kerem',
      personal_paragraph: 'Kalbimden satırlar',
      // poem zorunlu ve eksik!
    },
    {
      photo_1: sahteFotograf('r1'),
      photo_2: sahteFotograf('r2'),
      photo_3: sahteFotograf('r3'),
      photo_4: sahteFotograf('r4'),
    }
  );
  assert.equal(romantikEksikler.tamamMi, false);
  assert.deepEqual(
    romantikEksikler.eksikZorunluMetinler.map((e) => e.slotId),
    ['poem']
  );

  // Zorunlu video slotlu sentetik sablon ile video dogrulama kontrolu
  const zorunluVideoSablon = {
    sablonId: 'test-video-zorunlu-v1',
    slotlar: [
      {
        slotId: 'horizontal_video_1',
        tur: SLOT_TURLERI.VIDEO,
        baslik: 'Yatay Video',
        eksikMesaji: 'Yatay Video eksik',
        zorunluMu: true,
        sira: 1,
        konum: 'video',
      },
    ],
  };
  const videoEksik = sablonEksikleriniBul(zorunluVideoSablon, {}, {});
  assert.equal(videoEksik.tamamMi, false);
  assert.deepEqual(
    videoEksik.eksikZorunluVideolar.map((e) => e.slotId),
    ['horizontal_video_1']
  );

  const videoDolu = sablonEksikleriniBul(
    zorunluVideoSablon,
    {},
    { horizontal_video_1: sahteVideo('v1') }
  );
  assert.equal(videoDolu.tamamMi, true);
});

test('8-9. Sirali fotograf atamasi siradaki bos slota yerlestirir ve dolu slotlari asla ezmez', () => {
  const sablon = sablonIdIleGetir(
    'dogumgunu-eglenceli-kutlama-v1',
    1,
    'dogumGunu',
    'eglenceli'
  ); // 5 foto slotu (photo_1..photo_5)

  const baslangicMedyalari = {
    photo_1: sahteFotograf('mevcut-1'),
    photo_3: sahteFotograf('mevcut-3'),
    photo_2: null,
  };

  // Siradaki bos slot photo_2 olmalidir (photo_1 dolu, photo_2 null)
  const ilkBos = uygunBosFotografSlotunuBul(sablon, baslangicMedyalari);
  assert.equal(ilkBos.slotId, 'photo_2');

  const yuklenenler = [
    sahteFotograf('yeni-a'),
    sahteFotograf('yeni-b'),
    sahteFotograf('yeni-c'),
    sahteFotograf('artacak-d'),
  ];

  const sonuc = topluFotograflariSlotlaraAta({
    sablon,
    yeniFotograflar: yuklenenler,
    mevcutSlotMedyalari: baslangicMedyalari,
  });

  // Bos slotlar sirayla photo_2, photo_4, photo_5 olmali; mevcut photo_1 ve photo_3 korunmali
  assert.deepEqual(
    sonuc.atamalar.map((a) => [a.slotId, a.fotograf.id]),
    [
      ['photo_2', 'yeni-a'],
      ['photo_4', 'yeni-b'],
      ['photo_5', 'yeni-c'],
    ]
  );
  assert.equal(sonuc.guncelSlotMedyalari.photo_1.id, 'mevcut-1');
  assert.equal(sonuc.guncelSlotMedyalari.photo_3.id, 'mevcut-3');
  assert.equal(sonuc.yerlesmeyenFotograflar.length, 1);
  assert.equal(sonuc.yerlesmeyenFotograflar[0].fotograf.id, 'artacak-d');
  assert.equal(sonuc.yerlesmeyenFotograflar[0].neden, 'BOS_FOTOGRAF_SLOTU_YOK');

  // Boyut veya MIME uygunsuz dosya slota atanmaz
  const gecersizFoto = sahteFotograf('kotu', 'dokuman.pdf', {
    mimeTuru: 'application/pdf',
  });
  const fotoSlot = sablon.slotlar.find((s) => s.slotId === 'photo_1');
  assert.equal(
    slotDosyaKabulKontrolu(fotoSlot, gecersizFoto).hataKodu,
    'DESTEKLENMEYEN_DOSYA'
  );
});

test('10-11. Ortak semantik slotlar temalar arasi korunur, iliskisiz metin slotlari birbirine eslenmez', () => {
  const vintage = sablonIdIleGetir('yildonumu-vintage-arsiv-v1', 1, 'yildonumu', 'vintage');
  const minimalist = sablonGetir('yildonumu', 'minimalist');
  const eglenceli = sablonIdIleGetir(
    'dogumgunu-eglenceli-kutlama-v1',
    1,
    'dogumGunu',
    'eglenceli'
  );

  const kullaniciMetinleri = {
    recipient_name: 'Selin',
    sender_name: 'Mert',
    personal_paragraph: 'Birlikte harika anılar biriktirdik.',
    poem: 'Gökyüzü kadar geniş sevgimiz\nYıllara meydan okur ikimiz',
  };
  const kullaniciMedyalari = {
    photo_1: sahteFotograf('f1'),
    photo_2: sahteFotograf('f2'),
    photo_3: sahteFotograf('f3'),
    photo_7: sahteFotograf('f7'),
    horizontal_video_1: sahteVideo('hv1'),
  };

  // Vintage -> Minimalist gecisi: ortak slotlar (sender_name, personal_paragraph, poem, photo_1..3, photo_7)
  // dogrudan korunur; recipient_name ve horizontal_video_1 silinmeden korunanKullanilmayan listesinde kalir
  // ve asla vertical_video_1 veya baska turlere zorla donusturulmez.
  const minRapor = sablonIcerikUyumluluguAnalizEt({
    hedefSablon: minimalist,
    slotMetinleri: kullaniciMetinleri,
    slotMedyalari: kullaniciMedyalari,
  });

  assert.deepEqual(minRapor.kullanilanMetinSlotlari, [
    'sender_name',
    'personal_paragraph',
    'poem',
  ]);
  assert.deepEqual(minRapor.korunanKullanilmayanMetinler, ['recipient_name']);
  assert.deepEqual(minRapor.kullanilanMedyaSlotlari, [
    'photo_1',
    'photo_2',
    'photo_3',
    'photo_7',
  ]);
  assert.deepEqual(minRapor.korunanKullanilmayanMedyalar, ['horizontal_video_1']);
  assert.equal(minRapor.eksikler.tamamMi, false);
  assert.deepEqual(
    minRapor.eksikler.eksikZorunluMetinler.map((e) => e.slotId),
    ['personal_paragraph_2']
  );
  assert.deepEqual(
    minRapor.eksikler.eksikZorunluFotograflar.map((e) => e.slotId),
    ['photo_4', 'photo_5', 'photo_6']
  );

  // Vintage -> Eglenceli gecisi: poem veya personal_paragraph kesinlikle short_message slotuna zorla eslenmez!
  // horizontal_video_1 de vertical_video_1 slotuna zorla eslenmez!
  const eglenceliRapor = sablonIcerikUyumluluguAnalizEt({
    hedefSablon: eglenceli,
    slotMetinleri: kullaniciMetinleri,
    slotMedyalari: kullaniciMedyalari,
  });

  assert.deepEqual(eglenceliRapor.kullanilanMetinSlotlari, [
    'recipient_name',
    'sender_name',
  ]);
  assert.deepEqual(eglenceliRapor.korunanKullanilmayanMetinler, [
    'personal_paragraph',
    'poem',
  ]);
  assert.deepEqual(eglenceliRapor.korunanKullanilmayanMedyalar, [
    'photo_7',
    'horizontal_video_1',
  ]);
  assert.equal(eglenceliRapor.eksikler.tamamMi, false);
  assert.deepEqual(
    eglenceliRapor.eksikler.eksikZorunluMetinler.map((e) => e.slotId),
    ['short_message']
  );
  assert.deepEqual(
    eglenceliRapor.eksikler.eksikZorunluFotograflar.map((e) => e.slotId),
    ['photo_4']
  );

  // Kaynak veri nesnelerinin mutasyona ugramadigini dogrula
  assert.equal(
    kullaniciMetinleri.poem,
    'Gökyüzü kadar geniş sevgimiz\nYıllara meydan okur ikimiz'
  );
  assert.equal(vintage.sablonId, 'yildonumu-vintage-arsiv-v1');
});
