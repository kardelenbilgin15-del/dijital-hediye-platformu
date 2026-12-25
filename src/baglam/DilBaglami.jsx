import { createContext, useContext, useEffect, useState } from 'react';
import { metinler } from '../ceviriler/metinler';

const DilBaglami = createContext(null);

const DIL_DEPOLAMA_ANAHTARI = 'dijital_hediye_dil_tercihi_v1';

function baslangicDiliniOku() {
  try {
    const kayitli = localStorage.getItem(DIL_DEPOLAMA_ANAHTARI);
    return kayitli === 'en' || kayitli === 'tr' ? kayitli : 'tr';
  } catch {
    return 'tr';
  }
}

/**
 * Tüm uygulama genelinde Türkçe (varsayılan) ve İngilizce dil yönetimini sağlar.
 */
export function DilSaglayici({ children, depolamaKullan = true }) {
  const [dil, setDil] = useState(() =>
    depolamaKullan ? baslangicDiliniOku() : 'tr'
  );

  useEffect(() => {
    document.documentElement.lang = dil;
    if (!depolamaKullan) return;
    try {
      localStorage.setItem(DIL_DEPOLAMA_ANAHTARI, dil);
    } catch {
      // Depolama erişilemezse sessizce devam et
    }
  }, [dil, depolamaKullan]);

  const diliDegistir = (yeniDil) => {
    if (yeniDil === 'tr' || yeniDil === 'en') {
      setDil(yeniDil);
    }
  };

  const ceviri = metinler[dil];

  return (
    <DilBaglami.Provider value={{ dil, diliDegistir, ceviri }}>
      {children}
    </DilBaglami.Provider>
  );
}

/**
 * Aktif dil bilgisine ve merkezi çeviri sözlüğüne erişim kancası.
 */
export function useDil() {
  const baglam = useContext(DilBaglami);
  if (!baglam) {
    throw new Error('useDil yalnızca DilSaglayici içinde kullanılabilir.');
  }
  return baglam;
}
