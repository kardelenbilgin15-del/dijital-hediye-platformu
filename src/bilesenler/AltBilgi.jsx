import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { markaAyari } from '../veri/markaAyari';
import { MarkaAlani } from './MarkaAlani';
import './AltBilgi.css';

/**
 * Platform alt bilgi (footer) bileşeni.
 * Marka alanı, kısa açıklama, navigasyon bağlantıları ve yasal bilgilendirme bağlantılarını içerir.
 */
export function AltBilgi() {
  const { dil, ceviri } = useDil();
  const markaAdi = markaAyari.ozelMarkaAdi?.[dil] || ceviri.marka.geciciEtiket;
  const konum = useLocation();
  const yonlendir = useNavigate();

  const bolumeGit = (bolumId) => {
    if (konum.pathname !== '/') {
      yonlendir(`/#${bolumId}`);
      return;
    }
    const hedef = document.getElementById(bolumId);
    if (hedef) {
      hedef.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const enUsteCik = () => {
    if (konum.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="alt-bilgi">
      <div className="kapsayici">
        <div className="alt-bilgi-ust">
          <div className="alt-bilgi-marka">
            <MarkaAlani altAciklamaGoster onTikla={enUsteCik} />
            <p className="alt-bilgi-aciklama">{ceviri.altBilgi.kisaAciklama}</p>
          </div>

          <div className="alt-bilgi-sutun">
            <h3 className="alt-bilgi-baslik">{ceviri.altBilgi.navigasyonBaslik}</h3>
            <ul className="alt-bilgi-liste">
              <li>
                <Link to="/" onClick={enUsteCik}>
                  {ceviri.navigasyon.anaSayfa}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  className="alt-bilgi-buton-link"
                  onClick={() => bolumeGit('nasil-calisir')}
                >
                  {ceviri.navigasyon.nasilCalisir}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="alt-bilgi-buton-link"
                  onClick={() => bolumeGit('ozel-sayfa')}
                >
                  {ceviri.navigasyon.ozelSayfamaGir}
                </button>
              </li>
              <li>
                <Link to="/olustur">{ceviri.navigasyon.kendiSitemiOlustur}</Link>
              </li>
            </ul>
          </div>

          <div className="alt-bilgi-sutun">
            <h3 className="alt-bilgi-baslik">{ceviri.altBilgi.yasalBaslik}</h3>
            <ul className="alt-bilgi-liste">
              <li>
                <Link to="/gizlilik-politikasi">{ceviri.altBilgi.gizlilikPolitikasi}</Link>
              </li>
              <li>
                <Link to="/kullanim-kosullari">{ceviri.altBilgi.kullanimKosullari}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="alt-bilgi-taban">
          <span>
            © {new Date().getFullYear()} {markaAdi} · {ceviri.altBilgi.telifNotu}
          </span>
          <span>{ceviri.altBilgi.asamaliNot}</span>
        </div>
      </div>
    </footer>
  );
}
