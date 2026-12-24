import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { useOlusturma } from '../baglam/OlusturmaBaglami';
import { KisiselWebSitesi } from '../bilesenler/onizleme/KisiselWebSitesi';
import { slotEksikEtiketiAl } from '../veri/slotGosterimYardimcilari';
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
    aktifSablon,
    sablonEksikleri,
    slotMetinleri,
    slotMedyalari,
    kisiselBilgiler,
    fotograflar,
    videolar,
    ekBolumler,
    medyaYukleniyorMu,
    yayinlananSite,
  } = useOlusturma();

  const metin = ceviri.sonOnizleme;
  const sablonFormMetni = ceviri.icerikAkisi.sablonFormu;

  const temaMetni = ceviri.tasarimTemalari.ogeler[tasarimTemasi];
  const gunMetni = ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun];
  const eksikVarMi = !sablonEksikleri.tamamMi;

  useEffect(() => {
    const ozelBaslik = kisiselBilgiler.siteBasligi.trim();
    const varsayilanBaslik =
      gunMetni?.ad && temaMetni?.ad
        ? `${gunMetni.ad} · ${temaMetni.ad}`
        : metin.sayfaBasligi;
    document.title = ozelBaslik || varsayilanBaslik;
    window.scrollTo(0, 0);
  }, [kisiselBilgiler.siteBasligi, gunMetni?.ad, temaMetni?.ad, metin.sayfaBasligi]);

  if (yayinlananSite) {
    return <Navigate to="/olustur/yayinla" replace />;
  }

  if (!ozelGun || !tasarimTemasi || !aktifSablon) {
    return <Navigate to="/olustur" replace />;
  }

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

          <div className="son-onizleme-sag">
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

            {eksikVarMi ? (
              <Link
                to="/olustur/icerik"
                className="son-onizleme-devam engelli"
                aria-disabled="true"
              >
                <span>{metin.yayinlamayaGec}</span>
                <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <Link to="/olustur/guvenlik" className="son-onizleme-devam">
                <span>{metin.yayinlamayaGec}</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>

        {eksikVarMi && (
          <div className="son-onizleme-eksik-serit" role="status">
            <strong>{sablonFormMetni.eksikZorunluOzetBaslik}</strong>{' '}
            <span>
              {sablonEksikleri.eksikZorunluSlotlar
                .map((eksik) => slotEksikEtiketiAl(eksik, dil))
                .join(' · ')}
            </span>
          </div>
        )}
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
            sablon={aktifSablon}
            slotMetinleri={slotMetinleri}
            slotMedyalari={slotMedyalari}
            eksikSlotlariGoster
          />
        )}
      </main>
    </div>
  );
}
