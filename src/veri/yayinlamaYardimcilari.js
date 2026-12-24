/**
 * Sunucudan dönen geçerli site kodunu kullanarak paylaşılabilir alıcı bağlantısı üretir.
 * İstemcide kod üretmez; siteKodu yoksa boş string döner.
 */
export function paylasimBaglantisiOlustur(siteKodu, origin = '', baseUrl = '/') {
  if (typeof siteKodu !== 'string' || !siteKodu.trim()) {
    return '';
  }
  const temizKod = encodeURIComponent(siteKodu.trim());
  const temelOrigin =
    typeof origin === 'string' && origin.trim()
      ? origin.trim().replace(/\/+$/, '')
      : '';
  const temizBase =
    typeof baseUrl === 'string' && baseUrl.trim()
      ? `/${baseUrl.trim().replace(/^\/+|\/+$/g, '')}`
      : '/';
  const tabanOnEki = temizBase === '/' ? '' : temizBase;
  return `${temelOrigin}${tabanOnEki}/hediye/${temizKod}`;
}

/**
 * Yayınlama ilerleme aşaması için aktif dilde kullanıcı dostu durum metni üretir.
 */
export function yayinlamaIlerlemeMetniGetir(asama, detay, ilerlemeSozlugu = {}) {
  if (asama === 'medya_yukleniyor') {
    const temel = ilerlemeSozlugu.medya_yukleniyor || '';
    if (detay?.mevcut && detay?.toplam) {
      return `${temel} (${detay.mevcut} / ${detay.toplam})`;
    }
    return temel;
  }
  if (asama === 'tamamlaniyor') {
    return ilerlemeSozlugu.tamamlaniyor || '';
  }
  return ilerlemeSozlugu.baslatiliyor || '';
}

/**
 * Oluşturma taslağının tüm metin ve seçim alanlarının boş olup olmadığını kontrol eder.
 */
export function taslakDeposuBosMu({
  ozelGun,
  tasarimTemasi,
  kisiselBilgiler,
  ekBolumler,
  slotMetinleri,
} = {}) {
  if (ozelGun || tasarimTemasi) return false;
  if (Array.isArray(ekBolumler) && ekBolumler.length > 0) return false;
  if (
    slotMetinleri &&
    typeof slotMetinleri === 'object' &&
    Object.values(slotMetinleri).some(
      (deger) => typeof deger === 'string' && deger !== ''
    )
  ) {
    return false;
  }
  if (kisiselBilgiler && typeof kisiselBilgiler === 'object') {
    return Object.values(kisiselBilgiler).every(
      (deger) => typeof deger !== 'string' || deger === ''
    );
  }
  return true;
}

/**
 * Taslak doluysa localStorage'a yazar, tamamen boşsa anahtarı depodan kaldırır.
 */
export function taslakYerelDepoyuSenkronizeEt(depolama, anahtar, durum) {
  if (!depolama || !anahtar) return;
  try {
    if (taslakDeposuBosMu(durum)) {
      depolama.removeItem(anahtar);
    } else {
      depolama.setItem(anahtar, JSON.stringify(durum));
    }
  } catch {
    // Depolama kotası veya gizli mod durumunda sessizce devam et
  }
}

/**
 * Yayınlama başarısı sonrası başarı ekranında gösterilecek temel site ve paylaşım özetini üretir.
 */
export function yayinBasariVerisiOlustur(
  sonuc,
  { siteBasligi = '', gunAdi = '' } = {}
) {
  if (!sonuc?.siteKodu) return null;
  const baslik =
    (typeof siteBasligi === 'string' && siteBasligi.trim()) ||
    (typeof gunAdi === 'string' && gunAdi.trim()) ||
    '';
  return {
    siteKodu: sonuc.siteKodu,
    durum: sonuc.durum || 'yayinda',
    paylasimBasligi: baslik,
  };
}

/**
 * Yayınlama tamamlandıktan sonra yerel taslak metinlerini (localStorage) ve
 * medya Blob kayıtlarını (IndexedDB) hata fırlatmadan temizler.
 */
export async function yayinSonrasiDepoTemizle({
  yerelDepo,
  depolamaAnahtari,
  medyaTemizle,
} = {}) {
  try {
    if (yerelDepo && depolamaAnahtari) {
      yerelDepo.removeItem(depolamaAnahtari);
    }
  } catch {
    // Depolama erişim hatalarını yoksay
  }

  if (typeof medyaTemizle === 'function') {
    try {
      await medyaTemizle();
    } catch {
      // IndexedDB temizleme hataları yayınlama başarı ekranını bozmamalı
    }
  }
}
