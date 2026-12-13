import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import './YasalSayfa.css';

/**
 * Gizlilik Politikası ve Kullanım Koşulları sayfaları için ortak düzen bileşeni.
 */
export function YasalSayfa({ tur }) {
  const { ceviri } = useDil();
  const icerik = tur === 'gizlilik' ? ceviri.yasalSayfalar.gizlilik : ceviri.yasalSayfalar.kosullar;
  const sayfaBasligi =
    tur === 'gizlilik'
      ? ceviri.sayfaBasliklari.gizlilik
      : ceviri.sayfaBasliklari.kosullar;

  useEffect(() => {
    document.title = sayfaBasligi;
    window.scrollTo(0, 0);
  }, [sayfaBasligi]);

  return (
    <section className="yasal-sayfa">
      <div className="kapsayici yasal-icerik-alani">
        <span className="bolum-etiket">{ceviri.yasalSayfalar.sonGuncelleme}</span>
        <h1 className="bolum-baslik">{icerik.baslik}</h1>
        <p className="yasal-giris">{icerik.giris}</p>

        <div className="yasal-maddeler">
          {icerik.maddeler.map((madde) => (
            <article key={madde.baslik} className="yasal-madde">
              <h2 className="yasal-madde-baslik">{madde.baslik}</h2>
              <p className="yasal-madde-metin">{madde.icerik}</p>
            </article>
          ))}
        </div>

        <Link to="/" className="dugme dugme-ikincil">
          {ceviri.yasalSayfalar.anaSayfayaDon}
        </Link>
      </div>
    </section>
  );
}
