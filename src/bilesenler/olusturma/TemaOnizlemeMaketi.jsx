import { useDil } from '../../baglam/DilBaglami';
import { TemaVitrinMinyatur } from '../TemaVitrinMinyatur';
import './TemaOnizlemeMaketi.css';

/**
 * Her tasarım teması için gerçek tema estetiğini yansıtan minyatür önizleme sunar.
 * boyut: 'kart' (küçük kart önizlemesi) | 'buyuk' (geniş canlı önizleme / modal)
 */
export function TemaOnizlemeMaketi({ tema, seciliGunAnahtari, boyut = 'kart' }) {
  const { ceviri } = useDil();
  const temaMetni = ceviri.tasarimTemalari.ogeler[tema.anahtar];
  const maketMetni = ceviri.olusturAkisi.temaAdimi.maket;

  const gunKategorileri = ceviri.olusturAkisi.ozelGunAdimi.kategoriler;
  const aktifGunMetni =
    (seciliGunAnahtari && gunKategorileri[seciliGunAnahtari]) ||
    gunKategorileri.sanaOzel;

  const ornekMektup =
    (seciliGunAnahtari &&
      (ceviri.ozelGunler.ogeler[seciliGunAnahtari]?.ornekMektup ||
        aktifGunMetni.ornekMektup)) ||
    ceviri.ozelGunler.ogeler.sanaOzel.ornekMektup;

  return (
    <div
      className={`tema-maket tema-maket-${tema.anahtar} tema-maket-boyut-${boyut}`}
      style={{
        backgroundColor: tema.zeminRengi,
        borderColor: tema.cerceveRengi,
        color: tema.metinRengi,
        fontFamily: tema.govdeYaziTipi,
      }}
    >
      <TemaVitrinMinyatur
        tema={tema}
        gunMetni={aktifGunMetni}
        temaMetni={temaMetni}
        boyut={boyut === 'buyuk' ? 'buyuk' : 'kart'}
      />

      {boyut === 'buyuk' && (
        <div
          className="maket-buyuk-mektup"
          style={{
            backgroundColor: tema.zeminRengi,
            borderTopColor: tema.cerceveRengi,
          }}
        >
          <p
            className="maket-mektup-metin"
            style={{ fontFamily: tema.baslikYaziTipi }}
          >
            {ornekMektup}
          </p>
          <div
            className="maket-alt-bilgi"
            style={{
              borderTopColor: tema.cerceveRengi,
              color: tema.ikincilMetinRengi,
            }}
          >
            <span>{maketMetni.altNot}</span>
            <span style={{ color: tema.vurguRengi }}>{temaMetni.renkEtiketi}</span>
          </div>
        </div>
      )}
    </div>
  );
}
