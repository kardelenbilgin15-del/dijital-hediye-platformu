import { Link } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import { tasarimTemalariVerisi } from '../../veri/tasarimTemalariVerisi';
import { TemaOnizlemeMaketi } from './TemaOnizlemeMaketi';
import './SecimOzetiAdimi.css';

/**
 * Aşama 2 Tamamlama Özeti:
 * Seçilen özel gün ve tasarım teması bilgilerini düzenli bir yapıda sunar.
 */
export function SecimOzetiAdimi({ olusturmaVerisi, onOncekiAdim }) {
  const { ceviri } = useDil();
  const metin = ceviri.olusturAkisi.ozetAdimi;
  const gunMetni =
    ceviri.olusturAkisi.ozelGunAdimi.kategoriler[olusturmaVerisi.ozelGun];
  const temaVerisi =
    tasarimTemalariVerisi.find(
      (t) => t.anahtar === olusturmaVerisi.tasarimTemasi
    ) || tasarimTemalariVerisi[0];
  const temaMetni = ceviri.tasarimTemalari.ogeler[temaVerisi.anahtar];

  return (
    <section className="olustur-adim" aria-labelledby="ozet-adim-baslik">
      <div className="adim-baslik-alani">
        <span className="bolum-etiket">{metin.etiket}</span>
        <h1 id="ozet-adim-baslik" className="bolum-baslik">
          {metin.baslik}
        </h1>
        <p className="bolum-alt-metin">{metin.aciklama}</p>
      </div>

      <div className="ozet-izgara">
        <div className="ozet-kartlar">
          <div className="ozet-bilgi-kart">
            <span className="ozet-bilgi-etiket">{metin.ozelGunEtiketi}</span>
            <h2 className="ozet-bilgi-baslik">{gunMetni.ad}</h2>
            <p className="ozet-bilgi-aciklama">{gunMetni.aciklama}</p>
          </div>

          <div className="ozet-bilgi-kart">
            <span className="ozet-bilgi-etiket">{metin.temaEtiketi}</span>
            <h2 className="ozet-bilgi-baslik">{temaMetni.ad}</h2>
            <p className="ozet-bilgi-aciklama">{temaMetni.tanim}</p>
          </div>

          <p className="ozet-sonraki-not">{metin.sonrakiAsamaNotu}</p>
        </div>

        <div className="ozet-maket-kutu">
          <TemaOnizlemeMaketi
            tema={temaVerisi}
            seciliGunAnahtari={olusturmaVerisi.ozelGun}
            boyut="buyuk"
          />
        </div>
      </div>

      <div className="adim-alt-cubuk">
        <button
          type="button"
          className="dugme dugme-ikincil"
          onClick={onOncekiAdim}
        >
          <span aria-hidden="true">←</span>
          <span>{metin.oncekiAdim}</span>
        </button>

        <Link to="/" className="dugme dugme-birincil">
          {metin.anaSayfayaDon}
        </Link>
      </div>
    </section>
  );
}
