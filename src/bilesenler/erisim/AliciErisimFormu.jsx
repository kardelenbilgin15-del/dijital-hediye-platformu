import { useEffect, useId, useRef, useState } from 'react';
import {
  siteErisimDogrula,
  siteKoduBicimle,
} from '../../veri/yayinlamaServisi';
import {
  aliciVerisiNormalizeEt,
  erisimGirdileriniDogrula,
  erisimHataMetniOlustur,
} from '../../veri/aliciErisimYardimcilari';
import './AliciErisimFormu.css';

/**
 * Site kodu + şifre girişi ve sunucu doğrulaması için ortak alıcı erişim formu.
 * Şifre yalnızca bileşen belleğinde tutulur; hiçbir tarayıcı depolamasına yazılmaz.
 */
export function AliciErisimFormu({
  baslangicSiteKodu = '',
  metin,
  hataSozlugu,
  butonMetni,
  onBasarili,
}) {
  const kodAlaniId = useId();
  const sifreAlaniId = useId();

  const [siteKodu, setSiteKodu] = useState(() =>
    siteKoduBicimle(baslangicSiteKodu)
  );
  const [sifre, setSifre] = useState('');
  const [sifreyiGoster, setSifreyiGoster] = useState(false);
  const [dogrulaniyorMu, setDogrulaniyorMu] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');
  const istekAktifRef = useRef(false);

  useEffect(() => {
    setSiteKodu(siteKoduBicimle(baslangicSiteKodu));
    setSifre('');
    setHataMesaji('');
  }, [baslangicSiteKodu]);

  const formuGonder = async (olay) => {
    olay.preventDefault();
    if (istekAktifRef.current) return;

    const dogrulama = erisimGirdileriniDogrula(siteKodu, sifre);
    if (!dogrulama.gecerliMi) {
      setHataMesaji(erisimHataMetniOlustur(dogrulama.hataKodu, hataSozlugu));
      return;
    }

    istekAktifRef.current = true;
    setDogrulaniyorMu(true);
    setHataMesaji('');

    try {
      const yanit = await siteErisimDogrula({
        siteKodu: dogrulama.siteKodu,
        sifre,
      });

      const hazirVeri = aliciVerisiNormalizeEt(yanit, dogrulama.siteKodu);
      if (!hazirVeri) {
        setHataMesaji(erisimHataMetniOlustur('SUNUCU_HATASI', hataSozlugu));
        return;
      }

      // Şifre doğrulandıktan hemen sonra bellekten temizlenir.
      setSifre('');
      setSifreyiGoster(false);
      onBasarili?.(hazirVeri);
    } catch (hata) {
      setHataMesaji(erisimHataMetniOlustur(hata, hataSozlugu));
    } finally {
      istekAktifRef.current = false;
      setDogrulaniyorMu(false);
    }
  };

  return (
    <form className="alici-erisim-form" onSubmit={formuGonder} noValidate>
      <div className="alici-form-alan">
        <label htmlFor={kodAlaniId} className="form-etiket">
          {metin.siteKoduEtiketi}
        </label>
        <input
          id={kodAlaniId}
          type="text"
          className="alici-kod-girdi"
          placeholder={metin.siteKoduYerTutucu}
          value={siteKodu}
          onChange={(olay) => {
            setSiteKodu(siteKoduBicimle(olay.target.value));
            if (hataMesaji) setHataMesaji('');
          }}
          maxLength={14}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          disabled={dogrulaniyorMu}
        />
      </div>

      <div className="alici-form-alan">
        <label htmlFor={sifreAlaniId} className="form-etiket">
          {metin.sifreEtiketi}
        </label>
        <div className="sifre-girdi-kapsam">
          <input
            id={sifreAlaniId}
            type={sifreyiGoster ? 'text' : 'password'}
            className="sifre-girdi"
            placeholder={metin.sifreYerTutucu}
            value={sifre}
            onChange={(olay) => {
              setSifre(olay.target.value);
              if (hataMesaji) setHataMesaji('');
            }}
            autoComplete="off"
            disabled={dogrulaniyorMu}
          />
          <button
            type="button"
            className="sifre-gorunurluk-dugme"
            aria-label={
              sifreyiGoster ? metin.sifreyiGizle : metin.sifreyiGoster
            }
            onClick={() => setSifreyiGoster((onceki) => !onceki)}
            disabled={dogrulaniyorMu}
          >
            {sifreyiGoster ? (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c5 0 9 4.2 10 7-.4 1.2-1.3 2.7-2.6 4" />
                <path d="M6.6 6.6C4.4 8.1 2.9 10.3 2 12c1 2.8 5 7 10 7 1.7 0 3.3-.5 4.7-1.2" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {hataMesaji && (
        <p className="alici-form-hata" role="alert">
          {hataMesaji}
        </p>
      )}

      <button
        type="submit"
        className="dugme dugme-birincil alici-gonder-dugme"
        disabled={dogrulaniyorMu}
        aria-busy={dogrulaniyorMu}
      >
        {dogrulaniyorMu ? metin.dogrulaniyor : butonMetni}
      </button>

      <p className="gizlilik-kisa-not">
        <svg
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <rect x="4" y="11" width="16" height="10" rx="1.5" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        <span>{metin.gizlilikNotu}</span>
      </p>
    </form>
  );
}
