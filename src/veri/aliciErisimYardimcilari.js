import {
  MAKS_SIFRE_UZUNLUGU,
  hataMesajiCozumle,
  siteKoduBicimle,
  siteKoduGecerliMi,
} from './yayinlamaServisi.js';
import { fotografKadrajNormalizeEt } from './fotografKadraj.js';
import { sablonIdIleGetir } from './sablonTanimlari.js';
import { medyalardanSlotHaritasiOlustur } from './slotTaslakYardimcilari.js';
import { paylasimBaglantisiOlustur } from './yayinlamaYardimcilari.js';

/**
 * Alıcı giriş formundaki site kodu ve şifre girdilerini sunucu sözleşmesine göre doğrular.
 * Şifre uzunluğu dışındaki güvenlik kurallarını sızdırmaz; boş veya geçersiz kodları ayırır.
 */
export function erisimGirdileriniDogrula(siteKodu, sifre) {
  const bicimliKod = siteKoduBicimle(siteKodu || '');
  const hamSifre = typeof sifre === 'string' ? sifre : '';

  if (!bicimliKod || !hamSifre.trim()) {
    return { gecerliMi: false, hataKodu: 'bosAlan', siteKodu: bicimliKod };
  }

  if (!siteKoduGecerliMi(bicimliKod)) {
    return { gecerliMi: false, hataKodu: 'gecersizKod', siteKodu: bicimliKod };
  }

  if (hamSifre.length > MAKS_SIFRE_UZUNLUGU) {
    return {
      gecerliMi: false,
      hataKodu: 'GECERSIZ_ERISIM',
      siteKodu: bicimliKod,
    };
  }

  return { gecerliMi: true, hataKodu: null, siteKodu: bicimliKod };
}

/**
 * site-erisim hata kodunu, kalan deneme veya kilit süresini aktif dilde biçimler.
 */
export function erisimHataMetniOlustur(hata, hataSozlugu = {}) {
  const temelMesaj = hataMesajiCozumle(hata, hataSozlugu, 'SUNUCU_HATASI');
  const kod = typeof hata === 'string' ? hata : hata?.kod;
  const detay = hata?.detay || {};

  if (
    kod === 'GECERSIZ_ERISIM' &&
    typeof detay.kalanDeneme === 'number' &&
    detay.kalanDeneme >= 0 &&
    hataSozlugu.kalanDeneme
  ) {
    return `${temelMesaj} (${hataSozlugu.kalanDeneme} ${detay.kalanDeneme})`;
  }

  if (
    kod === 'COK_FAZLA_DENEME' &&
    typeof detay.kalanSaniye === 'number' &&
    detay.kalanSaniye > 0 &&
    hataSozlugu.beklemeSuresi
  ) {
    const dakika = Math.max(1, Math.ceil(detay.kalanSaniye / 60));
    return `${temelMesaj} ${hataSozlugu.beklemeSuresi.replace('{dakika}', String(dakika))}`;
  }

  return temelMesaj;
}

function normalizeEdilmisAliciVerisiMi(veri) {
  return Boolean(
    veri &&
      typeof veri === 'object' &&
      !veri.site &&
      typeof veri.siteKodu === 'string' &&
      veri.kisiselBilgiler &&
      typeof veri.kisiselBilgiler === 'object'
  );
}

/**
 * site-erisim Edge Function yanıtını KisiselWebSitesi bileşeninin beklediği güvenli yapıya dönüştürür.
 * Zaten normalize edilmiş veri verilirse çift normalizasyon yapmadan yalnızca site kodu eşleşmesini doğrular.
 * Parola veya hassas anahtar içermez; yalnızca bellek içi sunum için kullanılır.
 */
