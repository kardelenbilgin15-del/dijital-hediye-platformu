import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { useOlusturma } from '../baglam/OlusturmaBaglami';
import { OlusturUstCubuk } from '../bilesenler/olusturma/OlusturUstCubuk';
import { KisiselBilgilerFormu } from '../bilesenler/icerik/KisiselBilgilerFormu';
import { FotografYuklemeAlani } from '../bilesenler/icerik/FotografYuklemeAlani';
import { VideoYuklemeAlani } from '../bilesenler/icerik/VideoYuklemeAlani';
import { EkBolumlerAlani } from '../bilesenler/icerik/EkBolumlerAlani';
import { CanliSiteOnizleme } from '../bilesenler/icerik/CanliSiteOnizleme';
import { toplamMedyaBoyutuHesapla } from '../veri/icerikLimitleri';
import './IcerikEklemeSayfasi.css';

/**
 * Aşama 3 Sayfası (/olustur/icerik)
 * Kişisel bilgiler, fotoğraf/video yükleme, ek bölümler ve canlı web sitesi önizlemesini sunar.
 */
export function IcerikEklemeSayfasi() {
  const { ceviri } = useDil();
  const yonlendir = useNavigate();
  const {
    ozelGun,
    tasarimTemasi,
    kisiselBilgiler,
    kisiselBilgiGuncelle,
    fotograflar,
    fotografEkle,
    fotografSil,
    fotografSirala,
    videolar,
    videoEkle,
    videoSil,
    ekBolumler,
    ekBolumEkle,
    ekBolumGuncelle,
    ekBolumSil,
    ekBolumSirala,
  } = useOlusturma();

  const [mobilGorunum, setMobilGorunum] = useState('duzenle');
  const metin = ceviri.icerikAkisi;

  useEffect(() => {
    document.title = metin.sayfaBasligi;
    window.scrollTo(0, 0);
  }, [metin.sayfaBasligi]);

  if (!ozelGun || !tasarimTemasi) {
    return <Navigate to="/olustur" replace />;
  }

  const gunMetni = ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun];
  const temaMetni = ceviri.tasarimTemalari.ogeler[tasarimTemasi];
  const toplamMedyaBoyutu = toplamMedyaBoyutuHesapla(fotograflar, videolar);

  const adimaGit = (hedefAdim) => {
    if (hedefAdim === 1 || hedefAdim === 2) {
      yonlendir('/olustur', { state: { adim: hedefAdim } });
    }
  };

  return (
    <div className="olustur-kabuk">
      <OlusturUstCubuk
        aktifAdim={3}
        onAdimaGit={adimaGit}
        ozelGunSecildiMi={Boolean(ozelGun)}
        temaSecildiMi={Boolean(tasarimTemasi)}
      />

      <main className="olustur-ana-alan">
        <div className="kapsayici olustur-kapsayici">
          <div className="icerik-sayfa-ust">
            <div className="adim-baslik-alani">
              <span className="bolum-etiket">{metin.etiket}</span>
              <h1 className="bolum-baslik">{metin.baslik}</h1>
              <p className="bolum-alt-metin">{metin.aciklama}</p>
            </div>

            <div className="icerik-secim-ozetleri">
              <div className="secim-ozet-hap">
                <span className="hap-etiket">{metin.seciliGunEtiketi}</span>
                <strong className="hap-deger">{gunMetni?.ad}</strong>
              </div>
              <div className="secim-ozet-hap">
                <span className="hap-etiket">{metin.seciliTemaEtiketi}</span>
                <strong className="hap-deger">{temaMetni?.ad}</strong>
              </div>
            </div>
          </div>

          {/* Mobil / Tablet Hızlı Sekme Geçişi */}
          <div
            className="mobil-icerik-sekmeler"
            role="tablist"
            aria-label={metin.baslik}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobilGorunum === 'duzenle'}
              className={`mobil-sekme-dugme ${
                mobilGorunum === 'duzenle' ? 'aktif' : ''
              }`}
              onClick={() => setMobilGorunum('duzenle')}
            >
              {metin.mobilSekmeler.duzenle}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobilGorunum === 'onizle'}
              className={`mobil-sekme-dugme ${
                mobilGorunum === 'onizle' ? 'aktif' : ''
              }`}
              onClick={() => setMobilGorunum('onizle')}
            >
              {metin.mobilSekmeler.onizle}
            </button>
          </div>

          <div className="icerik-iki-sutun-izgara">
            <div
              className={`icerik-form-sutunu ${
                mobilGorunum === 'onizle' ? 'mobilde-gizli' : ''
              }`}
            >
              <KisiselBilgilerFormu
                ozelGun={ozelGun}
                kisiselBilgiler={kisiselBilgiler}
                onAlanDegistir={kisiselBilgiGuncelle}
              />

              <FotografYuklemeAlani
                fotograflar={fotograflar}
                toplamMedyaBoyutu={toplamMedyaBoyutu}
                onFotografEkle={fotografEkle}
                onFotografSil={fotografSil}
                onFotografSirala={fotografSirala}
              />

              <VideoYuklemeAlani
                videolar={videolar}
                toplamMedyaBoyutu={toplamMedyaBoyutu}
                onVideoEkle={videoEkle}
                onVideoSil={videoSil}
              />

              <EkBolumlerAlani
                ekBolumler={ekBolumler}
                onBolumEkle={ekBolumEkle}
                onBolumGuncelle={ekBolumGuncelle}
                onBolumSil={ekBolumSil}
                onBolumSirala={ekBolumSirala}
              />
            </div>

            <div
              className={`icerik-onizleme-sutunu ${
                mobilGorunum === 'duzenle' ? 'mobilde-gizli' : ''
              }`}
            >
              <CanliSiteOnizleme
                ozelGun={ozelGun}
                tasarimTemasi={tasarimTemasi}
                kisiselBilgiler={kisiselBilgiler}
                fotograflar={fotograflar}
                videolar={videolar}
                ekBolumler={ekBolumler}
              />
            </div>
          </div>

          <div className="icerik-alt-cubuk">
            <button
              type="button"
              className="dugme dugme-ikincil"
              onClick={() => adimaGit(2)}
            >
              <span aria-hidden="true">←</span>
              <span>{metin.altCubuk.oncekiAdim}</span>
            </button>

            <div className="icerik-alt-sag">
              <div className="icerik-alt-bilgi-grubu">
                <p className="icerik-kayit-notu">{metin.altCubuk.kayitDurumu}</p>
                <p className="icerik-sonraki-not">
                  {metin.altCubuk.sonrakiAsamaBilgisi}
                </p>
              </div>

              <Link to="/olustur/onizleme" className="dugme dugme-birincil">
                <span>{metin.altCubuk.sonOnizlemeButonu}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
