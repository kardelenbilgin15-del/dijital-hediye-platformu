import { kadrajOranCssDegeri } from '../../veri/fotografKadraj';
import {
  SLOT_GORUNUM_DURUMLARI,
  slotBaslikAl,
  slotEksikEtiketiAl,
  slotGorunumDurumuCoz,
  slotYonEtiketiAl,
} from '../../veri/slotGosterimYardimcilari';
import { SLOT_TURLERI } from '../../veri/sablonTanimlari';
import { ozelTarihSlotunuBicimle } from '../../veri/tarihBicimleme';
import { OtomatikVideoOynatici } from './OtomatikVideoOynatici';
import './SablonSlotAlanlari.css';

/**
 * Şablon içinde boş kalan zorunlu (veya yer_tutucu kuralına sahip isteğe bağlı)
 * slotlar için tutarlı, erişilebilir ve oran-duyarlı yer tutucu bileşeni.
 */
export function SablonSlotYerTutucu({
  slot,
  dil = 'tr',
  className = '',
  onSlotSec,
}) {
  if (!slot) return null;

  const zorunluMu = Boolean(slot.zorunluMu);
  const baslik = slotBaslikAl(slot, dil);
  const eksikEtiketi = slotEksikEtiketiAl(slot, dil);
  const yonEtiketi = slotYonEtiketiAl(slot.beklenenYon, dil);
  const oranStili = slot.hedefOran
    ? { aspectRatio: kadrajOranCssDegeri(slot.hedefOran) }
    : undefined;

  const durumEtiketi = zorunluMu
    ? dil === 'en'
      ? 'Required'
      : 'Zorunlu'
    : dil === 'en'
      ? 'Optional'
      : 'İsteğe bağlı';

  const icerik = (
    <>
      <span className="sablon-slot-durum-rozet">{durumEtiketi}</span>
      <strong className="sablon-slot-eksik-baslik">
        {zorunluMu ? eksikEtiketi : baslik}
      </strong>
      {(yonEtiketi || slot.hedefOran) && (
        <span className="sablon-slot-meta">
          {[yonEtiketi, slot.hedefOran].filter(Boolean).join(' · ')}
        </span>
      )}
    </>
  );

  const siniflar = `sablon-slot-yertutucu ${
    zorunluMu ? 'zorunlu-eksik' : 'opsiyonel-bos'
  } ${onSlotSec ? 'tiklanabilir' : ''} ${className}`.trim();

  if (typeof onSlotSec === 'function') {
    return (
      <button
        type="button"
        className={siniflar}
        style={oranStili}
        data-slot-id={slot.slotId}
        data-slot-durum={
          zorunluMu
            ? SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU
            : SLOT_GORUNUM_DURUMLARI.EKSIK_OPSIYONEL
        }
        onClick={() => onSlotSec(slot.slotId)}
      >
        {icerik}
      </button>
    );
  }

  return (
    <div
      className={siniflar}
      style={oranStili}
      role={zorunluMu ? 'status' : undefined}
      data-slot-id={slot.slotId}
      data-slot-durum={
        zorunluMu
          ? SLOT_GORUNUM_DURUMLARI.EKSIK_ZORUNLU
          : SLOT_GORUNUM_DURUMLARI.EKSIK_OPSIYONEL
      }
    >
      {icerik}
    </div>
  );
}

/**
 * Tekil bir şablon fotoğraf veya video slotunu kendi tanımlı en-boy oranı ve kadrajıyla
 * render eder; içerik henüz atanmamışsa görünüm kurallarına göre yer tutucu gösterir.
 */
export function SablonMedyaSlotu({
  slot,
  medya = null,
  dil = 'tr',
  eksikSlotlariGoster = true,
  metin,
  className = '',
  gorselSinifi = '',
  onGorselHatasi,
  onVideoHatasi,
  onSlotSec,
}) {
  if (!slot) return null;

  const cozulen = slotGorunumDurumuCoz(slot, {
    slotMedyalari: medya ? { [slot.slotId]: medya } : {},
    eksikSlotlariGoster,
    dil,
  });

  if (!cozulen || !cozulen.gosterilsinMi) {
    return null;
  }

  if (cozulen.durum !== SLOT_GORUNUM_DURUMLARI.DOLU) {
    return (
      <SablonSlotYerTutucu
        slot={slot}
        dil={dil}
        className={className}
        onSlotSec={onSlotSec}
      />
    );
  }

  const { kutuStili, gorselStili } = cozulen.kadrajStili || {};

  if (slot.tur === SLOT_TURLERI.VIDEO) {
    return (
      <div
        className={`sablon-medya-kapsam sablon-video-kapsam ${className}`.trim()}
        data-slot-id={slot.slotId}
        data-slot-durum={SLOT_GORUNUM_DURUMLARI.DOLU}
      >
        <OtomatikVideoOynatici
          src={cozulen.medya.onizlemeUrl}
          kadraj={cozulen.medya.kadraj || null}
          sabitOran={slot.hedefOran || null}
          className={gorselSinifi}
          metin={metin}
          onYuklemeHatasi={() => onVideoHatasi?.(slot.slotId, cozulen.medya)}
        />
      </div>
    );
  }

  return (
    <div
      className={`sablon-medya-kapsam sablon-foto-kapsam ${className}`.trim()}
      style={kutuStili}
      data-slot-id={slot.slotId}
      data-slot-durum={SLOT_GORUNUM_DURUMLARI.DOLU}
    >
      <img
        src={cozulen.medya.onizlemeUrl}
        alt={cozulen.medya.ad || cozulen.baslik}
        className={`sablon-foto-gorsel ${gorselSinifi}`.trim()}
        style={gorselStili}
        decoding="async"
        onError={() => onGorselHatasi?.(slot.slotId, cozulen.medya)}
      />
    </div>
  );
}

/**
 * Tekil bir şablon metin/tarih/şiir slotunu render eder; zorunlu ve boşsa yer tutucuyu korur.
 */
export function SablonMetinSlotu({
  slot,
  deger = '',
  dil = 'tr',
  eksikSlotlariGoster = true,
  className = '',
  as: Etiket = 'p',
  onSlotSec,
}) {
  if (!slot) return null;

  const efektifDeger =
    slot.tur === SLOT_TURLERI.TARIH
      ? ozelTarihSlotunuBicimle(deger, dil)
      : deger;

  const cozulen = slotGorunumDurumuCoz(slot, {
    slotMetinleri: { [slot.slotId]: efektifDeger },
    eksikSlotlariGoster,
    dil,
  });

  if (!cozulen || !cozulen.gosterilsinMi) {
    return null;
  }

  if (cozulen.durum !== SLOT_GORUNUM_DURUMLARI.DOLU) {
    return (
      <SablonSlotYerTutucu
        slot={slot}
        dil={dil}
        className={`sablon-metin-yertutucu ${className}`.trim()}
        onSlotSec={onSlotSec}
      />
    );
  }

  const satirKoruma =
    slot.tur === SLOT_TURLERI.SIIR || slot.gorunumKurallari?.satirKoruma;

  return (
    <Etiket
      className={`sablon-metin-deger ${
        satirKoruma ? 'satir-korumali' : ''
      } ${className}`.trim()}
      data-slot-id={slot.slotId}
      data-slot-durum={SLOT_GORUNUM_DURUMLARI.DOLU}
    >
      {cozulen.metinDegeri}
    </Etiket>
  );
}
