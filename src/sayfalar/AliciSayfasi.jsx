import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { AliciErisimFormu } from '../bilesenler/erisim/AliciErisimFormu';
import { KisiselWebSitesi } from '../bilesenler/onizleme/KisiselWebSitesi';
import {
  aliciSablonunuCoz,
  geciciAliciVerisiOku,
  geciciAliciVerisiTemizle,
  hediyeYoluOlustur,
} from '../veri/aliciErisimYardimcilari';
import { siteKoduBicimle } from '../veri/yayinlamaServisi';
import './AliciSayfasi.css';

/**
 * Aşama 6 - Alıcı Erişim ve Hediye Görüntüleme Sayfası (/hediye/:siteKodu)
 * Önce site kodu + şifre doğrulaması ister; doğrulandıktan sonra kişisel hediye web sitesini
 * düzenleme/oluşturma bağlantıları olmadan sunar.
 */
export function AliciSayfasi() {
  const { siteKodu: paramSiteKodu = '' } = useParams();
  const yonlendir = useNavigate();
  const { dil, diliDegistir, ceviri } = useDil();

  const aktifParamKodu = siteKoduBicimle(paramSiteKodu);

  const [acilanVeri, setAcilanVeri] = useState(() =>
    geciciAliciVerisiOku(aktifParamKodu)
  );

  // Ana sayfadan tek seferlik bellek içi aktarım tüketildikten sonra tamponu temizle.
  useEffect(() => {
    const zamanlayici = setTimeout(() => {
      geciciAliciVerisiTemizle();
    }, 0);
    return () => clearTimeout(zamanlayici);
  }, []);

  useEffect(() => {
    setAcilanVeri((onceki) => {
      if (onceki && (!aktifParamKodu || onceki.siteKodu === aktifParamKodu)) {
        return onceki;
      }
      return geciciAliciVerisiOku(aktifParamKodu);
    });
  }, [aktifParamKodu]);

  // Render sırasında kod eşleşmesini doğrula; rota kodu değiştiğinde eski hediye verisi tek kare bile gösterilmez.
  const gecerliAcilanVeri =
    acilanVeri && (!aktifParamKodu || acilanVeri.siteKodu === aktifParamKodu)
      ? acilanVeri
      : null;

  const metin = ceviri.aliciErisim;

  useEffect(() => {
    if (gecerliAcilanVeri) {
      const gunBilgi =
        ceviri.olusturAkisi.ozelGunAdimi.kategoriler[gecerliAcilanVeri.ozelGun];
      const temaBilgi =
        ceviri.tasarimTemalari.ogeler[gecerliAcilanVeri.tasarimTemasi];
      const ozelBaslik = gecerliAcilanVeri.kisiselBilgiler.siteBasligi.trim();
      const sablonBasligi =
        gunBilgi?.ad && temaBilgi?.ad
          ? `${gunBilgi.ad} · ${temaBilgi.ad}`
          : gunBilgi?.ad || '';
      document.title = ozelBaslik || sablonBasligi || metin.sayfaBasligiAcik;
    } else {
      document.title = metin.sayfaBasligi;
    }
    window.scrollTo(0, 0);
  }, [
    gecerliAcilanVeri,
    ceviri.olusturAkisi.ozelGunAdimi.kategoriler,
    ceviri.tasarimTemalari.ogeler,
    metin.sayfaBasligi,
    metin.sayfaBasligiAcik,
  ]);

  const erisimBasarili = (veri) => {
    geciciAliciVerisiTemizle();
    setAcilanVeri(veri);
    if (veri?.siteKodu && veri.siteKodu !== aktifParamKodu) {
      yonlendir(hediyeYoluOlustur(veri.siteKodu), { replace: true });
    }
  };

  const sayfayiKilitle = () => {
    geciciAliciVerisiTemizle();
    setAcilanVeri(null);
  };

  const dilDegistirici = (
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
      <span className="dil-ayrac" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        className={`dil-secenek ${dil === 'en' ? 'aktif' : ''}`}
        aria-pressed={dil === 'en'}
        onClick={() => diliDegistir('en')}
      >
        EN
      </button>
    </div>
  );

  if (gecerliAcilanVeri) {
    const {
      sablon: aliciSablon,
      slotMetinleri: aliciSlotMetinleri,
      slotMedyalari: aliciSlotMedyalari,
    } = aliciSablonunuCoz(gecerliAcilanVeri);

    return (
      <div className="alici-hediye-sayfa">
        <header className="alici-ust-cubuk">
          <div className="alici-ust-cubuk-ic">
            <span className="alici-ust-etiket">{metin.etiket}</span>
            <div className="alici-ust-sag">
              {dilDegistirici}
              <button
                type="button"
                className="alici-kilitle-dugme"
                onClick={sayfayiKilitle}
              >
                {metin.kilitleButonu}
              </button>
            </div>
          </div>
        </header>

        <main className="alici-hediye-ana">
          <KisiselWebSitesi
            ozelGun={gecerliAcilanVeri.ozelGun}
            tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
            kisiselBilgiler={gecerliAcilanVeri.kisiselBilgiler}
            fotograflar={gecerliAcilanVeri.fotograflar}
            videolar={gecerliAcilanVeri.videolar}
            ekBolumler={gecerliAcilanVeri.ekBolumler}
            sablon={aliciSablon}
            slotMetinleri={aliciSlotMetinleri}
            slotMedyalari={aliciSlotMedyalari}
            eksikSlotlariGoster={false}
            aliciGorunumu
          />
        </main>
      </div>
    );
  }

  return (
    <div className="alici-erisim-sayfa">
      <header className="alici-erisim-ust">
        <Link to="/" className="alici-ana-don-baglanti">
          <span aria-hidden="true">←</span>
          <span>{metin.anaSayfayaDon}</span>
        </Link>
        {dilDegistirici}
      </header>

      <main className="alici-erisim-ana">
        <section
          className="alici-erisim-kart"
          aria-labelledby="alici-erisim-baslik"
        >
          <span className="bolum-etiket">{metin.etiket}</span>
          <h1 id="alici-erisim-baslik" className="alici-erisim-baslik">
            {metin.baslik}
          </h1>
          <p className="alici-erisim-aciklama">{metin.aciklama}</p>

          <AliciErisimFormu
            baslangicSiteKodu={paramSiteKodu}
            metin={metin}
            hataSozlugu={ceviri.ozelSayfaGiris.hatalar}
            butonMetni={metin.acButonu}
            onBasarili={erisimBasarili}
          />
        </section>
      </main>
    </div>
  );
}
