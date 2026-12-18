import { useNavigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import {
  geciciAliciVerisiKaydet,
  hediyeYoluOlustur,
} from '../veri/aliciErisimYardimcilari';
import { AliciErisimFormu } from './erisim/AliciErisimFormu';
import './OzelSayfaGirisBolumu.css';

/**
 * Ana sayfa "Özel Sayfama Gir" bölümü.
 * Site kodu ve şifre bilgisini site-erisim servisiyle doğrular, başarılı erişimde alıcı sayfasına yönlendirir.
 */
export function OzelSayfaGirisBolumu() {
  const { ceviri } = useDil();
  const yonlendir = useNavigate();
  const metin = ceviri.ozelSayfaGiris;

  const erisimBasarili = (aliciVerisi) => {
    const hedefYol = hediyeYoluOlustur(aliciVerisi.siteKodu);
    if (!hedefYol) return;

    geciciAliciVerisiKaydet(aliciVerisi);
    yonlendir(hedefYol);
  };

  return (
    <section
      id="ozel-sayfa"
      className="bolum ozel-sayfa-bolumu"
      aria-labelledby="ozel-sayfa-baslik"
    >
      <div className="kapsayici">
        <div className="ozel-sayfa-cerceve">
          <div className="ozel-sayfa-sol">
            <span className="bolum-etiket">{metin.bolumEtiketi}</span>
            <h2 id="ozel-sayfa-baslik" className="bolum-baslik">
              {metin.baslik}
            </h2>
            <p className="bolum-alt-metin">{metin.aciklama}</p>
          </div>

          <div className="ozel-sayfa-sag">
            <AliciErisimFormu
              metin={metin}
              hataSozlugu={metin.hatalar}
              butonMetni={metin.girisButonu}
              onBasarili={erisimBasarili}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
