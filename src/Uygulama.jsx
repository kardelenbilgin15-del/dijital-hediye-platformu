import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { uygulamaTabanYoluAl } from './veri/varlikYolu';
import { DilSaglayici } from './baglam/DilBaglami';
import { OlusturmaSaglayici } from './baglam/OlusturmaBaglami';
import { UstMenu } from './bilesenler/UstMenu';
import { AltBilgi } from './bilesenler/AltBilgi';
import { AnaSayfa } from './sayfalar/AnaSayfa';
import { OlusturSayfasi } from './sayfalar/OlusturSayfasi';
import { IcerikEklemeSayfasi } from './sayfalar/IcerikEklemeSayfasi';
import { SonOnizlemeSayfasi } from './sayfalar/SonOnizlemeSayfasi';
import { GuvenlikSayfasi } from './sayfalar/GuvenlikSayfasi';
import { YayinlamaSayfasi } from './sayfalar/YayinlamaSayfasi';
import { AliciSayfasi } from './sayfalar/AliciSayfasi';
import { YasalSayfa } from './sayfalar/YasalSayfa';

function UygulamaYerlesimi() {
  const konum = useLocation();
  const olusturmaSayfasiMi =
    konum.pathname === '/olustur' ||
    konum.pathname === '/olustur/icerik' ||
    konum.pathname === '/olustur/onizleme' ||
    konum.pathname === '/olustur/guvenlik' ||
    konum.pathname === '/olustur/yayinla';

  const aliciSayfasiMi =
    konum.pathname === '/hediye' || konum.pathname.startsWith('/hediye/');

  if (olusturmaSayfasiMi) {
    return (
      <Routes>
        <Route path="/olustur" element={<OlusturSayfasi />} />
        <Route path="/olustur/icerik" element={<IcerikEklemeSayfasi />} />
        <Route path="/olustur/onizleme" element={<SonOnizlemeSayfasi />} />
        <Route path="/olustur/guvenlik" element={<GuvenlikSayfasi />} />
        <Route path="/olustur/yayinla" element={<YayinlamaSayfasi />} />
      </Routes>
    );
  }

  if (aliciSayfasiMi) {
    return (
      <Routes>
        <Route path="/hediye/:siteKodu" element={<AliciSayfasi />} />
        <Route path="/hediye" element={<AliciSayfasi />} />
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
        <BrowserRouter basename={uygulamaTabanYoluAl()}>
          <UygulamaYerlesimi />
        </BrowserRouter>
      </OlusturmaSaglayici>
    </DilSaglayici>
  );
}

export default Uygulama;
