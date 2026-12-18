/**
 * Sunucu tarafındaki (supabase/functions/_shared/guvenlik.ts) içerik ve medya
 * limitleriyle birebir uyumlu istemci doğrulama sabitleri ve yardımcıları.
 */

export const DESTEKLENEN_GORSEL_MIMELERI = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const DESTEKLENEN_VIDEO_MIMELERI = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

export const MAKS_FOTOGRAF_BOYUTU = 10 * 1024 * 1024; // 10 MB
export const MAKS_VIDEO_BOYUTU = 50 * 1024 * 1024; // 50 MB
export const MAKS_FOTOGRAF_SAYISI = 20;
export const MAKS_VIDEO_SAYISI = 3;
export const MAKS_TOPLAM_MEDYA_BOYUTU = 120 * 1024 * 1024; // 120 MB

export const KISISEL_BILGI_LIMITLERI = {
  aliciAdi: 60,
  hazirlayanAdi: 60,
  siteBasligi: 90,
  kisaAciklama: 140,
  mesaj: 10_000,
};

export const EK_BOLUM_LIMITLERI = {
  maksBolumSayisi: 15,
  baslik: 80,
  icerik: 5_000,
};

export function boyutMbBicimle(bayt) {
  const guvenliBayt = Math.max(0, Number(bayt) || 0);
  return `${(guvenliBayt / (1024 * 1024)).toFixed(1)} MB`;
}

export function toplamMedyaBoyutuHesapla(fotograflar = [], videolar = []) {
  const fotoToplam = fotograflar.reduce(
    (toplam, f) => toplam + (Number(f?.boyut) || 0),
    0
  );
  const videoToplam = videolar.reduce(
    (toplam, v) => toplam + (Number(v?.boyut) || 0),
    0
  );
  return fotoToplam + videoToplam;
}

export function mimeTuruNormalizeEt(deger) {
  return typeof deger === 'string'
    ? deger.split(';')[0].trim().toLowerCase()
    : '';
}

/**
 * Seçilen fotoğraf veya video dosyalarını tür, tekil boyut, adet ve
 * toplam 120 MB medya sınırı açısından mevcut dosyalarla birlikte doğrular.
 */
export function medyaDosyalariniDogrula({
  secilenDosyalar,
  tur,
  mevcutAdet,
  mevcutToplamBoyut,
}) {
  const dosyalar = Array.from(secilenDosyalar || []);
  const gecerliler = [];
  const hataKodlari = new Set();

  const izinliMimeler =
    tur === 'video' ? DESTEKLENEN_VIDEO_MIMELERI : DESTEKLENEN_GORSEL_MIMELERI;
  const uzantiDeseni =
    tur === 'video' ? /\.(mp4|webm|mov)$/i : /\.(jpe?g|png|webp|gif)$/i;
  const maksTekilBoyut =
    tur === 'video' ? MAKS_VIDEO_BOYUTU : MAKS_FOTOGRAF_BOYUTU;
  const maksAdet =
    tur === 'video' ? MAKS_VIDEO_SAYISI : MAKS_FOTOGRAF_SAYISI;

  let eklenenBoyut = 0;

  for (const dosya of dosyalar) {
    const hamMime = typeof dosya.type === 'string' ? dosya.type.trim() : '';
    const mimeTuru = mimeTuruNormalizeEt(hamMime);
    const uzantiGecerliMi = !hamMime && uzantiDeseni.test(dosya.name || '');

    if (!izinliMimeler.includes(mimeTuru) && !uzantiGecerliMi) {
      hataKodlari.add('DESTEKLENMEYEN_DOSYA');
      continue;
    }

    if (!dosya.size || dosya.size <= 0) {
      hataKodlari.add('GECERSIZ_DOSYA_BOYUTU');
      continue;
    }

    if (dosya.size > maksTekilBoyut) {
      hataKodlari.add('DOSYA_BOYUTU_ASIMI');
      continue;
    }

    if (mevcutAdet + gecerliler.length >= maksAdet) {
      hataKodlari.add('DOSYA_SAYISI_ASIMI');
      continue;
    }

    if (mevcutToplamBoyut + eklenenBoyut + dosya.size > MAKS_TOPLAM_MEDYA_BOYUTU) {
      hataKodlari.add('TOPLAM_BOYUT_ASIMI');
      continue;
    }

    gecerliler.push(dosya);
    eklenenBoyut += dosya.size;
  }

  return {
    gecerliler,
    hataKodlari: Array.from(hataKodlari),
  };
}
