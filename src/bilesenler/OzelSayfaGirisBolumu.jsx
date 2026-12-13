import { useId, useState } from 'react';
import { useDil } from '../baglam/DilBaglami';
import './OzelSayfaGirisBolumu.css';

/**
 * Hediye alıcıları için şifre giriş arayüzü bölümü.
 * Bu aşamada yalnızca görsel arayüzü sunar; gerçek doğrulama yapmaz.
 */
export function OzelSayfaGirisBolumu() {
  const { ceviri } = useDil();
  const sifreAlaniId = useId();
  const [sifreDegeri, setSifreDegeri] = useState('');
  const [sifreyiGoster, setSifreyiGoster] = useState(false);
  const [bildirimDurumu, setBildirimDurumu] = useState(null);

  const formuGonder = (olay) => {
    olay.preventDefault();
    if (!sifreDegeri.trim()) {
      setBildirimDurumu('bos');
      return;
    }
    setBildirimDurumu('dolu');
  };

  return (
    <section
      id="ozel-sayfa"
      className="bolum ozel-sayfa-bolumu"
      aria-labelledby="ozel-sayfa-baslik"
    >
      <div className="kapsayici">
        <div className="ozel-sayfa-cerceve">
          <div className="ozel-sayfa-sol">
            <span className="bolum-etiket">{ceviri.ozelSayfaGiris.bolumEtiketi}</span>
            <h2 id="ozel-sayfa-baslik" className="bolum-baslik">
              {ceviri.ozelSayfaGiris.baslik}
            </h2>
            <p className="bolum-alt-metin">{ceviri.ozelSayfaGiris.aciklama}</p>
          </div>

          <div className="ozel-sayfa-sag">
            <form className="ozel-sayfa-form" onSubmit={formuGonder} noValidate>
              <label htmlFor={sifreAlaniId} className="form-etiket">
                {ceviri.ozelSayfaGiris.sifreEtiketi}
              </label>

              <div className="sifre-alan-grubu">
                <div className="sifre-girdi-kapsam">
                  <input
                    id={sifreAlaniId}
                    type={sifreyiGoster ? 'text' : 'password'}
                    className="sifre-girdi"
                    placeholder={ceviri.ozelSayfaGiris.sifreYerTutucu}
                    value={sifreDegeri}
                    onChange={(olay) => {
                      setSifreDegeri(olay.target.value);
                      if (bildirimDurumu) {
                        setBildirimDurumu(null);
                      }
                    }}
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    className="sifre-gorunurluk-dugme"
                    aria-label={
                      sifreyiGoster
                        ? ceviri.ozelSayfaGiris.sifreyiGizle
                        : ceviri.ozelSayfaGiris.sifreyiGoster
                    }
                    onClick={() => setSifreyiGoster((onceki) => !onceki)}
                  >
                    {sifreyiGoster ? (
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c5 0 9 4.2 10 7-.4 1.2-1.3 2.7-2.6 4" />
                        <path d="M6.6 6.6C4.4 8.1 2.9 10.3 2 12c1 2.8 5 7 10 7 1.7 0 3.3-.5 4.7-1.2" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                        <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                <button type="submit" className="dugme dugme-birincil">
                  {ceviri.ozelSayfaGiris.girisButonu}
                </button>
              </div>

              <p className="gizlilik-kisa-not">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="4" y="11" width="16" height="10" rx="1.5" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                <span>{ceviri.ozelSayfaGiris.gizlilikNotu}</span>
              </p>

              {bildirimDurumu && (
                <p className="onizleme-bilgi-mesaji" role="status" aria-live="polite">
                  {bildirimDurumu === 'bos'
                    ? ceviri.ozelSayfaGiris.onizlemeBildirimiBos
                    : ceviri.ozelSayfaGiris.onizlemeBildirimiDolu}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
