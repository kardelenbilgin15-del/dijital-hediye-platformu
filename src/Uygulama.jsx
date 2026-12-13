import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { DilSaglayici } from './baglam/DilBaglami';
import { OlusturmaSaglayici } from './baglam/OlusturmaBaglami';
import { UstMenu } from './bilesenler/UstMenu';
import { AltBilgi } from './bilesenler/AltBilgi';
import { AnaSayfa } from './sayfalar/AnaSayfa';
import { OlusturSayfasi } from './sayfalar/OlusturSayfasi';
import { IcerikEklemeSayfasi } from './sayfalar/IcerikEklemeSayfasi';
import { SonOnizlemeSayfasi } from './sayfalar/SonOnizlemeSayfasi';
import { YasalSayfa } from './sayfalar/YasalSayfa';

function UygulamaYerlesimi() {
  const konum = useLocation();
  const olusturmaSayfasiMi =
    konum.pathname === '/olustur' ||
    konum.pathname === '/olustur/icerik' ||
    konum.pathname === '/olustur/onizleme';

  if (olusturmaSayfasiMi) {
    return (
      <Routes>
        <Route path="/olustur" element={<OlusturSayfasi />} />
        <Route path="/olustur/icerik" element={<IcerikEklemeSayfasi />} />
        <Route path="/olustur/onizleme" element={<SonOnizlemeSayfasi />} />
      </Routes>
    );
  }

  return (
    <div className="uygulama-kapsam">
      <UstMenu />
      <main>
        <Routes>
          <Route path="/" element={<AnaSayfa />} />
          <Route path="/gizlilik-politikasi" element={<YasalSayfa tur="gizlilik" />} />
          <Route path="/kullanim-kosullari" element={<YasalSayfa tur="kosullar" />} />
          <Route path="*" element={<AnaSayfa />} />
        </Routes>
      </main>
      <AltBilgi />
    </div>
  );
}

/**
 * Ana uygulama kabuğu.
 * Dil sağlayıcı, oluşturma durum sağlayıcı ve yönlendirme yapısını yönetir;
 * oluşturma sayfalarını bağımsız düzende sunar.
 */
export function Uygulama() {
  return (
    <DilSaglayici>
      <OlusturmaSaglayici>
        <BrowserRouter>
          <UygulamaYerlesimi />
        </BrowserRouter>
      </OlusturmaSaglayici>
    </DilSaglayici>
  );
}

export default Uygulama;
