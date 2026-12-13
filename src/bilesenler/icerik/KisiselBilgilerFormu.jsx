import { useId } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import './KisiselBilgilerFormu.css';

/**
 * Aşama 3 - Kişisel Bilgiler & Mektup Formu
 * Tüm alanlar isteğe bağlıdır ve canlı önizlemeye anında yansır.
 */
export function KisiselBilgilerFormu({
  ozelGun,
  kisiselBilgiler,
  onAlanDegistir,
}) {
  const { ceviri } = useDil();
  const metin = ceviri.icerikAkisi.kisiselBilgiler;

  const aliciId = useId();
  const hazirlayanId = useId();
  const baslikId = useId();
  const tarihId = useId();
  const kisaAciklamaId = useId();
  const mesajId = useId();

  const tarihEtiketi =
    (ozelGun && metin.ozelTarihEtiketleri[ozelGun]) ||
    metin.ozelTarihEtiketleri.sanaOzel;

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
          <label htmlFor={aliciId} className="alan-etiket">
            {metin.aliciAdiEtiket}
          </label>
          <input
            id={aliciId}
            type="text"
            className="alan-girdi"
            placeholder={metin.aliciAdiYerTutucu}
            value={kisiselBilgiler.aliciAdi}
            onChange={(olay) => onAlanDegistir('aliciAdi', olay.target.value)}
            maxLength={60}
          />
        </div>

        <div className="form-alan">
          <label htmlFor={hazirlayanId} className="alan-etiket">
            {metin.hazirlayanAdiEtiket}
          </label>
          <input
            id={hazirlayanId}
            type="text"
            className="alan-girdi"
            placeholder={metin.hazirlayanAdiYerTutucu}
            value={kisiselBilgiler.hazirlayanAdi}
            onChange={(olay) => onAlanDegistir('hazirlayanAdi', olay.target.value)}
            maxLength={60}
          />
        </div>
      </div>

      <div className="form-iki-sutun">
        <div className="form-alan">
          <label htmlFor={baslikId} className="alan-etiket">
            {metin.siteBasligiEtiket}
          </label>
          <input
            id={baslikId}
            type="text"
            className="alan-girdi"
            placeholder={metin.siteBasligiYerTutucu}
            value={kisiselBilgiler.siteBasligi}
            onChange={(olay) => onAlanDegistir('siteBasligi', olay.target.value)}
            maxLength={90}
          />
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
        <label htmlFor={kisaAciklamaId} className="alan-etiket">
          {metin.kisaAciklamaEtiket}
        </label>
        <input
          id={kisaAciklamaId}
          type="text"
          className="alan-girdi"
          placeholder={metin.kisaAciklamaYerTutucu}
          value={kisiselBilgiler.kisaAciklama}
          onChange={(olay) => onAlanDegistir('kisaAciklama', olay.target.value)}
          maxLength={140}
        />
      </div>

      <div className="form-alan">
        <label htmlFor={mesajId} className="alan-etiket">
          {metin.mesajEtiket}
        </label>
        <textarea
          id={mesajId}
          className="alan-girdi alan-coklu-metin"
          rows={6}
          placeholder={metin.mesajYerTutucu}
          value={kisiselBilgiler.mesaj}
          onChange={(olay) => onAlanDegistir('mesaj', olay.target.value)}
        />
      </div>
    </section>
  );
}
