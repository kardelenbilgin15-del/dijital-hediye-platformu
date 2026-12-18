import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { useOlusturma } from '../baglam/OlusturmaBaglami';
import { OlusturUstCubuk } from '../bilesenler/olusturma/OlusturUstCubuk';
import { SablonIcerikFormu } from '../bilesenler/icerik/SablonIcerikFormu';
import { SablonMedyaSlotAlani } from '../bilesenler/icerik/SablonMedyaSlotAlani';
import { CanliSiteOnizleme } from '../bilesenler/icerik/CanliSiteOnizleme';
import { toplamMedyaBoyutuHesapla } from '../veri/icerikLimitleri';
import { sifreKurallariniKontrolEt } from '../veri/sifreDogrulama';
import { slotEksikEtiketiAl } from '../veri/slotGosterimYardimcilari';
import './IcerikEklemeSayfasi.css';

/**
 * Aşama 3 Sayfası (/olustur/icerik)
 * Seçilen özel gün ve temaya karşılık gelen şablonun tanımladığı slotları
 * dinamik form olarak sunar ve gerçek tema önizlemesini anında günceller.
 */
export function IcerikEklemeSayfasi() {
  const { dil, ceviri } = useDil();
  const yonlendir = useNavigate();
  const {
    ozelGun,
    tasarimTemasi,
    aktifSablon,
    sablonEksikleri,
    slotMetinleri,
    slotMetiniGuncelle,
    slotMedyalari,
    slotMedyasiAta,
    slotMedyasiSil,
    slotMedyaKadrajGuncelle,
    topluFotografSlotlaraEkle,
    kisiselBilgiler,
    fotograflar,
    videolar,
    ekBolumler,
    hazirlananSifre,
    sifreTekrari,
    yayinlananSite,
  } = useOlusturma();

  const [mobilGorunum, setMobilGorunum] = useState('duzenle');
  const [gosterEksikUyarilari, setGosterEksikUyarilari] = useState(false);
  const metin = ceviri.icerikAkisi;
  const sablonFormMetni = metin.sablonFormu;

  useEffect(() => {
    document.title = metin.sayfaBasligi;
    window.scrollTo(0, 0);
  }, [metin.sayfaBasligi]);

  if (yayinlananSite) {
    return <Navigate to="/olustur/yayinla" replace />;
  }

  if (!ozelGun || !tasarimTemasi || !aktifSablon) {
    return <Navigate to="/olustur" replace />;
  }

  const gunMetni = ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun];
  const temaMetni = ceviri.tasarimTemalari.ogeler[tasarimTemasi];
  const toplamMedyaBoyutu = toplamMedyaBoyutuHesapla(fotograflar, videolar);
  const sifreGecerliMi = sifreKurallariniKontrolEt(
    hazirlananSifre,
    sifreTekrari
  ).gecerliMi;

  const slotaOdaklan = (slotId) => {
    setMobilGorunum('duzenle');
    setTimeout(() => {
      const hedef = document.getElementById(`slot-alan-${slotId}`);
      if (hedef) {
        hedef.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 30);
  };

  const adimaGit = (hedefAdim) => {
    if (hedefAdim === 1 || hedefAdim === 2) {
      yonlendir('/olustur', { state: { adim: hedefAdim } });
      return;
    }
    if (hedefAdim === 4) {
      if (!sablonEksikleri.tamamMi) {
        setGosterEksikUyarilari(true);
        const ilkEksik = sablonEksikleri.eksikZorunluSlotlar[0];
        if (ilkEksik) {
          slotaOdaklan(ilkEksik.slotId);
        }
        return;
      }
      yonlendir('/olustur/guvenlik');
      return;
    }
    if (hedefAdim === 5 && sablonEksikleri.tamamMi && sifreGecerliMi) {
      yonlendir('/olustur/yayinla');
    }
  };

  return (
    <div className="olustur-kabuk">
      <OlusturUstCubuk
        aktifAdim={3}
        onAdimaGit={adimaGit}
        ozelGunSecildiMi={Boolean(ozelGun)}
        temaSecildiMi={Boolean(tasarimTemasi)}
        icerikTamamMi={sablonEksikleri.tamamMi}
        sifreGecerliMi={sifreGecerliMi}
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

          {/* Zorunlu Slot İlerleme Çubuğu */}
          <div
            className={`sablon-durum-seridi ${
              sablonEksikleri.tamamMi ? 'tamam' : 'eksik'
            }`}
            aria-live="polite"
          >
            <div className="sablon-durum-ust">
              <strong>
                {sablonEksikleri.tamamMi
                  ? sablonFormMetni.tumZorunlularTamam
                  : sablonFormMetni.zorunluIlerlemeBilgisi
                      .replace('{dolu}', String(sablonEksikleri.doluZorunluSayisi))
                      .replace(
                        '{toplam}',
                        String(sablonEksikleri.toplamZorunluSayisi)
                      )}
              </strong>
            </div>

            {!sablonEksikleri.tamamMi &&
              sablonEksikleri.eksikZorunluSlotlar.length > 0 && (
                <div className="sablon-eksik-hap-grubu">
                  {sablonEksikleri.eksikZorunluSlotlar.map((eksik) => (
                    <button
                      key={eksik.slotId}
                      type="button"
                      className="sablon-eksik-hap"
                      onClick={() => slotaOdaklan(eksik.slotId)}
                    >
                      {slotEksikEtiketiAl(eksik, dil)}
                    </button>
                  ))}
                </div>
              )}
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
              <SablonIcerikFormu
                sablon={aktifSablon}
                slotMetinleri={slotMetinleri}
                onSlotMetiniDegistir={slotMetiniGuncelle}
                gosterEksikUyarilari={gosterEksikUyarilari}
              />

              <SablonMedyaSlotAlani
                sablon={aktifSablon}
                slotMedyalari={slotMedyalari}
                toplamMedyaBoyutu={toplamMedyaBoyutu}
                onTopluFotografEkle={topluFotografSlotlaraEkle}
                onSlotMedyasiAta={slotMedyasiAta}
                onSlotMedyasiSil={slotMedyasiSil}
                onSlotMedyaKadrajGuncelle={slotMedyaKadrajGuncelle}
                gosterEksikUyarilari={gosterEksikUyarilari}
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
                sablon={aktifSablon}
                slotMetinleri={slotMetinleri}
                slotMedyalari={slotMedyalari}
                eksikSlotlariGoster
                onSlotSec={slotaOdaklan}
              />
            </div>
          </div>

          {gosterEksikUyarilari && !sablonEksikleri.tamamMi && (
            <div className="sablon-gecis-uyari" role="alert">
              <strong>{sablonFormMetni.eksikZorunluOzetBaslik}</strong>{' '}
              <span>
                {sablonEksikleri.eksikZorunluSlotlar
                  .map((eksik) => slotEksikEtiketiAl(eksik, dil))
                  .join(' · ')}
              </span>
            </div>
          )}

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

              <Link to="/olustur/onizleme" className="dugme dugme-ikincil">
                <span>{metin.altCubuk.sonOnizlemeButonu}</span>
              </Link>

              <button
                type="button"
                className="dugme dugme-birincil"
                onClick={() => adimaGit(4)}
              >
                <span>{metin.altCubuk.guvenligeGecButonu}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
