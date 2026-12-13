import { useDil } from '../../baglam/DilBaglami';
import { olusturmaOzelGunleri } from '../../veri/olusturmaVerisi';
import { OzelGunGorseli } from './OzelGunGorseli';
import './OzelGunSecimAdimi.css';

/**
 * Oluşturma Akışı - Adım 1: Özel Gün Seçimi
 * Kullanıcının 10 kategoriden yalnızca birini seçmesini sağlar.
 */
export function OzelGunSecimAdimi({ seciliGun, onGunSec, onDevamEt }) {
  const { ceviri } = useDil();
  const metin = ceviri.olusturAkisi.ozelGunAdimi;

  return (
    <section className="olustur-adim" aria-labelledby="adim-ozel-gun-baslik">
      <div className="adim-baslik-alani">
        <span className="bolum-etiket">{metin.etiket}</span>
        <h1 id="adim-ozel-gun-baslik" className="bolum-baslik">
          {metin.baslik}
        </h1>
        <p className="bolum-alt-metin">{metin.aciklama}</p>
      </div>

      <div
        className="ozel-gun-kart-izgara"
        role="radiogroup"
        aria-label={metin.baslik}
      >
        {olusturmaOzelGunleri.map((gun) => {
          const kategoriMetni = metin.kategoriler[gun.anahtar];
          const seciliMi = seciliGun === gun.anahtar;

          return (
            <button
              key={gun.anahtar}
              type="button"
              role="radio"
              aria-checked={seciliMi}
              className={`ozel-gun-secim-karti ${seciliMi ? 'secili' : ''}`}
              onClick={() => onGunSec(gun.anahtar)}
            >
              <span
                className={`secim-onay-rozeti ${seciliMi ? 'gorunur' : ''}`}
                aria-hidden="true"
              >
                ✓
              </span>

              <OzelGunGorseli
                anahtar={gun.anahtar}
                zeminRengi={gun.kartZemin}
                vurguRengi={gun.vurguRengi}
                sira={gun.sira}
              />

              <div className="ozel-gun-kart-metin">
                <h2 className="ozel-gun-kart-baslik">{kategoriMetni.ad}</h2>
                <p className="ozel-gun-kart-aciklama">{kategoriMetni.aciklama}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="adim-alt-cubuk">
        <p className="adim-durum-notu" aria-live="polite">
          {seciliGun
            ? `${metin.seciliRozeti}: ${metin.kategoriler[seciliGun].ad}`
            : metin.uyariMetni}
        </p>

        <button
          type="button"
          className="dugme dugme-birincil"
          disabled={!seciliGun}
          onClick={onDevamEt}
        >
          <span>{metin.devamEt}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
