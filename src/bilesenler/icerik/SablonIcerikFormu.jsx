import { useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import { SLOT_TURLERI } from '../../veri/sablonTanimlari';
import { slotBaslikAl, slotEksikEtiketiAl } from '../../veri/slotGosterimYardimcilari';
import './KisiselBilgilerFormu.css';

const METIN_TURLERI = new Set([
  SLOT_TURLERI.KISA_METIN,
  SLOT_TURLERI.UZUN_METIN,
  SLOT_TURLERI.SIIR,
  SLOT_TURLERI.TARIH,
]);

function sayiBicimle(sayi, dil) {
  return new Intl.NumberFormat(dil === 'en' ? 'en-US' : 'tr-TR').format(sayi);
}

/**
 * Aşama 3 - Şablon Güdümlü Metin Alanları Formu
 * Aktif şablonun tanımladığı metin, tarih ve şiir slotlarını sırasıyla sunar.
 * Kullanıcının başlık veya sayfa yapısı tasarlamasını istemez.
 */
export function SablonIcerikFormu({
  sablon,
  slotMetinleri = {},
  onSlotMetiniDegistir,
  gosterEksikUyarilari = false,
}) {
  const { dil, ceviri } = useDil();
  const metin = ceviri.icerikAkisi.sablonFormu;
  const limitUyariMetni = ceviri.icerikAkisi.kisiselBilgiler.sinirAsildiUyarisi;
  const [sinirUyarisi, setSinirUyarisi] = useState(null);

  const metinSlotlari = (sablon?.slotlar || []).filter((slot) =>
    METIN_TURLERI.has(slot.tur)
  );

  if (metinSlotlari.length === 0) {
    return null;
  }

  const degerGuncelle = (slot, hamDeger) => {
    const maks = slot.maksUzunluk;
    if (maks && hamDeger.length > maks) {
      onSlotMetiniDegistir(slot.slotId, hamDeger.slice(0, maks));
      setSinirUyarisi({ slotId: slot.slotId, maks });
      return;
    }
    if (sinirUyarisi?.slotId === slot.slotId) {
      setSinirUyarisi(null);
    }
    onSlotMetiniDegistir(slot.slotId, hamDeger);
  };

  return (
    <section className="icerik-kart-bolum" aria-labelledby="sablon-metin-baslik">
      <div className="icerik-bolum-baslik-alani">
        <h2 id="sablon-metin-baslik" className="icerik-bolum-baslik">
          {metin.metinBolumuBaslik}
        </h2>
        <p className="icerik-bolum-aciklama">{metin.metinBolumuAciklama}</p>
        {sablon?.geciciMi && (
          <p className="sablon-gecici-not">{metin.geciciSablonNotu}</p>
        )}
      </div>

      {metinSlotlari.map((slot) => {
        const inputId = `slot-girdi-${slot.slotId}`;
        const deger =
          typeof slotMetinleri[slot.slotId] === 'string'
            ? slotMetinleri[slot.slotId]
            : '';
        const baslik = slotBaslikAl(slot, dil);
        const eksikMi = Boolean(
          gosterEksikUyarilari && slot.zorunluMu && !deger.trim()
        );
        const yerTutucu =
          metin.yerTutucular[slot.slotId] || metin.yerTutucuVarsayilan;

        const maks = slot.maksUzunluk;
        const mevcut = deger.length;
        const yakinMi = maks ? mevcut >= Math.floor(maks * 0.9) : false;
        const asildiMi =
          sinirUyarisi?.slotId === slot.slotId || (maks ? mevcut > maks : false);

        return (
          <div
            key={slot.slotId}
            id={`slot-alan-${slot.slotId}`}
            className={`form-alan ${eksikMi ? 'slot-alan-eksik' : ''}`}
            data-slot-id={slot.slotId}
          >
            <div className="alan-etiket-satir">
              <div className="slot-etiket-baslik-grubu">
                <label htmlFor={inputId} className="alan-etiket">
                  {baslik}
                </label>
                <span
                  className={`slot-zorunluluk-rozet ${
                    slot.zorunluMu ? 'zorunlu' : 'opsiyonel'
                  }`}
                >
                  {slot.zorunluMu ? metin.zorunluRozet : metin.opsiyonelRozet}
                </span>
              </div>

              {maks && slot.tur !== SLOT_TURLERI.TARIH && (
                <span
                  className={`alan-sayac ${
                    asildiMi ? 'sinirda' : yakinMi ? 'yakin' : ''
                  }`}
                >
                  {sayiBicimle(mevcut, dil)} / {sayiBicimle(maks, dil)}
                </span>
              )}
            </div>

            {sablon?.duzen === 'minimalist_kanva' &&
              metin.minimalistIpuclari?.[slot.slotId] && (
                <p className="alan-aciklama-not">{metin.minimalistIpuclari[slot.slotId]}</p>
              )}

            {sablon?.duzen === 'vintage_barok' &&
              metin.vintageIpuclari?.[slot.slotId] && (
                <p className="alan-aciklama-not">{metin.vintageIpuclari[slot.slotId]}</p>
              )}

            {sablon?.duzen === 'romantik_mektup' &&
              metin.romantikIpuclari?.[slot.slotId] && (
                <p className="alan-aciklama-not">{metin.romantikIpuclari[slot.slotId]}</p>
              )}

            {sablon?.duzen === 'enerjik_editoryal' &&
              metin.enerjikIpuclari?.[slot.slotId] && (
                <p className="alan-aciklama-not">{metin.enerjikIpuclari[slot.slotId]}</p>
              )}

            {slot.tur === SLOT_TURLERI.TARIH ? (
              <input
                id={inputId}
                type="date"
                className="alan-girdi"
                value={deger}
                onChange={(olay) => degerGuncelle(slot, olay.target.value)}
              />
            ) : slot.tur === SLOT_TURLERI.KISA_METIN &&
              !slot.gorunumKurallari?.cokluSatir ? (
              <input
                id={inputId}
                type="text"
                className="alan-girdi"
                placeholder={yerTutucu}
                value={deger}
                onChange={(olay) => degerGuncelle(slot, olay.target.value)}
              />
            ) : (
              <textarea
                id={inputId}
                rows={
                  slot.tur === SLOT_TURLERI.SIIR
                    ? 5
                    : slot.gorunumKurallari?.cokluSatir
                      ? 2
                      : 4
                }
                className={`alan-girdi alan-coklu-satir ${
                  slot.tur === SLOT_TURLERI.SIIR ? 'slot-siir-girdi' : ''
                }`}
                placeholder={yerTutucu}
                value={deger}
                onChange={(olay) => degerGuncelle(slot, olay.target.value)}
              />
            )}

            {eksikMi && (
              <p className="alan-uyari-notu" role="alert">
                {slotEksikEtiketiAl(slot, dil)}
              </p>
            )}

            {asildiMi && maks && (
              <p className="alan-uyari-notu" role="status">
                {limitUyariMetni.replace('{maks}', sayiBicimle(maks, dil))}
              </p>
            )}
          </div>
        );
      })}
    </section>
  );
}
