import { medyaKadrajStiliAl } from './fotografKadraj.js';
import { SLOT_TURLERI } from './sablonTanimlari.js';

export const SLOT_GORUNUM_DURUMLARI = Object.freeze({
  DOLU: 'dolu',
  EKSIK_ZORUNLU: 'eksik_zorunlu',
  EKSIK_OPSIYONEL: 'eksik_opsiyonel',
  GIZLI: 'gizli',
});

const EN_SLOT_BASLIKLARI = Object.freeze({
  recipient_name: 'Recipient Name',
  sender_name: 'Sender Name',
  special_date: 'Special Date',
  personal_paragraph: 'Personal Paragraph',
  personal_paragraph_2: 'Second Personal Paragraph',
  short_message: 'Short Message',
  poem: 'Poem',
  horizontal_video_1: 'Horizontal Video',
  vertical_video_1: 'Vertical Video',
});

const EN_YON_ETIKETLERI = Object.freeze({
  yatay: 'Horizontal',
  dikey: 'Vertical',
  kare: 'Square',
  serbest: 'Flexible',
});

const TR_YON_ETIKETLERI = Object.freeze({
  yatay: 'Yatay',
  dikey: 'Dikey',
  kare: 'Kare',
  serbest: 'Serbest',
});

/**
 * Verilen slot kimliğinin aktif dilde insan-okunur başlığını döner.
 */
export function slotBaslikAl(slot, dil = 'tr') {
  if (!slot) return '';
  if (dil === 'en') {
    const fotoEslesme = /^photo_(\d+)$/.exec(slot.slotId || '');
    if (fotoEslesme) {
      return `Photo ${fotoEslesme[1]}`;
    }
    if (EN_SLOT_BASLIKLARI[slot.slotId]) {
      return EN_SLOT_BASLIKLARI[slot.slotId];
    }
  }
  return slot.baslik || slot.slotId || '';
}

/**
 * Eksik slot yer tutucusunda gösterilecek metni üretir (ör. "Fotoğraf 5 eksik" / "Photo 5 missing").
 */
export function slotEksikEtiketiAl(slot, dil = 'tr') {
  const baslik = slotBaslikAl(slot, dil);
  if (!baslik) return '';
  return dil === 'en' ? `${baslik} missing` : `${baslik} eksik`;
}

export function slotYonEtiketiAl(beklenenYon, dil = 'tr') {
  if (!beklenenYon) return '';
  const harita = dil === 'en' ? EN_YON_ETIKETLERI : TR_YON_ETIKETLERI;
  return harita[beklenenYon] || '';
}

function medyaSlotuDoluMu(slot, medya) {
  if (!medya || typeof medya !== 'object') return false;
  if (medya.tur && medya.tur !== slot.tur) return false;
  return Boolean(
    medya.onizlemeUrl || medya.dosya || medya.dosyaYolu || medya.id
  );
}

/**
 * Tekil bir şablon slotunun görünüm durumunu çözer.
 * - Asla başka bir slotId'den veri çekmez (kesin semantik izolasyon).
 * - Zorunlu boş slotlar `eksikSlotlariGoster` açıkken görünür kalır ve `hataDurumu: true` taşır.
 * - İsteğe bağlı boş slotlar hiçbir zaman hata olarak işaretlenmez; `bosDavranis` kuralını izler.
 */
