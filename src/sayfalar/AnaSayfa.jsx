import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { KahramanBolumu } from '../bilesenler/KahramanBolumu';
import { NasilCalisirBolumu } from '../bilesenler/NasilCalisirBolumu';
import { OzelGunlerBolumu } from '../bilesenler/OzelGunlerBolumu';
import { TasarimTemalariBolumu } from '../bilesenler/TasarimTemalariBolumu';
import { OzelSayfaGirisBolumu } from '../bilesenler/OzelSayfaGirisBolumu';

/**
 * Platformun ana giriş sayfası.
 * Tüm temel bölümleri sırayla bir araya getirir ve bölüm içi kaydırmayı yönetir.
 */
export function AnaSayfa() {
  const { ceviri } = useDil();
  const konum = useLocation();

  useEffect(() => {
    document.title = ceviri.sayfaBasliklari.anaSayfa;
  }, [ceviri.sayfaBasliklari.anaSayfa]);

  useEffect(() => {
    if (konum.hash) {
      const hedefId = konum.hash.replace('#', '');
      const hedef = document.getElementById(hedefId);
      if (hedef) {
        setTimeout(() => {
          hedef.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [konum.hash]);

  return (
    <>
      <KahramanBolumu />
      <NasilCalisirBolumu />
      <OzelGunlerBolumu />
      <TasarimTemalariBolumu />
      <OzelSayfaGirisBolumu />
    </>
  );
}