export function aliciVerisiNormalizeEt(yanit, beklenenSiteKodu = '') {
  const normalizeBeklenen = siteKoduBicimle(beklenenSiteKodu || '');

  if (normalizeEdilmisAliciVerisiMi(yanit)) {
    const mevcutKod = siteKoduBicimle(yanit.siteKodu);
    if (!mevcutKod || (normalizeBeklenen && mevcutKod !== normalizeBeklenen)) {
      return null;
    }
    return mevcutKod === yanit.siteKodu ? yanit : { ...yanit, siteKodu: mevcutKod };
  }

  const site = yanit?.site;
  if (!site || typeof site !== 'object') {
    return null;
  }

  const normalizeKod = siteKoduBicimle(site.siteKodu || '');
  if (!normalizeKod || (normalizeBeklenen && normalizeKod !== normalizeBeklenen)) {
    return null;
  }

  const hamBilgiler =
    site.kisiselBilgiler && typeof site.kisiselBilgiler === 'object'
      ? site.kisiselBilgiler
      : {};

  const hamSlotMetinleri =
    site.slotMetinleri &&
    typeof site.slotMetinleri === 'object' &&
    !Array.isArray(site.slotMetinleri)
      ? Object.fromEntries(
          Object.entries(site.slotMetinleri)
            .filter(
              ([k, v]) => typeof k === 'string' && typeof v === 'string'
            )
            .map(([k, v]) => [k, v])
        )
      : null;

  const sablonId =
    typeof site.sablonId === 'string' && site.sablonId.trim()
      ? site.sablonId.trim()
      : null;
  const sablonSurumu =
    typeof site.sablonSurumu === 'number' &&
    Number.isInteger(site.sablonSurumu) &&
    site.sablonSurumu >= 1
      ? site.sablonSurumu
      : sablonId
        ? 1
        : null;

  return {
    siteKodu: normalizeKod,
    ozelGun: typeof site.ozelGun === 'string' ? site.ozelGun : 'sanaOzel',
    tasarimTemasi:
      typeof site.tasarimTemasi === 'string' ? site.tasarimTemasi : 'minimalist',
    sablonId,
    sablonSurumu,
    slotMetinleri: sablonId ? hamSlotMetinleri || {} : null,
    kisiselBilgiler: {
      aliciAdi: typeof hamBilgiler.aliciAdi === 'string' ? hamBilgiler.aliciAdi : '',
      hazirlayanAdi:
        typeof hamBilgiler.hazirlayanAdi === 'string'
          ? hamBilgiler.hazirlayanAdi
          : '',
      siteBasligi:
        typeof hamBilgiler.siteBasligi === 'string' ? hamBilgiler.siteBasligi : '',
      mesaj: typeof hamBilgiler.mesaj === 'string' ? hamBilgiler.mesaj : '',
      ozelTarih:
        typeof hamBilgiler.ozelTarih === 'string' ? hamBilgiler.ozelTarih : '',
      kisaAciklama:
        typeof hamBilgiler.kisaAciklama === 'string'
          ? hamBilgiler.kisaAciklama
          : '',
    },
    ekBolumler: Array.isArray(site.ekBolumler)
      ? site.ekBolumler.map((bolum, indeks) => ({
          id: bolum?.id || `bolum-${indeks}`,
          baslik: typeof bolum?.baslik === 'string' ? bolum.baslik : '',
          icerik: typeof bolum?.icerik === 'string' ? bolum.icerik : '',
        }))
      : [],
    fotograflar: Array.isArray(yanit.fotograflar)
      ? yanit.fotograflar
          .filter(
            (f) =>
              typeof f?.onizlemeUrl === 'string' && f.onizlemeUrl.trim() !== ''
          )
          .map((f) => ({
            ...f,
            slotId: typeof f.slotId === 'string' ? f.slotId : null,
            kadraj: fotografKadrajNormalizeEt(f.kadraj),
          }))
      : [],
    videolar: Array.isArray(yanit.videolar)
      ? yanit.videolar
          .filter(
            (v) =>
              typeof v?.onizlemeUrl === 'string' && v.onizlemeUrl.trim() !== ''
          )
          .map((v) => ({
            ...v,
            slotId: typeof v.slotId === 'string' ? v.slotId : null,
            kadraj: fotografKadrajNormalizeEt(v.kadraj),
          }))
      : [],
    yayinlanmaTarihi: site.yayinlanmaTarihi || null,
  };
}

/**
 * Normalize edilmiş alıcı verisi geçerli şablon metadatası taşıyorsa ilgili sürüm şablonunu
 * ve slot medya haritasını çözer; eski/metadata-sız hediyelerde `sablon: null` döner.
 */
export function aliciSablonunuCoz(aliciVerisi) {
  if (!aliciVerisi || typeof aliciVerisi !== 'object') {
    return { sablon: null, slotMetinleri: null, slotMedyalari: null };
  }

  const sablon = sablonIdIleGetir(
    aliciVerisi.sablonId,
    aliciVerisi.sablonSurumu,
    aliciVerisi.ozelGun,
    aliciVerisi.tasarimTemasi
  );

  if (!sablon) {
    return { sablon: null, slotMetinleri: null, slotMedyalari: null };
  }

  const slotMedyalari = medyalardanSlotHaritasiOlustur({
    sablon,
    fotograflar: aliciVerisi.fotograflar || [],
    videolar: aliciVerisi.videolar || [],
  });

  return {
    sablon,
    slotMetinleri: aliciVerisi.slotMetinleri || {},
    slotMedyalari,
  };
}

export function hediyeYoluOlustur(siteKodu) {
  return paylasimBaglantisiOlustur(siteKoduBicimle(siteKodu || ''));
}

let geciciBellekAliciVerisi = null;

/**
 * Ana sayfadan /hediye/:siteKodu rotasına geçişte veriyi yalnızca JS çalışma zamanı
 * belleğinde tutar; tarayıcı geçmiş durumuna veya kalıcı depolamaya yazmaz.
 */
export function geciciAliciVerisiKaydet(veri) {
  if (!veri) {
    geciciBellekAliciVerisi = null;
    return;
  }
  geciciBellekAliciVerisi = normalizeEdilmisAliciVerisiMi(veri)
    ? veri
    : aliciVerisiNormalizeEt(veri);
}

export function geciciAliciVerisiOku(beklenenSiteKodu = '') {
  if (!geciciBellekAliciVerisi) return null;
  const normalizeBeklenen = siteKoduBicimle(beklenenSiteKodu || '');
  const mevcutKod = siteKoduBicimle(geciciBellekAliciVerisi.siteKodu || '');
  if (!mevcutKod || (normalizeBeklenen && mevcutKod !== normalizeBeklenen)) {
    return null;
  }
  return geciciBellekAliciVerisi;
}

export function geciciAliciVerisiTemizle() {
  geciciBellekAliciVerisi = null;
}
