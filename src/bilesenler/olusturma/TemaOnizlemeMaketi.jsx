import { useDil } from '../../baglam/DilBaglami';
import './TemaOnizlemeMaketi.css';

/**
 * Her tasarım teması için gerçek bir mini web sitesi taslağı görünümü sunar.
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
      {/* Mini web sitesi üst tarayıcı / gezinme şeridi */}
      <div
        className="maket-ust-serit"
        style={{ borderBottomColor: tema.cerceveRengi }}
      >
        <div className="maket-noktalar" aria-hidden="true">
          <span style={{ backgroundColor: tema.cerceveRengi }} />
          <span style={{ backgroundColor: tema.cerceveRengi }} />
          <span style={{ backgroundColor: tema.cerceveRengi }} />
        </div>

        <span
          className="maket-site-etiket"
          style={{ color: tema.ikincilMetinRengi }}
        >
          {maketMetni.siteEtiketi}
        </span>

        {boyut === 'buyuk' && (
          <div
            className="maket-mini-nav"
            style={{ color: tema.ikincilMetinRengi }}
            aria-hidden="true"
          >
            <span>{maketMetni.menuOge1}</span>
            <span>{maketMetni.menuOge2}</span>
            <span>{maketMetni.menuOge3}</span>
          </div>
        )}
      </div>

      {/* İç çerçeve — tema karakterine göre farklı mizanpaj */}
      <div
        className="maket-govde"
        style={{ borderColor: tema.cerceveRengi }}
      >
        <div className="maket-kahraman">
          <span
            className="maket-gun-etiketi"
            style={{ color: tema.vurguRengi }}
          >
            {aktifGunMetni.ad}
          </span>

          <p
            className="maket-ana-baslik"
            style={{ fontFamily: tema.baslikYaziTipi }}
          >
            {aktifGunMetni.ornekBaslik}
          </p>

          <p
            className="maket-alt-baslik"
            style={{ color: tema.ikincilMetinRengi }}
          >
            {temaMetni.ad} · {ceviri.tasarimTemalari.ornekAltMetin}
          </p>
        </div>

        {/* Mini fotoğraf & mektup bölümü */}
        <div className="maket-icerik-alani">
          <div
            className="maket-fotograf-cerceve"
            style={{
              backgroundColor: tema.ikincilZemin,
              borderColor: tema.cerceveRengi,
            }}
          >
            <svg
              viewBox="0 0 80 54"
              className="maket-fotograf-siluet"
              aria-hidden="true"
            >
              <circle cx="24" cy="19" r="5" fill={tema.vurguRengi} opacity="0.5" />
              <path
                d="M10 46l18-16 12 10 14-14 16 20H10Z"
                fill={tema.vurguRengi}
                opacity="0.28"
              />
            </svg>
            {boyut === 'buyuk' && (
              <span
                className="maket-fotograf-yazi"
                style={{ color: tema.ikincilMetinRengi }}
              >
                {maketMetni.gorselAlani}
              </span>
            )}
          </div>

          <div
            className="maket-mektup-blok"
            style={{
              backgroundColor: tema.ikincilZemin,
              borderColor: tema.cerceveRengi,
            }}
          >
            <span
              className="maket-mektup-etiket"
              style={{ color: tema.vurguRengi }}
            >
              {maketMetni.mektupEtiketi}
            </span>
            {boyut === 'buyuk' ? (
              <p
                className="maket-mektup-metin"
                style={{ fontFamily: tema.baslikYaziTipi }}
              >
                {ornekMektup}
              </p>
            ) : (
              <div className="maket-satir-cizgileri" aria-hidden="true">
                <span style={{ backgroundColor: tema.cerceveRengi }} />
                <span style={{ backgroundColor: tema.cerceveRengi }} />
                <span style={{ backgroundColor: tema.cerceveRengi }} />
              </div>
            )}
          </div>
        </div>

        {boyut === 'buyuk' && (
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
        )}
      </div>
    </div>
  );
}
