import { Link } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { aktifTasarimTemalari } from '../veri/tasarimTemalariVerisi';
import { TemaVitrinMinyatur } from './TemaVitrinMinyatur';
import './TasarimTemalariBolumu.css';

/**
 * Aktif dört dijital hediye temasını görsel minyatür önizlemelerle sunan bölüm.
 */
export function TasarimTemalariBolumu() {
  const { ceviri } = useDil();
  const varsayilanGun = ceviri.olusturAkisi.ozelGunAdimi.kategoriler.dogumGunu;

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
          {aktifTasarimTemalari.map((tema) => {
            const temaMetni = ceviri.tasarimTemalari.ogeler[tema.anahtar];

            return (
              <article key={tema.anahtar} className="tema-karti">
                <div className="tema-vitrin-cerceve">
                  <TemaVitrinMinyatur
                    tema={tema}
                    gunMetni={varsayilanGun}
                    temaMetni={temaMetni}
                    boyut="vitrin"
                  />
                </div>

                <div className="tema-govde">
                  <div className="tema-baslik-satir">
                    <h3 className="tema-ad">{temaMetni.ad}</h3>
                    <div className="tema-renk-grubu">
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
                      <span className="tema-renk-etiket">{temaMetni.renkEtiketi}</span>
                    </div>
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
