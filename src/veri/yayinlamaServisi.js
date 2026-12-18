import { medyaDosyasiGetir } from './medyaDeposu.js';
import { fotografKadrajNormalizeEt } from './fotografKadraj.js';
import { MAKS_TOPLAM_MEDYA_BOYUTU } from './icerikLimitleri.js';
import { SLOT_TURLERI } from './sablonTanimlari.js';

export const MIN_SIFRE_UZUNLUGU = 6;
export const MAKS_SIFRE_UZUNLUGU = 128;
export { MAKS_TOPLAM_MEDYA_BOYUTU };

/**
 * Ortam değişkenlerinden yalnızca istemciye açık Supabase yapılandırmasını okur.
 * service_role anahtarı kesinlikle frontend'de kullanılmaz.
 */
export function supabaseYapilandirmasiAl() {
  const env = import.meta.env || {};
  const url = (env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const publishableKey = (
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  return {
    url,
    publishableKey,
    yapilandirildiMi: Boolean(url && publishableKey),
  };
}

export class YayinlamaServisHatasi extends Error {
  constructor(kod, detay = {}) {
    super(kod);
    this.name = 'YayinlamaServisHatasi';
    this.kod = kod;
    this.detay = detay;
  }
}

export function siteKoduBicimle(girdi) {
  if (typeof girdi !== 'string') return '';
  const temiz = girdi.trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
  if (temiz.length <= 4) return temiz;
  if (temiz.length <= 8) return `${temiz.slice(0, 4)}-${temiz.slice(4)}`;
  return `${temiz.slice(0, 4)}-${temiz.slice(4, 8)}-${temiz.slice(8, 12)}`;
}

export function siteKoduGecerliMi(girdi) {
  if (typeof girdi !== 'string') return false;
  return girdi.trim().replace(/[^a-z0-9]/gi, '').length === 12;
}

function uzantidanMimeTahminEt(dosyaAdi, tur) {
  const ad = (dosyaAdi || '').toLowerCase();
  if (tur === 'fotograf') {
    if (ad.endsWith('.png')) return 'image/png';
    if (ad.endsWith('.webp')) return 'image/webp';
    if (ad.endsWith('.gif')) return 'image/gif';
    return 'image/jpeg';
  }
  if (ad.endsWith('.webm')) return 'video/webm';
  if (ad.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
}

async function medyaBlobGetir(oge) {
  const kayit = await medyaDosyasiGetir(oge.id).catch(() => null);
  if (kayit?.dosya instanceof Blob) {
    return kayit.dosya;
  }
  if (oge.onizlemeUrl) {
    const yanit = await fetch(oge.onizlemeUrl);
    if (yanit.ok) {
      return await yanit.blob();
    }
  }
  throw new YayinlamaServisHatasi('MEDYA_OKUMA_HATASI');
}

async function edgeFonksiyonuCagir(fonksiyonAdi, govde) {
  const { url, publishableKey, yapilandirildiMi } = supabaseYapilandirmasiAl();
  if (!yapilandirildiMi) {
    throw new YayinlamaServisHatasi('YAPILANDIRMA_EKSIK');
  }

  let yanit;
  try {
    yanit = await fetch(`${url}/functions/v1/${fonksiyonAdi}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: publishableKey,
      },
      body: JSON.stringify(govde),
    });
  } catch {
    throw new YayinlamaServisHatasi('AG_HATASI');
  }

  let veri = {};
  try {
    veri = await yanit.json();
  } catch {
    veri = {};
  }

  if (!yanit.ok) {
    if (yanit.status === 404 && !veri?.hataKodu) {
      throw new YayinlamaServisHatasi('BACKEND_HAZIR_DEGIL');
    }
    throw new YayinlamaServisHatasi(veri?.hataKodu || 'SUNUCU_HATASI', {
      status: yanit.status,
      kalanDeneme: veri?.kalanDeneme,
      kalanSaniye: veri?.kalanSaniye,
    });
  }

  return veri;
}

export function yayinlamaMedyaOgeleriniHazirla({
  sablon = null,
  slotMedyalari = null,
  fotograflar = [],
  videolar = [],
} = {}) {
  if (sablon && Array.isArray(sablon.slotlar)) {
    const harita =
      slotMedyalari && typeof slotMedyalari === 'object' ? slotMedyalari : {};
    const ogeler = [];
    let sira = 0;

    for (const slot of sablon.slotlar) {
      if (slot.tur !== SLOT_TURLERI.FOTOGRAF && slot.tur !== SLOT_TURLERI.VIDEO) {
        continue;
      }
      const medya = harita[slot.slotId];
      if (!medya) continue;
      ogeler.push({
        ...medya,
        tur: slot.tur,
        slotId: slot.slotId,
        sira,
      });
      sira += 1;
    }

    return ogeler;
  }

  return [
    ...(fotograflar || []).map((f, indeks) => ({
      ...f,
      tur: 'fotograf',
      slotId: null,
      sira: indeks,
    })),
    ...(videolar || []).map((v, indeks) => ({
      ...v,
      tur: 'video',
      slotId: null,
      sira: indeks,
    })),
  ];
}

export function yayinlamaSlotMetinleriniSuz(sablon = null, slotMetinleri = null) {
  if (!sablon || !Array.isArray(sablon.slotlar)) {
    return null;
  }
  const kaynak =
    slotMetinleri && typeof slotMetinleri === 'object' ? slotMetinleri : {};
  const suzulmus = {};
  for (const slot of sablon.slotlar) {
    if (slot.tur === SLOT_TURLERI.FOTOGRAF || slot.tur === SLOT_TURLERI.VIDEO) {
      continue;
    }
    const deger = kaynak[slot.slotId];
    if (typeof deger === 'string' && deger.trim()) {
      suzulmus[slot.slotId] = deger.trim();
    }
  }
  return suzulmus;
}

/**
 * Kişisel web sitesini Supabase Edge Function (site-yayinla) ve Private Storage üzerinden yayınlar.
 * Şablon modu aktifse sablonId, sablonSurumu, slotMetinleri ve slotId + foto/video kadraj bilgilerini gönderir.
 * Backend hazır değilse sahte başarı üretmez, yapılandırılmış hata fırlatır.
 */
export async function siteYayinla({
  ozelGun,
  tasarimTemasi,
  kisiselBilgiler,
  ekBolumler,
  fotograflar,
  videolar,
  sablon = null,
  slotMetinleri = null,
  slotMedyalari = null,
  sifre,
  onIlerleme,
}) {
  const sablonModuMu = Boolean(sablon && sablon.sablonId && !sablon.yedekMi);
  const tumMedyalar = yayinlamaMedyaOgeleriniHazirla({
    sablon: sablonModuMu ? sablon : null,
    slotMedyalari,
    fotograflar,
    videolar,
  });

  const toplamBoyut = tumMedyalar.reduce((acc, m) => acc + (m.boyut || 0), 0);
  if (toplamBoyut > MAKS_TOPLAM_MEDYA_BOYUTU) {
    throw new YayinlamaServisHatasi('TOPLAM_BOYUT_ASIMI');
  }

  onIlerleme?.('baslatiliyor');

  const medyaListesi = [];
  const blobHaritasi = [];

  for (const m of tumMedyalar) {
    const blob = await medyaBlobGetir(m);
    const mimeTuru =
      m.mimeTuru || blob.type || uzantidanMimeTahminEt(m.ad, m.tur);
    medyaListesi.push({
      tur: m.tur,
      dosyaAdi: m.ad,
      mimeTuru,
      boyut: blob.size || m.boyut,
      sira: m.sira,
      ...(m.slotId ? { slotId: m.slotId } : {}),
      kadraj: fotografKadrajNormalizeEt(m.kadraj),
    });
    blobHaritasi.push({ blob, mimeTuru });
  }

  const suzulmusSlotMetinleri = sablonModuMu
    ? yayinlamaSlotMetinleriniSuz(sablon, slotMetinleri)
    : null;

  const baslatYaniti = await edgeFonksiyonuCagir('site-yayinla', {
    islem: 'baslat',
    ozelGun,
    tasarimTemasi,
    kisiselBilgiler,
    ekBolumler: sablonModuMu ? [] : ekBolumler,
    ...(sablonModuMu
      ? {
          sablonId: sablon.sablonId,
          sablonSurumu: sablon.surum,
          slotMetinleri: suzulmusSlotMetinleri,
        }
      : {}),
    sifre,
    medyaListesi,
  });

  const yuklemeler = baslatYaniti.yuklemeler || [];

  if (yuklemeler.length > 0) {
    for (let i = 0; i < yuklemeler.length; i++) {
      onIlerleme?.('medya_yukleniyor', {
        mevcut: i + 1,
        toplam: yuklemeler.length,
      });

      const hedef = yuklemeler[i];
      const kaynak = blobHaritasi[i];
      let yuklemeYaniti;
      try {
        yuklemeYaniti = await fetch(hedef.signedUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': kaynak.mimeTuru,
          },
          body: kaynak.blob,
        });
      } catch {
        throw new YayinlamaServisHatasi('MEDYA_YUKLEME_HATASI');
      }

      if (!yuklemeYaniti.ok) {
        throw new YayinlamaServisHatasi('MEDYA_YUKLEME_HATASI');
      }
    }

    onIlerleme?.('tamamlaniyor');

    return await edgeFonksiyonuCagir('site-yayinla', {
      islem: 'tamamla',
      siteKodu: baslatYaniti.siteKodu,
      yayinlamaAnahtari: baslatYaniti.yayinlamaAnahtari,
    });
  }

  return {
    siteKodu: baslatYaniti.siteKodu,
    durum: baslatYaniti.durum,
  };
}

/**
 * Alıcı erişimi için Site Kodu + Şifre bilgisini Supabase Edge Function (site-erisim) ile doğrular.
 * Backend hazır değilse sahte doğrulama yapmaz.
 */
export async function siteErisimDogrula({ siteKodu, sifre }) {
  return await edgeFonksiyonuCagir('site-erisim', {
    siteKodu,
    sifre,
  });
}

/**
 * Sunucu/servis hata kodunu aktif dilin hata sözlüğüyle eşleştirir.
 * Bilinmeyen hata kodlarında belirtilen genel hata anahtarına düşer.
 */
export function hataMesajiCozumle(
  hata,
  hataSozlugu = {},
  varsayilanAnahtar = 'YAYINLAMA_HATASI'
) {
  const kod = typeof hata === 'string' ? hata : hata?.kod;
  if (kod && typeof hataSozlugu[kod] === 'string') {
    return hataSozlugu[kod];
  }
  return hataSozlugu[varsayilanAnahtar] || hataSozlugu.SUNUCU_HATASI || '';
}
