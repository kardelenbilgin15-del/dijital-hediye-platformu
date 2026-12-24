import { Link } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { markaAyari } from '../veri/markaAyari';
import './MarkaAlani.css';

/**
 * Merkezi Marka Alanı Bileşeni — Kutla logosunu oranlarını bozmadan sunar.
 */
export function MarkaAlani({ altAciklamaGoster = false, baglantiOlarak = true, onTikla }) {
  const { dil, ceviri } = useDil();
  const ozelAd = markaAyari.ozelMarkaAdi?.[dil] || 'Kutla';
  const slogan = markaAyari.slogan || '';
  const logoAlt = slogan ? `${ozelAd} — ${slogan}` : ozelAd;

  const icerik = (
    <span className="marka-kapsam">
      {markaAyari.logoGorseli ? (
        <img
          src={markaAyari.logoGorseli}
          alt={logoAlt}
          className="marka-logo"
          draggable={false}
          decoding="async"
        />
      ) : (
        <span className="marka-gecici-cerceve">
          <span className="marka-gecici-metin">
            {ozelAd || ceviri.marka.geciciEtiket}
          </span>
        </span>
      )}
      {altAciklamaGoster && (
        <span className="marka-alt-yazi">{ceviri.marka.altAciklama}</span>
      )}
    </span>
  );

  if (!baglantiOlarak) {
    return <div className="marka-alani">{icerik}</div>;
  }

  return (
    <Link
      to="/"
      className="marka-alani"
      aria-label={ceviri.marka.anaSayfaAria}
      onClick={onTikla}
    >
      {icerik}
    </Link>
  );
}
