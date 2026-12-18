import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { useOlusturma } from '../baglam/OlusturmaBaglami';
import { olusturmaOzelGunleri } from '../veri/olusturmaVerisi';
import { tasarimTemalariVerisi } from '../veri/tasarimTemalariVerisi';
import { OlusturUstCubuk } from '../bilesenler/olusturma/OlusturUstCubuk';
import { sifreKurallariniKontrolEt } from '../veri/sifreDogrulama';
import { OzelGunSecimAdimi } from '../bilesenler/olusturma/OzelGunSecimAdimi';
import { TemaSecimAdimi } from '../bilesenler/olusturma/TemaSecimAdimi';
import './OlusturSayfasi.css';

/**
 * Bağımsız Hediye Oluşturma Deneyimi (/olustur)
 * Adım 1 (Özel Gün Seçimi) ve Adım 2 (Tasarım Teması Seçimi) akışını yönetir.
 * Adım 2 tamamlandığında Adım 3 (/olustur/icerik) sayfasına yönlendirir.
 */
export function OlusturSayfasi() {
  const { ceviri } = useDil();
  const {
    ozelGun,
    setOzelGun,
    tasarimTemasi,
    setTasarimTemasi,
    sablonEksikleri,
    hazirlananSifre,
    sifreTekrari,
    yayinlananSite,
  } = useOlusturma();
  const [aramaParametreleri, setAramaParametreleri] = useSearchParams();
  const konum = useLocation();
  const yonlendir = useNavigate();

  const baslangicGun = aramaParametreleri.get('gun');
  const baslangicTema = aramaParametreleri.get('tema');

  useEffect(() => {
    let parametreIslendi = false;
    if (baslangicGun && olusturmaOzelGunleri.some((g) => g.anahtar === baslangicGun)) {
      setOzelGun(baslangicGun);
      parametreIslendi = true;
    }
    if (
      baslangicTema &&
      tasarimTemalariVerisi.some((t) => t.anahtar === baslangicTema)
    ) {
      setTasarimTemasi(baslangicTema);
      parametreIslendi = true;
    }
    if (parametreIslendi) {
      setAramaParametreleri({}, { replace: true, state: konum.state });
    }
  }, [
    baslangicGun,
    baslangicTema,
    konum.state,
    setAramaParametreleri,
    setOzelGun,
    setTasarimTemasi,
  ]);

  const baslangicAdimi =
    konum.state?.adim === 2 && ozelGun ? 2 : 1;

  const [aktifAdim, setAktifAdim] = useState(baslangicAdimi);

  useEffect(() => {
    if (konum.state?.adim === 2 && ozelGun) {
      setAktifAdim(2);
    } else if (konum.state?.adim === 1) {
      setAktifAdim(1);
    }
  }, [konum.state, ozelGun]);

  useEffect(() => {
    document.title = ceviri.olusturAkisi.sayfaBasligi;
  }, [ceviri.olusturAkisi.sayfaBasligi]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [aktifAdim]);

  const sifreGecerliMi = sifreKurallariniKontrolEt(
    hazirlananSifre,
    sifreTekrari
  ).gecerliMi;

  const adimaGit = (hedefAdim) => {
    if (hedefAdim === 1) {
      setAktifAdim(1);
      yonlendir(`${konum.pathname}${konum.search}`, {
        replace: true,
        state: { adim: 1 },
      });
      return;
    }
    if (hedefAdim === 2 && ozelGun) {
      setAktifAdim(2);
      yonlendir(`${konum.pathname}${konum.search}`, {
        replace: true,
        state: { adim: 2 },
      });
      return;
    }
    if (hedefAdim === 3 && ozelGun && tasarimTemasi) {
      yonlendir('/olustur/icerik');
      return;
    }
    if (hedefAdim === 4 && ozelGun && tasarimTemasi && sablonEksikleri.tamamMi) {
      yonlendir('/olustur/guvenlik');
      return;
    }
    if (
      hedefAdim === 5 &&
      ozelGun &&
      tasarimTemasi &&
      sablonEksikleri.tamamMi &&
      sifreGecerliMi
    ) {
      yonlendir('/olustur/yayinla');
    }
  };

  if (yayinlananSite) {
    return <Navigate to="/olustur/yayinla" replace />;
  }

  return (
    <div className="olustur-kabuk">
      <OlusturUstCubuk
        aktifAdim={aktifAdim}
        onAdimaGit={adimaGit}
        ozelGunSecildiMi={Boolean(ozelGun)}
        temaSecildiMi={Boolean(tasarimTemasi)}
        icerikTamamMi={sablonEksikleri.tamamMi}
        sifreGecerliMi={sifreGecerliMi}
      />

      <main className="olustur-ana-alan">
        <div className="kapsayici olustur-kapsayici">
          {aktifAdim === 1 && (
            <OzelGunSecimAdimi
              seciliGun={ozelGun}
              onGunSec={setOzelGun}
              onDevamEt={() => adimaGit(2)}
            />
          )}

          {aktifAdim === 2 && (
            <TemaSecimAdimi
              seciliGun={ozelGun}
              seciliTema={tasarimTemasi}
              onTemaSec={setTasarimTemasi}
              onOncekiAdim={() => adimaGit(1)}
              onDevamEt={() => adimaGit(3)}
            />
          )}
        </div>
      </main>
    </div>
  );
}
