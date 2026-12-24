export const VARSAYILAN_KADRAJ = Object.freeze({
  odakX: 50,
  odakY: 50,
  yakinlastirma: 1,
  oran: 'otomatik',
});

export const SERBEST_KADRAJ_ORANLARI = Object.freeze([
  'otomatik',
  '4/3',
  '16/9',
  '4/5',
  '1/1',
]);

export const IZINLI_KADRAJ_ORANLARI = Object.freeze([
  'otomatik',
  '4/3',
  '16/9',
  '4/5',
  '1/1',
  '3/4',
  '3/2',
  '2/3',
  '4/1',
]);

export const MIN_KADRAJ_YAKINLASTIRMA = 1;
export const MAKS_KADRAJ_YAKINLASTIRMA = 3;

function sayiSinirla(deger, min, maks, varsayilan) {
  if (typeof deger !== 'number' || !Number.isFinite(deger)) {
    return varsayilan;
  }
  return Math.min(maks, Math.max(min, Math.round(deger * 100) / 100));
}

/**
 * Ham kadraj nesnesini güvenli aralıklara indirger.
 * Geçersizse veya tamamen varsayılan değerlere eşitse null döner.
 */
export function fotografKadrajNormalizeEt(ham) {
  if (!ham || typeof ham !== 'object' || Array.isArray(ham)) {
    return null;
  }

  const odakX = sayiSinirla(ham.odakX, 0, 100, VARSAYILAN_KADRAJ.odakX);
  const odakY = sayiSinirla(ham.odakY, 0, 100, VARSAYILAN_KADRAJ.odakY);
  const yakinlastirma = sayiSinirla(
    ham.yakinlastirma,
    MIN_KADRAJ_YAKINLASTIRMA,
    MAKS_KADRAJ_YAKINLASTIRMA,
    VARSAYILAN_KADRAJ.yakinlastirma
  );
  const oran =
    typeof ham.oran === 'string' && IZINLI_KADRAJ_ORANLARI.includes(ham.oran)
      ? ham.oran
      : VARSAYILAN_KADRAJ.oran;

  if (
    odakX === VARSAYILAN_KADRAJ.odakX &&
    odakY === VARSAYILAN_KADRAJ.odakY &&
    yakinlastirma === VARSAYILAN_KADRAJ.yakinlastirma &&
    oran === VARSAYILAN_KADRAJ.oran
  ) {
    return null;
  }

  return { odakX, odakY, yakinlastirma, oran };
}

export function ozelKadrajVarMi(kadraj) {
  return Boolean(fotografKadrajNormalizeEt(kadraj));
}

export function kadrajOranCssDegeri(oran) {
  const harita = {
    '4/3': '4 / 3',
    '16/9': '16 / 9',
    '4/5': '4 / 5',
    '1/1': '1 / 1',
    '3/4': '3 / 4',
    '3/2': '3 / 2',
    '2/3': '2 / 3',
    '4/1': '4 / 1',
  };
  return harita[oran] || null;
}

/**
 * Ham kadraj nesnesini fotoğraf veya video için normalize eder.
 * `sabitOran` verildiğinde ve kullanıcı oran seçmediyse slot oranını baz alır.
 */
export function medyaKadrajNormalizeEt(ham, { sabitOran = null } = {}) {
  const normalize = fotografKadrajNormalizeEt(ham);
  if (!normalize) {
    return null;
  }
  if (sabitOran && IZINLI_KADRAJ_ORANLARI.includes(sabitOran)) {
    return {
      ...normalize,
      oran: sabitOran,
    };
  }
  return normalize;
}

/**
 * Fotoğraf ve videolar için ortak kadraj konumu, yakınlaştırma ve kırpma oranı CSS stilleri.
 * `sabitOran` tanımlı slotlarda (ör. 16/9 yatay video veya 4/5 dikey video) kullanıcı
 * özel kadraj kaydetmemiş olsa bile slot en-boy oranı ve `object-fit: cover` uygulanır.
 * Eski veya kadraj ayarı olmayan içeriklerde `sabitOran` yoksa boş stil döner.
 */
export function medyaKadrajStiliAl(hamKadraj, { sabitOran = null } = {}) {
  const kadraj = fotografKadrajNormalizeEt(hamKadraj);
  const gecerliSabitOran =
    typeof sabitOran === 'string' ? kadrajOranCssDegeri(sabitOran) : null;

  if (!kadraj && !gecerliSabitOran) {
    return {
      ozelKadrajMi: false,
      kutuStili: undefined,
      gorselStili: undefined,
    };
  }

  const odakX = kadraj ? kadraj.odakX : VARSAYILAN_KADRAJ.odakX;
  const odakY = kadraj ? kadraj.odakY : VARSAYILAN_KADRAJ.odakY;
  const yakinlastirma = kadraj
    ? kadraj.yakinlastirma
    : VARSAYILAN_KADRAJ.yakinlastirma;

  const gorselStili = {
    objectFit: 'cover',
    objectPosition: `${odakX}% ${odakY}%`,
  };

  if (yakinlastirma > 1) {
    gorselStili.transform = `scale(${yakinlastirma})`;
    gorselStili.transformOrigin = `${odakX}% ${odakY}%`;
  }

  const ozelOran =
    gecerliSabitOran || (kadraj ? kadrajOranCssDegeri(kadraj.oran) : null);
  const kutuStili = ozelOran ? { aspectRatio: ozelOran } : undefined;
  if (ozelOran) {
    gorselStili.aspectRatio = ozelOran;
    gorselStili.width = '100%';
    gorselStili.height = '100%';
    gorselStili.maxHeight = 'none';
  }

  return {
    ozelKadrajMi: Boolean(kadraj),
    kutuStili,
    gorselStili,
  };
}

/**
 * Tüm temalarda ve önizlemelerde aynı kadraj konumunu ve yakınlaştırmayı üreten CSS stilleri.
 * Eski veya kadraj ayarı olmayan fotoğraflar için boş stil döner (mevcut davranış korunur).
 */
export function fotografKadrajStiliAl(hamKadraj, secenekler) {
  return medyaKadrajStiliAl(hamKadraj, secenekler);
}

/**
 * Sürükleme hareketini 0..100 odak yüzdelerine dönüştürür.
 * Sağa sürükleme sol kısmı ortaya çıkarır (odakX azalır), sola sürükleme sağ kısmı gösterir.
 */
export function suruklemedenOdakHesapla(
  mevcutKadraj,
  { deltaX, deltaY, genislik, yukseklik }
) {
  const temel = fotografKadrajNormalizeEt(mevcutKadraj) || { ...VARSAYILAN_KADRAJ };
  const guvenliGenislik = Math.max(40, Number(genislik) || 240);
  const guvenliYukseklik = Math.max(40, Number(yukseklik) || 180);
  const hassasiyet = 100 / Math.max(1, temel.yakinlastirma);

  const yeniX = sayiSinirla(
    temel.odakX - (deltaX / guvenliGenislik) * hassasiyet,
    0,
    100,
    temel.odakX
  );
  const yeniY = sayiSinirla(
    temel.odakY - (deltaY / guvenliYukseklik) * hassasiyet,
    0,
    100,
    temel.odakY
  );

  return {
    ...temel,
    odakX: yeniX,
    odakY: yeniY,
  };
}
