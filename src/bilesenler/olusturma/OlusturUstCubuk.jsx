import { Link } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import { MarkaAlani } from '../MarkaAlani';
import './OlusturUstCubuk.css';

/**
 * Oluşturma akışına özel bağımsız üst çubuk.
 * Marka alanı, ana sayfaya dönüş, TR/EN dil seçimi ve 5 aşamalı ilerleme göstergesini içerir.
 */
export function OlusturUstCubuk({
  aktifAdim,
  onAdimaGit,
  ozelGunSecildiMi,
  temaSecildiMi,
  icerikTamamMi = true,
  sifreGecerliMi = false,
  yayinlandiMi = false,
  adimlarKilitliMi = false,
}) {
  const { dil, diliDegistir, ceviri } = useDil();
  const akisMetni = ceviri.olusturAkisi;

  const ilerlemeYuzdesi = Math.min(100, Math.max(20, aktifAdim * 20));

  return (
    <header className="olustur-ust-cubuk">
      <div className="kapsayici olustur-cubuk-satir">
        <div className="olustur-cubuk-sol">
          <MarkaAlani />
          <Link to="/" className="ana-sayfa-don-baglanti">
            <span aria-hidden="true">←</span>
            <span>{akisMetni.anaSayfayaDon}</span>
          </Link>
        </div>

        <nav className="ilerleme-alani" aria-label={akisMetni.ilerlemeAria}>
          <ol className="ilerleme-adimlari">
            {akisMetni.adimlar.map((adim, indeks) => {
              const adimNo = indeks + 1;
              const aktifMi = !yayinlandiMi && aktifAdim === adimNo;
              const tamamlandiMi = yayinlandiMi || aktifAdim > adimNo;
              const tiklanabilirMi =
                !adimlarKilitliMi &&
                !yayinlandiMi &&
                (adimNo === 1 ||
                  (adimNo === 2 && ozelGunSecildiMi) ||
                  (adimNo === 3 && ozelGunSecildiMi && temaSecildiMi) ||
                  (adimNo === 4 &&
                    ozelGunSecildiMi &&
                    temaSecildiMi &&
                    icerikTamamMi) ||
                  (adimNo === 5 &&
                    ozelGunSecildiMi &&
                    temaSecildiMi &&
                    icerikTamamMi &&
                    sifreGecerliMi));

              return (
                <li
                  key={adim.numara}
                  className={`ilerleme-adim ${aktifMi ? 'aktif' : ''} ${tamamlandiMi ? 'tamamlandi' : ''}`}
                >
                  <button
                    type="button"
                    className="ilerleme-adim-dugme"
                    disabled={!tiklanabilirMi}
                    aria-current={aktifMi ? 'step' : undefined}
                    onClick={() => tiklanabilirMi && onAdimaGit(adimNo)}
                  >
                    <span className="ilerleme-numara">
                      {tamamlandiMi ? '✓' : adim.numara}
                    </span>
                    <span className="ilerleme-ad">{adim.ad}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div
            className="ilerleme-cubuk-iz"
            role="progressbar"
            aria-valuenow={ilerlemeYuzdesi}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={akisMetni.ilerlemeAria}
          >
            <div
              className="ilerleme-cubuk-dolgu"
              style={{ width: `${ilerlemeYuzdesi}%` }}
            />
          </div>
        </nav>

        <div className="olustur-cubuk-sag">
          <div
            className="dil-degistirici"
            role="group"
            aria-label={ceviri.navigasyon.dilSecimiAria}
          >
            <button
              type="button"
              className={`dil-secenek ${dil === 'tr' ? 'aktif' : ''}`}
              aria-pressed={dil === 'tr'}
              onClick={() => diliDegistir('tr')}
            >
              TR
            </button>
            <span className="dil-ayrac" aria-hidden="true">/</span>
            <button
              type="button"
              className={`dil-secenek ${dil === 'en' ? 'aktif' : ''}`}
              aria-pressed={dil === 'en'}
              onClick={() => diliDegistir('en')}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
