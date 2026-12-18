import { useEffect, useRef, useState } from 'react';
import { medyaKadrajStiliAl } from '../../veri/fotografKadraj';
import './OtomatikVideoOynatici.css';

/**
 * Tüm temalar için ortak otomatik oynatılan, döngülü ve varsayılan sessiz video bileşeni.
 * Standart tarayıcı kontrolleri, zaman çizelgesi veya oynat/duraklat düğmesi göstermez;
 * yalnızca özel ses açma/kapatma düğmesi sunar. İsteğe bağlı kadraj ve slot oranını uygular.
 */
export function OtomatikVideoOynatici({
  src,
  kadraj = null,
  sabitOran = null,
  className = '',
  metin,
  onYuklemeHatasi,
}) {
  const videoRef = useRef(null);
  const onYuklemeHatasiRef = useRef(onYuklemeHatasi);
  onYuklemeHatasiRef.current = onYuklemeHatasi;
  const [sesAcikMi, setSesAcikMi] = useState(false);
  const [autoplayEngellendiMi, setAutoplayEngellendiMi] = useState(false);

  useEffect(() => {
    setSesAcikMi(false);
    setAutoplayEngellendiMi(false);
  }, [src]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return undefined;

    el.defaultMuted = true;
    el.muted = true;

    let iptalEdildi = false;

    const oynatmayiBaslat = async () => {
      if (iptalEdildi || !el.paused || el.error) return;
      try {
        await el.play();
        if (!iptalEdildi) {
          setAutoplayEngellendiMi(false);
        }
      } catch (hata) {
        if (iptalEdildi) return;
        if (el.error || hata?.name === 'NotSupportedError') {
          onYuklemeHatasiRef.current?.();
          return;
        }
        if (hata?.name === 'NotAllowedError' || el.paused) {
          setAutoplayEngellendiMi(true);
        }
      }
    };

    oynatmayiBaslat();

    const canPlayDinle = () => {
      oynatmayiBaslat();
    };
    el.addEventListener('canplay', canPlayDinle);

    return () => {
      iptalEdildi = true;
      el.removeEventListener('canplay', canPlayDinle);
    };
  }, [src]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !sesAcikMi;
    if (sesAcikMi && el.paused && !el.error) {
      el.play().catch(() => {
        // Tarayıcı sessiz dışı oynatmaya izin vermezse sessiz oynatmaya geri dön
        el.muted = true;
        setSesAcikMi(false);
        el.play().catch(() => {});
      });
    }
  }, [sesAcikMi]);

  const sesDegistir = () => {
    const yeniSesDurumu = !sesAcikMi;
    if (videoRef.current) {
      videoRef.current.muted = !yeniSesDurumu;
    }
    setSesAcikMi(yeniSesDurumu);
  };

  if (autoplayEngellendiMi) {
    return (
      <div className="kws-video-hata" role="alert">
        <p className="kws-video-hata-metin">
          {metin.videoOtomatikBaslatilamadi}
        </p>
      </div>
    );
  }

  const { kutuStili, gorselStili } = medyaKadrajStiliAl(kadraj, { sabitOran });

  return (
    <div className="kws-video-kapsam" style={kutuStili}>
      <video
        ref={videoRef}
        className={`kws-video-oynatici ${className}`.trim()}
        style={gorselStili}
        autoPlay
        loop
        muted={!sesAcikMi}
        playsInline
        preload="auto"
        src={src}
        onPlaying={() => setAutoplayEngellendiMi(false)}
        onError={() => onYuklemeHatasi?.()}
      />

      <button
        type="button"
        className={`kws-video-ses-dugme ${sesAcikMi ? 'ses-acik' : ''}`}
        aria-pressed={sesAcikMi}
        aria-label={sesAcikMi ? metin.videoSesiKapatAria : metin.videoSesiAcAria}
        onClick={sesDegistir}
      >
        <svg
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          {sesAcikMi ? (
            <>
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.5 5.5a9 9 0 0 1 0 13" />
            </>
          ) : (
            <>
              <line x1="22" y1="9" x2="16" y2="15" />
              <line x1="16" y1="9" x2="22" y2="15" />
            </>
          )}
        </svg>
        <span>{sesAcikMi ? metin.videoSesiKapat : metin.videoSesiAc}</span>
      </button>
    </div>
  );
}
