import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { uygulamaTabanYoluAl } from './veri/varlikYolu';
import { DilSaglayici } from './baglam/DilBaglami';
import { OlusturmaSaglayici } from './baglam/OlusturmaBaglami';
import { GeciciTorenQaKumHavuzu } from './bilesenler/erisim/GeciciTorenQaKumHavuzu';
import { GeciciYeniTorenlerQaKumHavuzu } from './bilesenler/erisim/GeciciYeniTorenlerQaKumHavuzu';
import { GeciciFaz35TorenlerQaKumHavuzu } from './bilesenler/erisim/GeciciFaz35TorenlerQaKumHavuzu';
import { GeciciAnimasyonQaKumHavuzu } from './bilesenler/onizleme/GeciciAnimasyonQaKumHavuzu';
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

function UygulamaKok() {
  const konum = useLocation();
  const aramaParametreleri = new URLSearchParams(konum.search);
  const qaParam = aramaParametreleri.get('qa');

  const torenQaModu =
    import.meta.env.DEV &&
    (konum.pathname === '/qa/dogum-gunu-toreni' ||
      (konum.pathname === '/olustur/onizleme' && qaParam === 'toren'));

  if (torenQaModu) {
    return <GeciciTorenQaKumHavuzu />;
  }

  if (import.meta.env.DEV) {
    if (konum.pathname === '/qa/yildonumu-toreni') {
      return <GeciciYeniTorenlerQaKumHavuzu varsayilanGun="yildonumu" />;
    }
    if (konum.pathname === '/qa/sevgililer-gunu-toreni') {
      return <GeciciYeniTorenlerQaKumHavuzu varsayilanGun="sevgililerGunu" />;
    }
    if (konum.pathname === '/qa/anneler-gunu-toreni') {
      return <GeciciYeniTorenlerQaKumHavuzu varsayilanGun="annelerGunu" />;
    }
    if (konum.pathname === '/qa/babalar-gunu-toreni') {
      return <GeciciFaz35TorenlerQaKumHavuzu varsayilanGun="babalarGunu" />;
    }
    if (konum.pathname === '/qa/arkadaslik-toreni') {
      return <GeciciFaz35TorenlerQaKumHavuzu varsayilanGun="arkadaslik" />;
    }
    if (konum.pathname === '/qa/mezuniyet-toreni') {
      return <GeciciFaz35TorenlerQaKumHavuzu varsayilanGun="mezuniyet" />;
    }
    if (konum.pathname === '/qa/yeni-is-toreni') {
      return <GeciciFaz35TorenlerQaKumHavuzu varsayilanGun="yeniIsBasari" />;
    }
    if (konum.pathname === '/qa/tesekkur-toreni') {
      return <GeciciFaz35TorenlerQaKumHavuzu varsayilanGun="tesekkur" />;
    }
    if (konum.pathname === '/qa/sana-ozel-toreni') {
      return <GeciciFaz35TorenlerQaKumHavuzu varsayilanGun="sanaOzel" />;
    }
  }

  const sentetikQaModu =
    import.meta.env.DEV &&
    konum.pathname === '/olustur/onizleme' &&
    qaParam === '1';

  if (sentetikQaModu) {
    return <GeciciAnimasyonQaKumHavuzu />;
  }

  return (
    <OlusturmaSaglayici>
      <UygulamaYerlesimi />
    </OlusturmaSaglayici>
  );
}

/**
 * Ana uygulama kabuğu.
 * Dil sağlayıcı, oluşturma durum sağlayıcı ve yönlendirme yapısını yönetir;
 * oluşturma sayfalarını bağımsız düzende sunar.
 */
export function Uygulama() {
  const torenQaUrlMi =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    (window.location.pathname.endsWith('/qa/dogum-gunu-toreni') ||
      window.location.pathname.endsWith('/qa/yildonumu-toreni') ||
      window.location.pathname.endsWith('/qa/sevgililer-gunu-toreni') ||
      window.location.pathname.endsWith('/qa/anneler-gunu-toreni') ||
      window.location.pathname.endsWith('/qa/babalar-gunu-toreni') ||
      window.location.pathname.endsWith('/qa/arkadaslik-toreni') ||
      window.location.pathname.endsWith('/qa/mezuniyet-toreni') ||
      window.location.pathname.endsWith('/qa/yeni-is-toreni') ||
      window.location.pathname.endsWith('/qa/tesekkur-toreni') ||
      window.location.pathname.endsWith('/qa/sana-ozel-toreni') ||
      new URLSearchParams(window.location.search).get('qa') === 'toren');

  return (
    <DilSaglayici depolamaKullan={!torenQaUrlMi}>
      <BrowserRouter basename={uygulamaTabanYoluAl()}>
        <UygulamaKok />
      </BrowserRouter>
    </DilSaglayici>
  );
}

export default Uygulama;
