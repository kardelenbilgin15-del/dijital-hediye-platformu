import { useId, useRef, useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import './VideoYuklemeAlani.css';

const DESTEKLENEN_VIDEO_TURLERI = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
];
const MAKS_VIDEO_BOYUTU = 50 * 1024 * 1024; // 50 MB

function boyutuBicimle(bayt) {
  const mb = bayt / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

/**
 * Aşama 3 - Çoklu Video Yükleme, Doğrulama, Ön İzleme ve Silme Bileşeni.
 */
export function VideoYuklemeAlani({
  videolar,
  onVideoEkle,
  onVideoSil,
}) {
  const { ceviri } = useDil();
  const metin = ceviri.icerikAkisi.videoYukleme;
  const videoInputId = useId();
  const videoInputRef = useRef(null);

  const [surukleniyorMu, setSurukleniyorMu] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');

  const dosyalariIsle = (dosyaListesi) => {
    const dosyalar = Array.from(dosyaListesi || []);
    if (!dosyalar.length) return;

    const gecerliler = [];
    let turHatasi = false;
    let boyutHatasi = false;

    dosyalar.forEach((dosya) => {
      const uzantiGecerliMi =
        !dosya.type && /\.(mp4|webm|mov)$/i.test(dosya.name);
      if (!DESTEKLENEN_VIDEO_TURLERI.includes(dosya.type) && !uzantiGecerliMi) {
        turHatasi = true;
        return;
      }
      if (dosya.size > MAKS_VIDEO_BOYUTU) {
        boyutHatasi = true;
        return;
      }
      gecerliler.push(dosya);
    });

    if (turHatasi) {
      setHataMesaji(metin.gecersizTurHatasi);
    } else if (boyutHatasi) {
      setHataMesaji(metin.boyutAsimiHatasi);
    } else {
      setHataMesaji('');
    }

    if (gecerliler.length > 0) {
      onVideoEkle(gecerliler);
    }
  };

  const dosyaSecildi = (olay) => {
    dosyalariIsle(olay.target.files);
    olay.target.value = '';
  };

  return (
    <section className="icerik-kart-bolum" aria-labelledby="video-yukleme-baslik">
      <div className="icerik-bolum-baslik-alani">
        <div className="bolum-baslik-sayac-satir">
          <h2 id="video-yukleme-baslik" className="icerik-bolum-baslik">
            {metin.baslik}
          </h2>
          {videolar.length > 0 && (
            <span className="medya-sayac-rozet">
              {videolar.length} {metin.adetBilgisi}
            </span>
          )}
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
      </div>

      {hataMesaji && (
        <p className="medya-hata-mesaji" role="alert">
          {hataMesaji}
        </p>
      )}

      {videolar.length > 0 && (
        <div className="video-listesi">
          {videolar.map((video) => (
            <article key={video.id} className="video-onizleme-kart">
              <video
                className="video-oynatici"
                controls
                preload="metadata"
                src={video.onizlemeUrl}
              />

              <div className="video-kart-alt">
                <div className="video-meta">
                  <p className="video-dosya-adi" title={video.ad}>
                    {video.ad}
                  </p>
                  <span className="video-boyut">{boyutuBicimle(video.boyut)}</span>
                </div>

                <button
                  type="button"
                  className="medya-sil-dugme"
                  onClick={() => onVideoSil(video.id)}
                >
                  {metin.silButonu}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
