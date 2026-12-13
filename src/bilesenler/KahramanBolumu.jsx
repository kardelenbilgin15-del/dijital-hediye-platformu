import { Link } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import kahramanGorseli from '../varliklar/kahraman-mektup.jpg';
import './KahramanBolumu.css';

/**
 * Ana sayfa üst kahraman (hero) bölümü.
 * Başlık, açıklama, iki ana eylem düğmesi ve editoryal fotoğraf içerir.
 */
export function KahramanBolumu() {
  const { ceviri } = useDil();

  const ozelSayfayaKaydir = () => {
    const hedef = document.getElementById('ozel-sayfa');
    if (hedef) {
      hedef.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="kahraman-bolumu" aria-labelledby="kahraman-baslik">
      <div className="kapsayici kahraman-izgara">
        <div className="kahraman-icerik">
          <span className="bolum-etiket">{ceviri.kahraman.ustBaslik}</span>
          <h1 id="kahraman-baslik" className="kahraman-baslik">
            {ceviri.kahraman.baslik}
          </h1>
          <p className="kahraman-aciklama">{ceviri.kahraman.aciklama}</p>

          <div className="kahraman-dugmeler">
            <Link to="/olustur" className="dugme dugme-birincil">
              {ceviri.kahraman.birincilButon}
            </Link>
            <button
              type="button"
              className="dugme dugme-ikincil"
              onClick={ozelSayfayaKaydir}
            >
              {ceviri.kahraman.ikincilButon}
            </button>
          </div>
        </div>

        <figure className="kahraman-gorsel-cerceve">
          <div className="kahraman-paspartu">
            <img
              src={kahramanGorseli}
              alt={ceviri.kahraman.gorselAlt}
              className="kahraman-gorsel"
            />
          </div>
          <figcaption className="kahraman-gorsel-not">
            {ceviri.kahraman.gorselNotu}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
