import { useId, useRef, useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import './FotografYuklemeAlani.css';

const DESTEKLENEN_GORSEL_TURLERI = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];
const MAKS_FOTOGRAF_BOYUTU = 10 * 1024 * 1024; // 10 MB

/**
 * Aşama 3 - Çoklu Fotoğraf Yükleme, Sürükle-Bırak, Silme ve Sıralama Bileşeni.
 */
export function FotografYuklemeAlani({
  fotograflar,
  onFotografEkle,
  onFotografSil,
  onFotografSirala,
}) {
  const { ceviri } = useDil();
  const metin = ceviri.icerikAkisi.fotografYukleme;
  const dosyaInputId = useId();
  const dosyaInputRef = useRef(null);

  const [surukleniyorMu, setSurukleniyorMu] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');

  const dosyalariIsle = (dosyaListesi) => {
    const dosyalar = Array.from(dosyaListesi || []);
    if (!dosyalar.length) return;

    const gecerliler = [];
    let turHatasi = false;
    let boyutHatasi = false;

    dosyalar.forEach((dosya) => {
      const uzantiGecerliMi =
        !dosya.type && /\.(jpe?g|png|webp|gif)$/i.test(dosya.name);
      if (!DESTEKLENEN_GORSEL_TURLERI.includes(dosya.type) && !uzantiGecerliMi) {
        turHatasi = true;
        return;
      }
      if (dosya.size > MAKS_FOTOGRAF_BOYUTU) {
        boyutHatasi = true;
        return;
      }
      gecerliler.push(dosya);
    });

    if (turHatasi) {
      setHataMesaji(metin.gecersizTurHatasi);
    } else if (boyutHatasi) {
      setHataMesaji(metin.boyutAsimiHatasi);
    } else {
      setHataMesaji('');
    }

    if (gecerliler.length > 0) {
      onFotografEkle(gecerliler);
    }
  };

  const dosyaSecildi = (olay) => {
    dosyalariIsle(olay.target.files);
    olay.target.value = '';
  };

  const suruklemeUzerinde = (olay) => {
    olay.preventDefault();
    setSurukleniyorMu(true);
  };

  const suruklemeAyrildi = (olay) => {
    olay.preventDefault();
    if (!olay.currentTarget.contains(olay.relatedTarget)) {
      setSurukleniyorMu(false);
    }
  };

  const birakildi = (olay) => {
    olay.preventDefault();
    setSurukleniyorMu(false);
    dosyalariIsle(olay.dataTransfer.files);
  };

  return (
    <section className="icerik-kart-bolum" aria-labelledby="fotograf-yukleme-baslik">
      <div className="icerik-bolum-baslik-alani">
        <div className="bolum-baslik-sayac-satir">
          <h2 id="fotograf-yukleme-baslik" className="icerik-bolum-baslik">
            {metin.baslik}
          </h2>
          {fotograflar.length > 0 && (
            <span className="medya-sayac-rozet">
              {fotograflar.length} {metin.adetBilgisi}
            </span>
          )}
        </div>
        <p className="icerik-bolum-aciklama">{metin.altAciklama}</p>
      </div>

      <div
        className={`birakma-alani ${surukleniyorMu ? 'surukleniyor' : ''}`}
        onDragOver={suruklemeUzerinde}
        onDragLeave={suruklemeAyrildi}
        onDrop={birakildi}
      >
        <input
          ref={dosyaInputRef}
          id={dosyaInputId}
          type="file"
          multiple
          accept={DESTEKLENEN_GORSEL_TURLERI.join(',')}
          className="ekran-okuyucu-gizli"
          onChange={dosyaSecildi}
        />

        <p className="birakma-baslik">{metin.birakmaAlaniBaslik}</p>
        <button
          type="button"
          className="dugme dugme-ikincil dugme-kucuk"
          onClick={() => dosyaInputRef.current?.click()}
        >
          {metin.dosyaSecButonu}
        </button>

        <p className="birakma-bilgi">
          {metin.desteklenenTurler} · {metin.maksBoyutNotu}
        </p>
      </div>

      {hataMesaji && (
        <p className="medya-hata-mesaji" role="alert">
          {hataMesaji}
        </p>
      )}

      {fotograflar.length > 0 && (
        <div className="fotograf-izgara">
          {fotograflar.map((foto, indeks) => (
            <article key={foto.id} className="fotograf-kucuk-kart">
              <div className="fotograf-kucuk-cerceve">
                <img
                  src={foto.onizlemeUrl}
                  alt={foto.ad}
                  className="fotograf-kucuk-gorsel"
                />
                <span className="fotograf-sira-rozet">
                  {metin.siraEtiketi} {indeks + 1}
                </span>
              </div>

              <p className="fotograf-dosya-adi" title={foto.ad}>
                {foto.ad}
              </p>

              <div className="fotograf-kart-eylemler">
                <div className="sira-dugmeleri">
                  <button
                    type="button"
                    className="sira-dugme"
                    aria-label={metin.solaTasiAria}
                    disabled={indeks === 0}
                    onClick={() => onFotografSirala(foto.id, 'geri')}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="sira-dugme"
                    aria-label={metin.sagaTasiAria}
                    disabled={indeks === fotograflar.length - 1}
                    onClick={() => onFotografSirala(foto.id, 'ileri')}
                  >
                    →
                  </button>
                </div>

                <button
                  type="button"
                  className="medya-sil-dugme"
                  onClick={() => onFotografSil(foto.id)}
                >
                  {metin.silButonu}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
