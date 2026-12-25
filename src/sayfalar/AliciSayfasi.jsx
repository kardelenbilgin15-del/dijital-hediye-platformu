import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { AliciErisimFormu } from '../bilesenler/erisim/AliciErisimFormu';
import { AnnelereGunuCicekToreni } from '../bilesenler/erisim/AnnelereGunuCicekToreni';
import { ArkadaslikAnilarToreni } from '../bilesenler/erisim/ArkadaslikAnilarToreni';
import { BabalarGunuIzToreni } from '../bilesenler/erisim/BabalarGunuIzToreni';
import { DogumGunuPastaToreni } from '../bilesenler/erisim/DogumGunuPastaToreni';
import { MezuniyetAgacToreni } from '../bilesenler/erisim/MezuniyetAgacToreni';
import { SanaOzelEvrenToreni } from '../bilesenler/erisim/SanaOzelEvrenToreni';
import { SevgililerGunuKalpToreni } from '../bilesenler/erisim/SevgililerGunuKalpToreni';
import { TesekkurNotToreni } from '../bilesenler/erisim/TesekkurNotToreni';
import { YeniIsBasariYildizToreni } from '../bilesenler/erisim/YeniIsBasariYildizToreni';
import { YildonumuMektupToreni } from '../bilesenler/erisim/YildonumuMektupToreni';
import { KisiselWebSitesi } from '../bilesenler/onizleme/KisiselWebSitesi';
import {
  aliciSablonunuCoz,
  geciciAliciVerisiOku,
  geciciAliciVerisiTemizle,
  hediyeYoluOlustur,
} from '../veri/aliciErisimYardimcilari';
import { dogumGunuToreniGerekliMi } from '../veri/dogumGunuToreniVerisi';
import { faz35ToreniTipiGetir } from '../veri/faz35TorenleriVerisi';
import { girisToreniTipiGetir } from '../veri/girisTorenleriVerisi';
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
  const [torenTamamlandi, setTorenTamamlandi] = useState(false);

  // Ana sayfadan tek seferlik bellek içi aktarım tüketildikten sonra tamponu temizle.
  useEffect(() => {
    const zamanlayici = setTimeout(() => {
      geciciAliciVerisiTemizle();
    }, 0);
    return () => clearTimeout(zamanlayici);
  }, []);

  useEffect(() => {
    setTorenTamamlandi(false);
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
    setTorenTamamlandi(false);
    setAcilanVeri(veri);
    if (veri?.siteKodu && veri.siteKodu !== aktifParamKodu) {
      yonlendir(hediyeYoluOlustur(veri.siteKodu), { replace: true });
    }
  };

  const sayfayiKilitle = () => {
    geciciAliciVerisiTemizle();
    setTorenTamamlandi(false);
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
    const torenGosterilsinMi =
      dogumGunuToreniGerekliMi(gecerliAcilanVeri) && !torenTamamlandi;

    if (torenGosterilsinMi) {
      return (
        <DogumGunuPastaToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.dogumGunuToreni}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    const faz34TorenTipi = !torenTamamlandi
      ? girisToreniTipiGetir(gecerliAcilanVeri)
      : null;

    if (faz34TorenTipi === 'yildonumu') {
      return (
        <YildonumuMektupToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.yildonumuToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    if (faz34TorenTipi === 'sevgililerGunu') {
      return (
        <SevgililerGunuKalpToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.sevgililerGunuToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    if (faz34TorenTipi === 'annelerGunu') {
      return (
        <AnnelereGunuCicekToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.annelerGunuToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    const faz35TorenTipi = !torenTamamlandi
      ? faz35ToreniTipiGetir(gecerliAcilanVeri)
      : null;

    if (faz35TorenTipi === 'babalarGunu') {
      return (
        <BabalarGunuIzToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.babalarGunuToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    if (faz35TorenTipi === 'arkadaslik') {
      return (
        <ArkadaslikAnilarToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.arkadaslikToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    if (faz35TorenTipi === 'mezuniyet') {
      return (
        <MezuniyetAgacToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.mezuniyetToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    if (faz35TorenTipi === 'yeniIsBasari') {
      return (
        <YeniIsBasariYildizToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.yeniIsBasariToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    if (faz35TorenTipi === 'tesekkur') {
      return (
        <TesekkurNotToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.tesekkurToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    if (faz35TorenTipi === 'sanaOzel') {
      return (
        <SanaOzelEvrenToreni
          tasarimTemasi={gecerliAcilanVeri.tasarimTemasi}
          ceviriTorenMetni={metin.sanaOzelToreni}
          atlaMetni={metin.atlaButonu}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      );
    }

    const {
      sablon: aliciSablon,
      slotMetinleri: aliciSlotMetinleri,
      slotMedyalari: aliciSlotMedyalari,
    } = aliciSablonunuCoz(gecerliAcilanVeri);

    return (
      <div
        className={`alici-hediye-sayfa ${
          dogumGunuToreniGerekliMi(gecerliAcilanVeri) ||
          Boolean(girisToreniTipiGetir(gecerliAcilanVeri)) ||
          Boolean(faz35ToreniTipiGetir(gecerliAcilanVeri))
            ? 'alici-toren-sonrasi-acilis'
            : ''
        }`.trim()}
      >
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
