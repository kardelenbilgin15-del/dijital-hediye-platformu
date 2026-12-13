import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { ozelGunlerVerisi } from '../veri/ozelGunlerVerisi';
import './OzelGunlerBolumu.css';

/**
 * Yedi farklı özel günü etkileşimli örnek mektup ön izlemesiyle sunan bölüm.
 */
export function OzelGunlerBolumu() {
  const { ceviri } = useDil();
  const [seciliGunAnahtari, setSeciliGunAnahtari] = useState(ozelGunlerVerisi[0].anahtar);

  const seciliGunVerisi =
    ozelGunlerVerisi.find((gun) => gun.anahtar === seciliGunAnahtari) || ozelGunlerVerisi[0];
  const seciliGunMetni = ceviri.ozelGunler.ogeler[seciliGunVerisi.anahtar];

  return (
    <section
      id="ozel-gunler"
      className="bolum ozel-gunler-bolumu"
      aria-labelledby="ozel-gunler-baslik"
    >
      <div className="kapsayici">
        <div className="ozel-gunler-baslik-alani">
          <span className="bolum-etiket">{ceviri.ozelGunler.bolumEtiketi}</span>
          <h2 id="ozel-gunler-baslik" className="bolum-baslik">
            {ceviri.ozelGunler.baslik}
          </h2>
          <p className="bolum-alt-metin">{ceviri.ozelGunler.altBaslik}</p>
        </div>

        <div className="ozel-gunler-yerlesim">
          <div className="ozel-gun-listesi" role="group" aria-label={ceviri.ozelGunler.baslik}>
            {ozelGunlerVerisi.map((gun) => {
              const metin = ceviri.ozelGunler.ogeler[gun.anahtar];
              const seciliMi = gun.anahtar === seciliGunAnahtari;

              return (
                <button
                  key={gun.anahtar}
                  type="button"
                  className={`ozel-gun-satir ${seciliMi ? 'secili' : ''}`}
                  aria-pressed={seciliMi}
                  onClick={() => setSeciliGunAnahtari(gun.anahtar)}
                >
                  <span className="ozel-gun-sira" aria-hidden="true">
                    {gun.sira}
                  </span>
                  <span className="ozel-gun-ad">{metin.ad}</span>
                  <span
                    className="ozel-gun-isaret"
                    style={{ backgroundColor: gun.vurguRengi }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <aside className="ozel-gun-onizleme" aria-live="polite">
            <div className="ozel-gun-onizleme-ust">
              <span className="ozel-gun-secili-etiket">
                {ceviri.ozelGunler.seciliEtiket} · {seciliGunVerisi.sira}
              </span>
              <span
                className="ozel-gun-nokta"
                style={{ backgroundColor: seciliGunVerisi.vurguRengi }}
                aria-hidden="true"
              />
            </div>

            <h3 className="ozel-gun-onizleme-baslik">{seciliGunMetni.ad}</h3>
            <p className="ozel-gun-onizleme-not">{seciliGunMetni.kisaNot}</p>

            <div className="ozel-gun-ornek-kart">
              <span className="ornek-kart-etiket">{ceviri.ozelGunler.ornekNotBasligi}</span>
              <blockquote className="ornek-kart-mektup">{seciliGunMetni.ornekMektup}</blockquote>
            </div>

            <Link
              to={`/olustur?gun=${seciliGunVerisi.anahtar}`}
              className="dugme dugme-ikincil"
            >
              {ceviri.ozelGunler.inceleButonu}
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
