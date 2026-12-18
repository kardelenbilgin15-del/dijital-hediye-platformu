import { useId, useRef, useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import {
  boyutMbBicimle,
  MAKS_TOPLAM_MEDYA_BOYUTU,
  MAKS_VIDEO_SAYISI,
  medyaDosyalariniDogrula,
  toplamMedyaBoyutuHesapla,
} from '../../veri/icerikLimitleri';
import { medyaKadrajStiliAl } from '../../veri/fotografKadraj';
import { FotografKadrajModal } from './FotografKadrajModal';
import './VideoYuklemeAlani.css';

const HATA_KODU_METIN_ANAHTARI = {
  DESTEKLENMEYEN_DOSYA: 'gecersizTurHatasi',
  GECERSIZ_DOSYA_BOYUTU: 'gecersizBoyutHatasi',
  DOSYA_BOYUTU_ASIMI: 'boyutAsimiHatasi',
  DOSYA_SAYISI_ASIMI: 'sayiAsimiHatasi',
  TOPLAM_BOYUT_ASIMI: 'toplamBoyutAsimiHatasi',
};

/**
 * Aşama 3 - Çoklu Video Yükleme, Doğrulama, Ön İzleme ve Silme Bileşeni.
 */
export function VideoYuklemeAlani({
  videolar,
  toplamMedyaBoyutu,
  onVideoEkle,
  onVideoSil,
  onVideoKadrajGuncelle,
}) {
  const { ceviri } = useDil();
  const metin = ceviri.icerikAkisi.videoYukleme;
  const videoInputId = useId();
  const videoInputRef = useRef(null);

  const [surukleniyorMu, setSurukleniyorMu] = useState(false);
  const [hataKodlari, setHataKodlari] = useState([]);
  const [duzenlenenVideoId, setDuzenlenenVideoId] = useState(null);

  const duzenlenenVideo =
    videolar.find((v) => v.id === duzenlenenVideoId) || null;

  const guncelToplamBoyut =
    typeof toplamMedyaBoyutu === 'number'
      ? toplamMedyaBoyutu
      : toplamMedyaBoyutuHesapla([], videolar);

  const dosyalariIsle = (dosyaListesi) => {
    const { gecerliler, hataKodlari: yeniHatalar } = medyaDosyalariniDogrula({
      secilenDosyalar: dosyaListesi,
      tur: 'video',
      mevcutAdet: videolar.length,
      mevcutToplamBoyut: guncelToplamBoyut,
    });

    setHataKodlari(yeniHatalar);

    if (gecerliler.length > 0) {
      onVideoEkle(gecerliler);
    }
  };

  const dosyaSecildi = (olay) => {
    dosyalariIsle(olay.target.files);
    olay.target.value = '';
  };

  const silmeIsle = (videoId) => {
    setHataKodlari([]);
    onVideoSil(videoId);
  };

  const hataMesajlari = hataKodlari
    .map((kod) => metin[HATA_KODU_METIN_ANAHTARI[kod]])
    .filter(Boolean);

  return (
    <section className="icerik-kart-bolum" aria-labelledby="video-yukleme-baslik">
      <div className="icerik-bolum-baslik-alani">
        <div className="bolum-baslik-sayac-satir">
          <h2 id="video-yukleme-baslik" className="icerik-bolum-baslik">
            {metin.baslik}
          </h2>
          <div className="medya-sayac-grubu">
            <span className="medya-sayac-rozet">
              {videolar.length} / {MAKS_VIDEO_SAYISI} {metin.adetBilgisi}
            </span>
            <span className="medya-sayac-rozet medya-boyut-rozet">
              {metin.toplamBoyutEtiketi}: {boyutMbBicimle(guncelToplamBoyut)} /{' '}
              {boyutMbBicimle(MAKS_TOPLAM_MEDYA_BOYUTU)}
            </span>
          </div>
        </div>
        <p className="icerik-bolum-aciklama">{metin.altAciklama}</p>
      </div>

      <div
        className={`birakma-alani ${surukleniyorMu ? 'surukleniyor' : ''}`}
        onDragOver={(olay) => {
          olay.preventDefault();
          setSurukleniyorMu(true);
        }}
        onDragLeave={(olay) => {
          olay.preventDefault();
          if (!olay.currentTarget.contains(olay.relatedTarget)) {
            setSurukleniyorMu(false);
          }
        }}
        onDrop={(olay) => {
          olay.preventDefault();
          setSurukleniyorMu(false);
          dosyalariIsle(olay.dataTransfer.files);
        }}
      >
        <input
          ref={videoInputRef}
          id={videoInputId}
          type="file"
          multiple
          accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
          className="ekran-okuyucu-gizli"
          onChange={dosyaSecildi}
        />

        <p className="birakma-baslik">{metin.birakmaAlaniBaslik}</p>
        <button
          type="button"
          className="dugme dugme-ikincil dugme-kucuk"
          onClick={() => videoInputRef.current?.click()}
        >
          {metin.dosyaSecButonu}
        </button>

        <p className="birakma-bilgi">
          {metin.desteklenenTurler} · {metin.maksBoyutNotu}
        </p>
        <p className="birakma-bilgi">{metin.maksAdetNotu}</p>
      </div>

      {hataMesajlari.length > 0 && (
        <div className="medya-hata-mesaji" role="alert">
          {hataMesajlari.map((mesaj, indeks) => (
            <p key={indeks} className="medya-hata-satir">
              {mesaj}
            </p>
          ))}
        </div>
      )}

      {videolar.length > 0 && (
        <div className="video-listesi">
          {videolar.map((video) => {
            const { ozelKadrajMi, kutuStili, gorselStili } =
              medyaKadrajStiliAl(video.kadraj);
            return (
              <article key={video.id} className="video-onizleme-kart">
                <div className="video-onizleme-cerceve" style={kutuStili}>
                  <video
                    className="video-oynatici"
                    style={gorselStili}
                    controls
                    preload="metadata"
                    src={video.onizlemeUrl}
                  />
                  {ozelKadrajMi && (
                    <span className="video-kadraj-rozet">
                      {metin.kadrajDuzenlendi}
                    </span>
                  )}
                </div>

                <div className="video-kart-alt">
                  <div className="video-meta">
                    <p className="video-dosya-adi" title={video.ad}>
                      {video.ad}
                    </p>
                    <span className="video-boyut">
                      {boyutMbBicimle(video.boyut)}
                    </span>
                  </div>

                  <div className="video-kart-eylemler">
                    {typeof onVideoKadrajGuncelle === 'function' && (
                      <button
                        type="button"
                        className="kadraj-dugme"
                        aria-label={`${metin.kadrajDuzenleAria}: ${video.ad}`}
                        onClick={() => setDuzenlenenVideoId(video.id)}
                      >
                        {metin.kadrajButonu}
                      </button>
                    )}

                    <button
                      type="button"
                      className="medya-sil-dugme"
                      onClick={() => silmeIsle(video.id)}
                    >
                      {metin.silButonu}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {duzenlenenVideo && (
        <FotografKadrajModal
          medya={duzenlenenVideo}
          tur="video"
          metin={metin.kadrajModal}
          onKapat={() => setDuzenlenenVideoId(null)}
          onKaydet={(yeniKadraj) => {
            onVideoKadrajGuncelle?.(duzenlenenVideo.id, yeniKadraj);
            setDuzenlenenVideoId(null);
          }}
        />
      )}
    </section>
  );
}
