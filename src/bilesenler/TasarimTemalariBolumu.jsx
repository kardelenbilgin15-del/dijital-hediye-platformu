import { Link } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { tasarimTemalariVerisi } from '../veri/tasarimTemalariVerisi';
import './TasarimTemalariBolumu.css';

/**
 * Altı özgün dijital hediye temasını görsel minyatür ön izlemelerle sunan bölüm.
 */
export function TasarimTemalariBolumu() {
  const { ceviri } = useDil();

  return (
    <section
      id="tasarim-temalari"
      className="bolum tasarim-temalari-bolumu"
      aria-labelledby="tasarim-temalari-baslik"
    >
      <div className="kapsayici">
        <div className="temalar-baslik-alani">
          <span className="bolum-etiket">{ceviri.tasarimTemalari.bolumEtiketi}</span>
          <h2 id="tasarim-temalari-baslik" className="bolum-baslik">
            {ceviri.tasarimTemalari.baslik}
          </h2>
          <p className="bolum-alt-metin">{ceviri.tasarimTemalari.altBaslik}</p>
        </div>

        <div className="temalar-izgara">
          {tasarimTemalariVerisi.map((tema) => {
            const temaMetni = ceviri.tasarimTemalari.ogeler[tema.anahtar];

            return (
              <article key={tema.anahtar} className="tema-karti">
                <div
                  className={`tema-vitrin ${tema.yaziTipiSinifi}`}
                  style={{
                    backgroundColor: tema.zeminRengi,
                    borderColor: tema.cerceveRengi,
                    color: tema.metinRengi,
                  }}
                >
                  <div className="tema-vitrin-ust">
                    <span
                      className="tema-vitrin-cizgi"
                      style={{ backgroundColor: tema.vurguRengi }}
                    />
                    <div className="tema-palet-noktalari" aria-hidden="true">
                      {tema.palet.map((renk) => (
                        <span
                          key={renk}
                          className="tema-palet-nokta"
                          style={{
                            backgroundColor: renk,
                            borderColor: tema.cerceveRengi,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="tema-vitrin-baslik">{ceviri.tasarimTemalari.ornekBaslik}</p>
                  <p className="tema-vitrin-alt" style={{ color: tema.vurguRengi }}>
                    {ceviri.tasarimTemalari.ornekAltMetin}
                  </p>
                </div>

                <div className="tema-govde">
                  <div className="tema-baslik-satir">
                    <h3 className="tema-ad">{temaMetni.ad}</h3>
                    <span className="tema-renk-etiket">{temaMetni.renkEtiketi}</span>
                  </div>
                  <p className="tema-tanim">{temaMetni.tanim}</p>
                  <Link
                    to={`/olustur?tema=${tema.anahtar}`}
                    className="tema-baglanti"
                  >
                    {ceviri.tasarimTemalari.temaSecButonu}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
