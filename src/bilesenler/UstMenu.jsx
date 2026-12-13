import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { MarkaAlani } from './MarkaAlani';
import './UstMenu.css';

/**
 * Sabit üst navigasyon çubuğu.
 * Marka alanı, sayfa bağlantıları, TR/EN dil seçimi ve oluşturma çağrısını içerir.
 */
export function UstMenu() {
  const { dil, diliDegistir, ceviri } = useDil();
  const [mobilMenuAcik, setMobilMenuAcik] = useState(false);
  const konum = useLocation();
  const yonlendir = useNavigate();

  useEffect(() => {
    setMobilMenuAcik(false);
  }, [konum.pathname, konum.hash]);

  useEffect(() => {
    const klavyeKontrolu = (olay) => {
      if (olay.key === 'Escape') {
        setMobilMenuAcik(false);
      }
    };
    window.addEventListener('keydown', klavyeKontrolu);
    return () => window.removeEventListener('keydown', klavyeKontrolu);
  }, []);

  const bolumeGit = (bolumId) => {
    setMobilMenuAcik(false);
    if (konum.pathname !== '/') {
      yonlendir(`/#${bolumId}`);
      return;
    }
    const hedef = document.getElementById(bolumId);
    if (hedef) {
      hedef.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const anaSayfayaGit = () => {
    setMobilMenuAcik(false);
    if (konum.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="ust-menu-alani">
      <div className="kapsayici ust-menu-ic">
        <MarkaAlani onTikla={anaSayfayaGit} />

        <nav className="masaustu-nav" aria-label={ceviri.navigasyon.anaMenuAria}>
          <Link to="/" className="nav-baglanti" onClick={anaSayfayaGit}>
            {ceviri.navigasyon.anaSayfa}
          </Link>
          <button
            type="button"
            className="nav-baglanti nav-buton-link"
            onClick={() => bolumeGit('nasil-calisir')}
          >
            {ceviri.navigasyon.nasilCalisir}
          </button>
          <button
            type="button"
            className="nav-baglanti nav-buton-link"
            onClick={() => bolumeGit('ozel-sayfa')}
          >
            {ceviri.navigasyon.ozelSayfamaGir}
          </button>
        </nav>

        <div className="ust-menu-sag">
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

          <Link to="/olustur" className="dugme dugme-birincil dugme-kucuk ust-olustur-dugme">
            {ceviri.navigasyon.kendiSitemiOlustur}
          </Link>

          <button
            type="button"
            className="mobil-menu-dugme"
            aria-expanded={mobilMenuAcik}
            aria-controls="mobil-navigasyon"
            aria-label={
              mobilMenuAcik ? ceviri.navigasyon.menuKapatAria : ceviri.navigasyon.menuAcAria
            }
            onClick={() => setMobilMenuAcik((onceki) => !onceki)}
          >
            <span className={`hamburger-cizgi ${mobilMenuAcik ? 'acik' : ''}`} />
          </button>
        </div>
      </div>

      {mobilMenuAcik && (
        <div id="mobil-navigasyon" className="mobil-cekmecesi">
          <nav className="kapsayici mobil-nav-liste" aria-label={ceviri.navigasyon.anaMenuAria}>
            <Link to="/" className="mobil-nav-oge" onClick={anaSayfayaGit}>
              {ceviri.navigasyon.anaSayfa}
            </Link>
            <button
              type="button"
              className="mobil-nav-oge"
              onClick={() => bolumeGit('nasil-calisir')}
            >
              {ceviri.navigasyon.nasilCalisir}
            </button>
            <button
              type="button"
              className="mobil-nav-oge"
              onClick={() => bolumeGit('ozel-sayfa')}
            >
              {ceviri.navigasyon.ozelSayfamaGir}
            </button>

            <div className="mobil-cekmecesi-alt">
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

              <Link
                to="/olustur"
                className="dugme dugme-birincil"
                onClick={() => setMobilMenuAcik(false)}
              >
                {ceviri.navigasyon.kendiSitemiOlustur}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