export function slotGorunumDurumuCoz(
  slot,
  {
    slotMetinleri = {},
    slotMedyalari = {},
    eksikSlotlariGoster = true,
    dil = 'tr',
  } = {}
) {
  if (!slot || typeof slot !== 'object') {
    return null;
  }

  const guvenliMetinler =
    slotMetinleri && typeof slotMetinleri === 'object' ? slotMetinleri : {};
  const guvenliMedyalar =
    slotMedyalari && typeof slotMedyalari === 'object' ? slotMedyalari : {};

  const medyaSlotuMu =
    slot.tur === SLOT_TURLERI.FOTOGRAF || slot.tur === SLOT_TURLERI.VIDEO;
  const baslik = slotBaslikAl(slot, dil);
  const eksikEtiketi = slotEksikEtiketiAl(slot, dil);
  const yonEtiketi = slotYonEtiketiAl(slot.beklenenYon, dil);

  if (medyaSlotuMu) {
    const medya = guvenliMedyalar[slot.slotId] || null;
    if (medyaSlotuDoluMu(slot, medya)) {
      return {
        slot,
        slotId: slot.slotId,
        tur: slot.tur,
        durum: SLOT_GORUNUM_DURUMLARI.DOLU,
        gosterilsinMi: true,
        hataDurumu: false,
        baslik,
        eksikEtiketi,
        yonEtiketi,
        medya,
        metinDegeri: '',
        kadrajStili: medyaKadrajStiliAl(medya.kadraj, {
          sabitOran: slot.hedefOran || null,
        }),
      };
    }

    if (slot.zorunluMu) {
      return {
        slot,
        slotId: slot.slotId,
        tur: slot.tur,
        durum: SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU,
        gosterilsinMi: Boolean(eksikSlotlariGoster),
        hataDurumu: true,
        baslik,
        eksikEtiketi,
        yonEtiketi,
        medya: null,
        metinDegeri: '',
        kadrajStili: medyaKadrajStiliAl(null, {
          sabitOran: slot.hedefOran || null,
        }),
      };
    }

    const bosDavranis = slot.gorunumKurallari?.bosDavranis || 'gizle';
    const yerTutucuGoster =
      Boolean(eksikSlotlariGoster) && bosDavranis === 'yer_tutucu';

    return {
      slot,
      slotId: slot.slotId,
      tur: slot.tur,
      durum: yerTutucuGoster
        ? SLOT_GORUNUM_DURUMLARI.EKSIK_OPSIYONEL
        : SLOT_GORUNUM_DURUMLARI.GIZLI,
      gosterilsinMi: yerTutucuGoster,
      hataDurumu: false,
      baslik,
      eksikEtiketi,
      yonEtiketi,
      medya: null,
      metinDegeri: '',
      kadrajStili: medyaKadrajStiliAl(null, {
        sabitOran: slot.hedefOran || null,
      }),
    };
  }

  // Metin / tarih / şiir slotları
  const hamMetin = guvenliMetinler[slot.slotId];
  const temizMetin = typeof hamMetin === 'string' ? hamMetin.trim() : '';

  if (temizMetin.length > 0) {
    return {
      slot,
      slotId: slot.slotId,
      tur: slot.tur,
      durum: SLOT_GORUNUM_DURUMLARI.DOLU,
      gosterilsinMi: true,
      hataDurumu: false,
      baslik,
      eksikEtiketi,
      yonEtiketi: '',
      medya: null,
      metinDegeri: hamMetin,
      kadrajStili: null,
    };
  }

  if (slot.zorunluMu) {
    return {
      slot,
      slotId: slot.slotId,
      tur: slot.tur,
      durum: SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU,
      gosterilsinMi: Boolean(eksikSlotlariGoster),
      hataDurumu: true,
      baslik,
      eksikEtiketi,
      yonEtiketi: '',
      medya: null,
      metinDegeri: '',
      kadrajStili: null,
    };
  }

  const bosDavranis = slot.gorunumKurallari?.bosDavranis || 'gizle';
  const yerTutucuGoster =
    Boolean(eksikSlotlariGoster) && bosDavranis === 'yer_tutucu';

  return {
    slot,
    slotId: slot.slotId,
    tur: slot.tur,
    durum: yerTutucuGoster
      ? SLOT_GORUNUM_DURUMLARI.EKSIK_OPSIYONEL
      : SLOT_GORUNUM_DURUMLARI.GIZLI,
    gosterilsinMi: yerTutucuGoster,
    hataDurumu: false,
    baslik,
    eksikEtiketi,
    yonEtiketi: '',
    medya: null,
    metinDegeri: '',
    kadrajStili: null,
  };
}

/**
 * Şablondaki tüm slotları şablon sırasına göre (`sira`) çözümleyerek sıralı liste ve lookup haritası üretir.
 */
export function sablonSlotGorunumleriniHazirla({
  sablon,
  slotMetinleri = {},
  slotMedyalari = {},
  eksikSlotlariGoster = true,
  dil = 'tr',
}) {
  const siraliHamSlotlar = Array.isArray(sablon?.slotlar)
    ? [...sablon.slotlar].sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0))
    : [];

  const siraliSlotlar = siraliHamSlotlar
    .map((slot) =>
      slotGorunumDurumuCoz(slot, {
        slotMetinleri,
        slotMedyalari,
        eksikSlotlariGoster,
        dil,
      })
    )
    .filter(Boolean);

  const slotHaritasi = Object.fromEntries(
    siraliSlotlar.map((cozulen) => [cozulen.slotId, cozulen])
  );

  const eksikZorunluSayisi = siraliSlotlar.filter(
    (cozulen) => cozulen.durum === SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU
  ).length;

  return {
    siraliSlotlar,
    slotHaritasi,
    eksikZorunluSayisi,
  };
}
