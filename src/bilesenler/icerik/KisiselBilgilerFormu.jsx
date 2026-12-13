import { useId, useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import { KISISEL_BILGI_LIMITLERI } from '../../veri/icerikLimitleri';
import './KisiselBilgilerFormu.css';

function sayiBicimle(sayi, dil) {
  return new Intl.NumberFormat(dil === 'en' ? 'en-US' : 'tr-TR').format(sayi);
}

/**
 * Aşama 3 - Kişisel Bilgiler & Mektup Formu
 * Tüm alanlar isteğe bağlıdır, sunucu sınırlarıyla uyumludur ve canlı önizlemeye anında yansır.
 */
export function KisiselBilgilerFormu({
  ozelGun,
  kisiselBilgiler,
  onAlanDegistir,
}) {
  const { dil, ceviri } = useDil();
  const metin = ceviri.icerikAkisi.kisiselBilgiler;
  const [sinirUyarisi, setSinirUyarisi] = useState(null);

  const aliciId = useId();
  const hazirlayanId = useId();
  const baslikId = useId();
  const tarihId = useId();
  const kisaAciklamaId = useId();
  const mesajId = useId();

  const tarihEtiketi =
    (ozelGun && metin.ozelTarihEtiketleri[ozelGun]) ||
    metin.ozelTarihEtiketleri.sanaOzel;

  const metinAlaniniGuncelle = (alan, hamDeger) => {
    const maks = KISISEL_BILGI_LIMITLERI[alan];
    if (maks && hamDeger.length > maks) {
      onAlanDegistir(alan, hamDeger.slice(0, maks));
      setSinirUyarisi({ alan, maks });
      return;
    }
    if (sinirUyarisi?.alan === alan) {
      setSinirUyarisi(null);
    }
    onAlanDegistir(alan, hamDeger);
  };

  const sayacBilgisi = (alan) => {
    const mevcut = (kisiselBilgiler[alan] || '').length;
    const maks = KISISEL_BILGI_LIMITLERI[alan];
    const yakinMi = mevcut >= Math.floor(maks * 0.9);
    const asildiMi =
      sinirUyarisi?.alan === alan || mevcut > maks;

    return {
      mevcut,
      maks,
      sinif: `alan-sayac ${asildiMi ? 'sinirda' : yakinMi ? 'yakin' : ''}`,
      metin: `${sayiBicimle(mevcut, dil)} / ${sayiBicimle(maks, dil)}`,
      uyari: asildiMi
        ? metin.sinirAsildiUyarisi.replace('{maks}', sayiBicimle(maks, dil))
        : null,
    };
  };

  const aliciSayac = sayacBilgisi('aliciAdi');
  const hazirlayanSayac = sayacBilgisi('hazirlayanAdi');
  const baslikSayac = sayacBilgisi('siteBasligi');
  const kisaAciklamaSayac = sayacBilgisi('kisaAciklama');
  const mesajSayac = sayacBilgisi('mesaj');

  return (
    <section className="icerik-kart-bolum" aria-labelledby="kisisel-bilgiler-baslik">
      <div className="icerik-bolum-baslik-alani">
        <h2 id="kisisel-bilgiler-baslik" className="icerik-bolum-baslik">
          {metin.baslik}
        </h2>
        <p className="icerik-bolum-aciklama">{metin.altAciklama}</p>
      </div>

      <div className="form-iki-sutun">
        <div className="form-alan">
          <div className="alan-etiket-satir">
            <label htmlFor={aliciId} className="alan-etiket">
              {metin.aliciAdiEtiket}
            </label>
            <span className={aliciSayac.sinif}>{aliciSayac.metin}</span>
          </div>
          <input
            id={aliciId}
            type="text"
            className="alan-girdi"
            placeholder={metin.aliciAdiYerTutucu}
            value={kisiselBilgiler.aliciAdi}
            onChange={(olay) =>
              metinAlaniniGuncelle('aliciAdi', olay.target.value)
            }
          />
          {aliciSayac.uyari && (
            <p className="alan-uyari-notu" role="status">
              {aliciSayac.uyari}
            </p>
          )}
        </div>

        <div className="form-alan">
          <div className="alan-etiket-satir">
            <label htmlFor={hazirlayanId} className="alan-etiket">
              {metin.hazirlayanAdiEtiket}
            </label>
            <span className={hazirlayanSayac.sinif}>{hazirlayanSayac.metin}</span>
          </div>
          <input
            id={hazirlayanId}
            type="text"
            className="alan-girdi"
            placeholder={metin.hazirlayanAdiYerTutucu}
            value={kisiselBilgiler.hazirlayanAdi}
            onChange={(olay) =>
              metinAlaniniGuncelle('hazirlayanAdi', olay.target.value)
            }
          />
          {hazirlayanSayac.uyari && (
            <p className="alan-uyari-notu" role="status">
              {hazirlayanSayac.uyari}
            </p>
          )}
        </div>
      </div>

      <div className="form-iki-sutun">
        <div className="form-alan">
          <div className="alan-etiket-satir">
            <label htmlFor={baslikId} className="alan-etiket">
              {metin.siteBasligiEtiket}
            </label>
            <span className={baslikSayac.sinif}>{baslikSayac.metin}</span>
          </div>
          <input
            id={baslikId}
            type="text"
            className="alan-girdi"
            placeholder={metin.siteBasligiYerTutucu}
            value={kisiselBilgiler.siteBasligi}
            onChange={(olay) =>
              metinAlaniniGuncelle('siteBasligi', olay.target.value)
            }
          />
          {baslikSayac.uyari && (
            <p className="alan-uyari-notu" role="status">
              {baslikSayac.uyari}
            </p>
          )}
        </div>

        <div className="form-alan">
          <div className="alan-etiket-satir">
            <label htmlFor={tarihId} className="alan-etiket">
              {tarihEtiketi}
            </label>
            <span className="alan-istege-bagli">{metin.ozelTarihNotu}</span>
          </div>
          <input
            id={tarihId}
            type="date"
            className="alan-girdi"
            value={kisiselBilgiler.ozelTarih}
            onChange={(olay) => onAlanDegistir('ozelTarih', olay.target.value)}
          />
        </div>
      </div>

      <div className="form-alan">
        <div className="alan-etiket-satir">
          <label htmlFor={kisaAciklamaId} className="alan-etiket">
            {metin.kisaAciklamaEtiket}
          </label>
          <span className={kisaAciklamaSayac.sinif}>{kisaAciklamaSayac.metin}</span>
        </div>
        <input
          id={kisaAciklamaId}
          type="text"
          className="alan-girdi"
          placeholder={metin.kisaAciklamaYerTutucu}
          value={kisiselBilgiler.kisaAciklama}
          onChange={(olay) =>
            metinAlaniniGuncelle('kisaAciklama', olay.target.value)
          }
        />
        {kisaAciklamaSayac.uyari && (
          <p className="alan-uyari-notu" role="status">
            {kisaAciklamaSayac.uyari}
          </p>
        )}
      </div>

      <div className="form-alan">
        <div className="alan-etiket-satir">
          <label htmlFor={mesajId} className="alan-etiket">
            {metin.mesajEtiket}
          </label>
          <span className={mesajSayac.sinif}>{mesajSayac.metin}</span>
        </div>
        <textarea
          id={mesajId}
          className="alan-girdi alan-coklu-metin"
          rows={6}
          placeholder={metin.mesajYerTutucu}
          value={kisiselBilgiler.mesaj}
          onChange={(olay) =>
            metinAlaniniGuncelle('mesaj', olay.target.value)
          }
        />
        {mesajSayac.uyari && (
          <p className="alan-uyari-notu" role="status">
            {mesajSayac.uyari}
          </p>
        )}
      </div>
    </section>
  );
}
