import { useRef, useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import {
  boyutMbBicimle,
  DESTEKLENEN_GORSEL_MIMELERI,
  DESTEKLENEN_VIDEO_MIMELERI,
  MAKS_TOPLAM_MEDYA_BOYUTU,
} from '../../veri/icerikLimitleri';
import { medyaKadrajStiliAl } from '../../veri/fotografKadraj';
import {
  SLOT_TURLERI,
  slotDosyaKabulKontrolu,
} from '../../veri/sablonTanimlari';
import {
  slotBaslikAl,
  slotEksikEtiketiAl,
  slotYonEtiketiAl,
} from '../../veri/slotGosterimYardimcilari';
import { FotografKadrajModal } from './FotografKadrajModal';
import './SablonMedyaSlotAlani.css';

/**
 * Aşama 3 - Şablon Güdümlü Fotoğraf ve Video Slot Yükleyici.
 * - Toplu fotoğraf yüklemeyi sıradaki boş fotoğraf slotlarına otomatik atar (dolu slotu asla ezmez).
 * - Her fotoğraf ve video slotu için değiştirme, silme ve Faz 2 kadraj/konumlandırma modalı sunar.
 */
export function SablonMedyaSlotAlani({
  sablon,
  slotMedyalari = {},
  toplamMedyaBoyutu = 0,
  onTopluFotografEkle,
  onSlotMedyasiAta,
  onSlotMedyasiSil,
  onSlotMedyaKadrajGuncelle,
  gosterEksikUyarilari = false,
}) {
  const { dil, ceviri } = useDil();
  const metin = ceviri.icerikAkisi.sablonFormu;
  const fotoKadrajMetin = ceviri.icerikAkisi.fotografYukleme.kadrajModal;
  const videoKadrajMetin = ceviri.icerikAkisi.videoYukleme.kadrajModal;

  const topluFotoInputRef = useRef(null);
  const tekliInputRef = useRef(null);

  const [hedefTekliSlot, setHedefTekliSlot] = useState(null);
  const [kadrajSlot, setKadrajSlot] = useState(null);
  const [bilgiMesaji, setBilgiMesaji] = useState('');
  const [hataMesaji, setHataMesaji] = useState('');
  const [videoYonUyarilari, setVideoYonUyarilari] = useState({});

  const medyaSlotlari = (sablon?.slotlar || []).filter(
    (slot) =>
      slot.tur === SLOT_TURLERI.FOTOGRAF || slot.tur === SLOT_TURLERI.VIDEO
  );
  const fotoSlotVarMi = medyaSlotlari.some(
    (slot) => slot.tur === SLOT_TURLERI.FOTOGRAF
  );

  if (medyaSlotlari.length === 0) {
    return null;
  }

  const topluFotograflariIsle = (dosyaListesi) => {
    setBilgiMesaji('');
    setHataMesaji('');

    const dosyalar = Array.from(dosyaListesi || []);
    if (!dosyalar.length) return;

    let birikenBoyut = toplamMedyaBoyutu;
    const boyutaUygunlar = [];
    let boyutAsimiOlduMu = false;

    for (const dosya of dosyalar) {
      if (birikenBoyut + (dosya.size || 0) > MAKS_TOPLAM_MEDYA_BOYUTU) {
        boyutAsimiOlduMu = true;
        continue;
      }
      boyutaUygunlar.push(dosya);
      birikenBoyut += dosya.size || 0;
    }

    const sonuc = onTopluFotografEkle(boyutaUygunlar) || {
      atamalar: [],
      yerlesmeyenFotograflar: [],
    };

    if (sonuc.atamalar.length > 0) {
      setBilgiMesaji(
        metin.topluFotoAtamaBilgi.replace(
          '{adet}',
          String(sonuc.atamalar.length)
        )
      );
    }

    if (boyutAsimiOlduMu) {
      setHataMesaji(metin.hataSozlugu.TOPLAM_BOYUT_ASIMI);
      return;
    }

    if (sonuc.yerlesmeyenFotograflar.length > 0) {
      const ilkNeden = sonuc.yerlesmeyenFotograflar[0].neden;
      if (ilkNeden === 'BOS_FOTOGRAF_SLOTU_YOK') {
        setHataMesaji(
          metin.topluFotoTasmaUyarisi.replace(
            '{adet}',
            String(sonuc.yerlesmeyenFotograflar.length)
          )
        );
      } else {
        setHataMesaji(metin.hataSozlugu[ilkNeden] || '');
      }
    }
  };

  const tekliSecimBaslat = (slot) => {
    setHedefTekliSlot(slot);
    if (tekliInputRef.current) {
      tekliInputRef.current.accept =
        slot.tur === SLOT_TURLERI.VIDEO
          ? '.mp4,.webm,.mov,video/mp4,video/webm,video/quicktime'
          : DESTEKLENEN_GORSEL_MIMELERI.join(',');
      tekliInputRef.current.value = '';
      tekliInputRef.current.click();
    }
  };

  const tekliDosyaSecildi = (olay) => {
    const dosya = olay.target.files?.[0];
    const slot = hedefTekliSlot;
    olay.target.value = '';
    setHedefTekliSlot(null);

    if (!dosya || !slot) return;

    setBilgiMesaji('');
    setHataMesaji('');

    const kontrol = slotDosyaKabulKontrolu(slot, dosya);
    if (!kontrol.gecerliMi) {
      setHataMesaji(metin.hataSozlugu[kontrol.hataKodu] || '');
      return;
    }

    const mevcutBoyut = Number(slotMedyalari[slot.slotId]?.boyut) || 0;
    const yeniToplam = toplamMedyaBoyutu - mevcutBoyut + (dosya.size || 0);
    if (yeniToplam > MAKS_TOPLAM_MEDYA_BOYUTU) {
      setHataMesaji(metin.hataSozlugu.TOPLAM_BOYUT_ASIMI);
      return;
    }

    setVideoYonUyarilari((onceki) => {
      const kopya = { ...onceki };
      delete kopya[slot.slotId];
      return kopya;
    });

    onSlotMedyasiAta(slot.slotId, dosya);
  };

  const aktifKadrajMedyasi = kadrajSlot ? slotMedyalari[kadrajSlot.slotId] : null;

  return (
    <section className="icerik-kart-bolum" aria-labelledby="sablon-medya-baslik">
      <div className="icerik-bolum-baslik-alani">
        <div className="bolum-baslik-sayac-satir">
          <h2 id="sablon-medya-baslik" className="icerik-bolum-baslik">
            {metin.medyaBolumuBaslik}
          </h2>
          <span className="medya-sayac-rozet medya-boyut-rozet">
            {boyutMbBicimle(toplamMedyaBoyutu)} /{' '}
            {boyutMbBicimle(MAKS_TOPLAM_MEDYA_BOYUTU)}
          </span>
        </div>
        <p className="icerik-bolum-aciklama">{metin.medyaBolumuAciklama}</p>
      </div>

      {fotoSlotVarMi && (
        <div className="sablon-toplu-kutu">
          <input
            ref={topluFotoInputRef}
            type="file"
            multiple
            accept={DESTEKLENEN_GORSEL_MIMELERI.join(',')}
            className="ekran-okuyucu-gizli"
            onChange={(olay) => {
              topluFotograflariIsle(olay.target.files);
              olay.target.value = '';
            }}
          />
          <div className="sablon-toplu-metin">
            <strong className="sablon-toplu-baslik">
              {metin.topluFotoBaslik}
            </strong>
            <p className="sablon-toplu-aciklama">{metin.topluFotoAciklama}</p>
          </div>
          <button
            type="button"
            className="dugme dugme-ikincil dugme-kucuk"
            onClick={() => topluFotoInputRef.current?.click()}
          >
            {metin.topluFotoButonu}
          </button>
        </div>
      )}

      <input
        ref={tekliInputRef}
        type="file"
        className="ekran-okuyucu-gizli"
        onChange={tekliDosyaSecildi}
      />

      {bilgiMesaji && (
        <p className="sablon-bilgi-mesaji" role="status">
          {bilgiMesaji}
        </p>
      )}
      {hataMesaji && (
        <div className="medya-hata-mesaji" role="alert">
          <p className="medya-hata-satir">{hataMesaji}</p>
        </div>
      )}

      <div className="sablon-medya-izgara">
        {medyaSlotlari.map((slot) => {
          const medya = slotMedyalari[slot.slotId] || null;
          const baslik = slotBaslikAl(slot, dil);
          const yonEtiketi = slotYonEtiketiAl(slot.beklenenYon, dil);
          const eksikMi = Boolean(
            gosterEksikUyarilari && slot.zorunluMu && !medya
          );
          const { ozelKadrajMi, kutuStili, gorselStili } = medyaKadrajStiliAl(
            medya?.kadraj,
            { sabitOran: slot.hedefOran || null }
          );

          return (
            <article
              key={slot.slotId}
              id={`slot-alan-${slot.slotId}`}
              className={`sablon-medya-kart ${eksikMi ? 'eksik-zorunlu' : ''}`}
              data-slot-id={slot.slotId}
            >
              <div className="sablon-medya-kart-ust">
                <div className="sablon-medya-baslik-grubu">
                  <strong className="sablon-medya-baslik">{baslik}</strong>
                  <span
                    className={`slot-zorunluluk-rozet ${
                      slot.zorunluMu ? 'zorunlu' : 'opsiyonel'
                    }`}
                  >
                    {slot.zorunluMu ? metin.zorunluRozet : metin.opsiyonelRozet}
                  </span>
                </div>
                <span className="sablon-medya-oran-etiket">
                  {[yonEtiketi, slot.hedefOran].filter(Boolean).join(' · ')}
                </span>
              </div>

              {sablon?.duzen === 'vintage_barok' &&
                metin.vintageIpuclari?.[slot.slotId] && (
                  <p className="alan-aciklama-not sablon-medya-konum-not">
                    {metin.vintageIpuclari[slot.slotId]}
                  </p>
                )}

              {sablon?.duzen === 'romantik_mektup' &&
                metin.romantikIpuclari?.[slot.slotId] && (
                  <p className="alan-aciklama-not sablon-medya-konum-not">
                    {metin.romantikIpuclari[slot.slotId]}
                  </p>
                )}

              {sablon?.duzen === 'enerjik_editoryal' &&
                metin.enerjikIpuclari?.[slot.slotId] && (
                  <p className="alan-aciklama-not sablon-medya-konum-not">
                    {metin.enerjikIpuclari[slot.slotId]}
                  </p>
                )}

              {medya ? (
                <>
                  <div className="sablon-medya-onizleme-kutu" style={kutuStili}>
                    {slot.tur === SLOT_TURLERI.VIDEO ? (
                      <video
                        src={medya.onizlemeUrl}
                        className="sablon-medya-onizleme-oge"
                        style={gorselStili}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        onLoadedMetadata={(olay) => {
                          const { videoWidth, videoHeight } = olay.currentTarget;
                          if (!videoWidth || !videoHeight) return;
                          const yatayUyusmaz =
                            slot.beklenenYon === 'yatay' &&
                            videoHeight > videoWidth;
                          const dikeyUyusmaz =
                            slot.beklenenYon === 'dikey' &&
                            videoWidth > videoHeight;
                          if (yatayUyusmaz || dikeyUyusmaz) {
                            setVideoYonUyarilari((onceki) => ({
                              ...onceki,
                              [slot.slotId]: true,
                            }));
                          }
                        }}
                      />
                    ) : (
                      <img
                        src={medya.onizlemeUrl}
                        alt={medya.ad || baslik}
                        className="sablon-medya-onizleme-oge"
                        style={gorselStili}
                      />
                    )}
                    {ozelKadrajMi && (
                      <span className="sablon-kadraj-rozet">
                        {ceviri.icerikAkisi.fotografYukleme.kadrajDuzenlendi}
                      </span>
                    )}
                  </div>

                  <p className="sablon-medya-dosya-adi" title={medya.ad}>
                    {medya.ad} · {boyutMbBicimle(medya.boyut)}
                  </p>

                  {videoYonUyarilari[slot.slotId] && (
                    <p className="sablon-yon-uyari" role="status">
                      {metin.videoYonUyarisi.replace('{beklenen}', yonEtiketi)}
                    </p>
                  )}

                  <div className="sablon-medya-eylemler">
                    <button
                      type="button"
                      className="kadraj-dugme"
                      onClick={() => setKadrajSlot(slot)}
                    >
                      {metin.slotKadraj}
                    </button>
                    <button
                      type="button"
                      className="kadraj-dugme"
                      onClick={() => tekliSecimBaslat(slot)}
                    >
                      {metin.slotDegistir}
                    </button>
                    <button
                      type="button"
                      className="medya-sil-dugme"
                      onClick={() => onSlotMedyasiSil(slot.slotId)}
                    >
                      {metin.slotKaldir}
                    </button>
                  </div>
                </>
              ) : (
                <div className="sablon-medya-bos-kutu" style={kutuStili}>
                  <p className="sablon-medya-kisit">
                    {slot.tur === SLOT_TURLERI.VIDEO
                      ? metin.desteklenenVideo
                      : metin.desteklenenFoto}
                  </p>
                  {eksikMi && (
                    <p className="alan-uyari-notu" role="alert">
                      {slotEksikEtiketiAl(slot, dil)}
                    </p>
                  )}
                  <button
                    type="button"
                    className="dugme dugme-ikincil dugme-kucuk"
                    onClick={() => tekliSecimBaslat(slot)}
                  >
                    {metin.slotDosyaSec}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {kadrajSlot && aktifKadrajMedyasi && (
        <FotografKadrajModal
          medya={aktifKadrajMedyasi}
          tur={kadrajSlot.tur}
          sabitOran={kadrajSlot.hedefOran}
          metin={
            kadrajSlot.tur === SLOT_TURLERI.VIDEO
              ? videoKadrajMetin
              : fotoKadrajMetin
          }
          onKapat={() => setKadrajSlot(null)}
          onKaydet={(yeniKadraj) => {
            onSlotMedyaKadrajGuncelle(kadrajSlot.slotId, yeniKadraj);
            setKadrajSlot(null);
          }}
        />
      )}
    </section>
  );
}
