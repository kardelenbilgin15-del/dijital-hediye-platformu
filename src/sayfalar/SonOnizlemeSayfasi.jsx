import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { useOlusturma } from '../baglam/OlusturmaBaglami';
import { KisiselWebSitesi } from '../bilesenler/onizleme/KisiselWebSitesi';
import './SonOnizlemeSayfasi.css';

/**
 * Aşama 4 - Son Kişisel Web Sitesi Önizleme Sayfası (/olustur/onizleme)
 * Platformun düzenleme arayüzünü gizleyerek kullanıcının oluşturduğu gerçek kişisel web sitesini sunar.
 */
export function SonOnizlemeSayfasi() {
  const { dil, diliDegistir, ceviri } = useDil();
  const {
    ozelGun,
    tasarimTemasi,
    kisiselBilgiler,
    fotograflar,
    videolar,
    ekBolumler,
    medyaYukleniyorMu,
  } = useOlusturma();

  const metin = ceviri.sonOnizleme;

  useEffect(() => {
    const ozelBaslik = kisiselBilgiler.siteBasligi.trim();
    document.title = ozelBaslik || metin.sayfaBasligi;
    window.scrollTo(0, 0);
  }, [kisiselBilgiler.siteBasligi, metin.sayfaBasligi]);

  if (!ozelGun || !tasarimTemasi) {
    return <Navigate to="/olustur" replace />;
  }

  const temaMetni = ceviri.tasarimTemalari.ogeler[tasarimTemasi];
  const gunMetni = ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun];

  return (
    <div className="son-onizleme-sayfa">
      <header className="son-onizleme-cubuk">
        <div className="son-onizleme-cubuk-ic">
          <Link to="/olustur/icerik" className="son-onizleme-geri">
            <span aria-hidden="true">←</span>
            <span>{metin.duzenlemeyeDon}</span>
          </Link>

          <div className="son-onizleme-bilgi">
            <span className="son-onizleme-etiket">{metin.onizlemeRozeti}</span>
            <span className="son-onizleme-meta">
              {gunMetni?.ad} · {temaMetni?.ad}
            </span>
          </div>

          <div
            className="dil-degistirici"
            role="group"
            aria-label={ceviri.navigasyon.dilSecimiAria}
          >
            <button
              type="button"
              className={`dil-secenek ${dil === 'tr' ? 'aktif' : ''}`}
              aria-pressed={dil === 'tr'}
              onClick={() => diliDegistir('tr')}
            >
              TR
            </button>
            <span className="dil-ayrac" aria-hidden="true">/</span>
            <button
              type="button"
              className={`dil-secenek ${dil === 'en' ? 'aktif' : ''}`}
              aria-pressed={dil === 'en'}
              onClick={() => diliDegistir('en')}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main className="son-onizleme-ana">
        {medyaYukleniyorMu ? (
          <div className="son-onizleme-yukleniyor" aria-busy="true" />
        ) : (
          <KisiselWebSitesi
            ozelGun={ozelGun}
            tasarimTemasi={tasarimTemasi}
            kisiselBilgiler={kisiselBilgiler}
            fotograflar={fotograflar}
            videolar={videolar}
            ekBolumler={ekBolumler}
          />
        )}
      </main>
    </div>
  );
}
