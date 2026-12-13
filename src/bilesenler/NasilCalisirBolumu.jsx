import { useDil } from '../baglam/DilBaglami';
import aniDefteriGorseli from '../varliklar/ani-defteri.jpg';
import './NasilCalisirBolumu.css';

/**
 * Platformun üç adımlı çalışma akışını sunan bölüm.
 */
export function NasilCalisirBolumu() {
  const { ceviri } = useDil();

  return (
    <section
      id="nasil-calisir"
      className="bolum nasil-calisir-bolumu"
      aria-labelledby="nasil-calisir-baslik"
    >
      <div className="kapsayici">
        <div className="nasil-ust-izgara">
          <div>
            <span className="bolum-etiket">{ceviri.nasilCalisir.bolumEtiketi}</span>
            <h2 id="nasil-calisir-baslik" className="bolum-baslik">
              {ceviri.nasilCalisir.baslik}
            </h2>
            <p className="bolum-alt-metin">{ceviri.nasilCalisir.altBaslik}</p>
          </div>

          <div className="nasil-gorsel-kutu">
            <img
              src={aniDefteriGorseli}
              alt={ceviri.nasilCalisir.gorselAlt}
              className="nasil-gorsel"
            />
          </div>
        </div>

        <ol className="adimlar-listesi">
          {ceviri.nasilCalisir.adimlar.map((adim, indeks) => (
            <li key={adim.numara} className="adim-karti">
              <span className="adim-numara" aria-hidden="true">
                {adim.numara}
              </span>
              <h3 className="adim-baslik">
                {indeks + 1}. {adim.baslik}
              </h3>
              <p className="adim-aciklama">{adim.aciklama}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
