import { useDil } from '../baglam/DilBaglami';
import { publicVarlikYolu } from '../veri/varlikYolu';
import './TemaVitrinMinyatur.css';

const TEMA_MINYATUR_VARLIKLARI = Object.freeze({
  vintageDamask: publicVarlikYolu('/images/vintage/damask-bg.jpeg'),
  vintageCerceveKare: publicVarlikYolu('/images/vintage/cerceve1.png'),
  vintageCerceveYatay: publicVarlikYolu('/images/vintage/cerceve2.png'),
  romantikArkaplan: encodeURI(
    publicVarlikYolu('images/romantik/arkaplan 65 saydamlıkla kullandım.jpeg')
  ),
  romantikZarf: encodeURI(
    publicVarlikYolu('images/romantik/giriş yazısı yazılacak mektup.png'.normalize('NFC'))
  ),
  romantikZarfYedek: encodeURI(
    publicVarlikYolu('images/romantik/giriş yazısı yazılacak mektup.png'.normalize('NFD'))
  ),
  romantikPolaroid: encodeURI(
    publicVarlikYolu('images/romantik/cercevesoldakullanılacak.png')
  ),
});

/**
 * Tasarım temalarının gerçek görsel kimliğini yansıtan hafif minyatür önizleme.
 * Ana sayfa vitrininde ve Adım 2 tema seçicisinde ortak kullanılır.
 */
export function TemaVitrinMinyatur({
  tema,
  gunMetni = null,
  temaMetni = null,
  boyut = 'vitrin',
}) {
  const { dil } = useDil();
  const baslik =
    gunMetni?.ornekBaslik ||
    (dil === 'en' ? 'Happy Birthday' : 'İyi Ki Doğdun');
  const altEtiket =
    gunMetni?.ad || (dil === 'en' ? 'Special Edition' : 'Özel Baskı');
  const rozet = temaMetni?.ad || '';

  if (tema.anahtar === 'minimalist') {
    return (
      <div className={`tv-min tv-min-minimalist tv-min-${boyut}`}>
        <div className="tv-min-min-ust">
          <span className="tv-min-min-marka">KUTLA</span>
          <span className="tv-min-min-cizgi" aria-hidden="true" />
        </div>
        <div className="tv-min-min-govde">
          <div className="tv-min-min-sol">
            <span className="tv-min-min-etiket">{altEtiket}</span>
            <p className="tv-min-min-baslik">{baslik}</p>
          </div>
          <div className="tv-min-min-fotolar" aria-hidden="true">
            <span className="tv-min-min-kare" />
            <span className="tv-min-min-kare ikincil" />
          </div>
        </div>
      </div>
    );
  }

  if (tema.anahtar === 'vintage') {
    return (
      <div
        className={`tv-min tv-min-vintage tv-min-${boyut}`}
        style={{
          '--tv-damask-url': `url("${TEMA_MINYATUR_VARLIKLARI.vintageDamask}")`,
        }}
      >
        <div className="tv-min-vin-serit" aria-hidden="true" />
        <div className="tv-min-vin-izgara">
          <div className="tv-min-vin-sol">
            <div className="tv-min-vin-tarih-kutu" aria-hidden="true">
              <span className="tv-min-vin-tarih-arka" />
              <img
                src={TEMA_MINYATUR_VARLIKLARI.vintageCerceveYatay}
                alt=""
                className="tv-min-vin-tarih-img"
                draggable={false}
                decoding="async"
              />
            </div>
            <p className="tv-min-vin-baslik">{baslik}</p>
          </div>
          <div className="tv-min-vin-sag" aria-hidden="true">
            <div className="tv-min-vin-cerceve">
              <span className="tv-min-vin-ic-alan" />
              <img
                src={TEMA_MINYATUR_VARLIKLARI.vintageCerceveKare}
                alt=""
                className="tv-min-vin-cerceve-img"
                draggable={false}
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tema.anahtar === 'romantik') {
    return (
      <div
        className={`tv-min tv-min-romantik tv-min-${boyut}`}
        style={{
          '--tv-rom-bg-url': `url("${TEMA_MINYATUR_VARLIKLARI.romantikArkaplan}")`,
        }}
      >
        <div className="tv-min-rom-sahne">
          <div className="tv-min-rom-zarf-kutu" aria-hidden="true">
              <img
                src={TEMA_MINYATUR_VARLIKLARI.romantikZarf}
                alt=""
                className="tv-min-rom-zarf-img"
                draggable={false}
                decoding="async"
                onError={(olay) => {
                  const img = olay.currentTarget;
                  if (img.dataset.nfdDenedi === '1') return;
                  img.dataset.nfdDenedi = '1';
                  img.src = TEMA_MINYATUR_VARLIKLARI.romantikZarfYedek;
                }}
              />
            <span className="tv-min-rom-zarf-yazi">{baslik}</span>
          </div>
          <div className="tv-min-rom-polaroid" aria-hidden="true">
            <img
              src={TEMA_MINYATUR_VARLIKLARI.romantikPolaroid}
              alt=""
              className="tv-min-rom-polaroid-img"
              draggable={false}
              decoding="async"
            />
            <span className="tv-min-rom-polaroid-ic" />
          </div>
        </div>
      </div>
    );
  }

  if (tema.anahtar === 'eglenceli') {
    return (
      <div className={`tv-min tv-min-enerjik tv-min-${boyut}`}>
        <div className="tv-min-en-izgara">
          <div className="tv-min-en-sol" aria-hidden="true">
            <div className="tv-min-en-foto-kart" />
          </div>
          <div className="tv-min-en-sag">
            <span className="tv-min-en-pill">
              {dil === 'en' ? 'SPECIAL EDITION' : 'ÖZEL SAYI'}
            </span>
            <p className="tv-min-en-baslik">
              {baslik}<em>!</em>
            </p>
          </div>
        </div>
        <div className="tv-min-en-bant" aria-hidden="true">
          <span>
            {rozet.toUpperCase()} · {altEtiket.toUpperCase()} · {rozet.toUpperCase()}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`tv-min tv-min-varsayilan tv-min-${boyut}`}
      style={{
        backgroundColor: tema.zeminRengi,
        borderColor: tema.cerceveRengi,
        color: tema.metinRengi,
      }}
    >
      <span className="tv-min-var-etiket" style={{ color: tema.vurguRengi }}>
        {altEtiket}
      </span>
      <p
        className="tv-min-var-baslik"
        style={{ fontFamily: tema.baslikYaziTipi }}
      >
        {baslik}
      </p>
    </div>
  );
}
