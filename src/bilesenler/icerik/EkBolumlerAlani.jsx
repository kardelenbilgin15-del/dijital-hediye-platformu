import { useDil } from '../../baglam/DilBaglami';
import './EkBolumlerAlani.css';

/**
 * Aşama 3 - İsteğe Bağlı Kişisel İçerik Bölümleri Bileşeni.
 * Kullanıcının örnek başlıklardan veya sıfırdan özel bölümler eklemesini sağlar.
 */
export function EkBolumlerAlani({
  ekBolumler,
  onBolumEkle,
  onBolumGuncelle,
  onBolumSil,
  onBolumSirala,
}) {
  const { ceviri } = useDil();
  const metin = ceviri.icerikAkisi.ekBolumler;

  return (
    <section className="icerik-kart-bolum" aria-labelledby="ek-bolumler-baslik">
      <div className="icerik-bolum-baslik-alani">
        <h2 id="ek-bolumler-baslik" className="icerik-bolum-baslik">
          {metin.baslik}
        </h2>
        <p className="icerik-bolum-aciklama">{metin.altAciklama}</p>
      </div>

      <div className="sablon-ekleme-alani">
        <span className="alan-etiket">{metin.hazirSablonlarBaslik}</span>
        <div className="sablon-dugme-grubu">
          {metin.sablonlar.map((sablonBaslik) => (
            <button
              key={sablonBaslik}
              type="button"
              className="sablon-ekle-dugme"
              onClick={() => onBolumEkle(sablonBaslik, '')}
            >
              + {sablonBaslik}
            </button>
          ))}
          <button
            type="button"
            className="sablon-ekle-dugme sablon-bos-dugme"
            onClick={() => onBolumEkle('', '')}
          >
            {metin.bosBolumButonu}
          </button>
        </div>
      </div>

      {ekBolumler.length > 0 && (
        <div className="ek-bolum-listesi">
          {ekBolumler.map((bolum, indeks) => {
            const baslikInputId = `ek-bolum-baslik-${bolum.id}`;
            const icerikInputId = `ek-bolum-icerik-${bolum.id}`;

            return (
              <article key={bolum.id} className="ek-bolum-karti">
                <div className="ek-bolum-kart-ust">
                  <span className="ek-bolum-no">
                    {String(indeks + 1).padStart(2, '0')}
                  </span>

                  <div className="ek-bolum-eylemler">
                    <button
                      type="button"
                      className="sira-dugme"
                      aria-label={metin.yukariTasiAria}
                      disabled={indeks === 0}
                      onClick={() => onBolumSirala(bolum.id, 'yukari')}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="sira-dugme"
                      aria-label={metin.asagiTasiAria}
                      disabled={indeks === ekBolumler.length - 1}
                      onClick={() => onBolumSirala(bolum.id, 'asagi')}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="medya-sil-dugme"
                      onClick={() => onBolumSil(bolum.id)}
                    >
                      {metin.silButonu}
                    </button>
                  </div>
                </div>

                <div className="form-alan">
                  <label htmlFor={baslikInputId} className="alan-etiket">
                    {metin.bolumBaslikEtiket}
                  </label>
                  <input
                    id={baslikInputId}
                    type="text"
                    className="alan-girdi"
                    placeholder={metin.bolumBaslikYerTutucu}
                    value={bolum.baslik}
                    onChange={(olay) =>
                      onBolumGuncelle(bolum.id, 'baslik', olay.target.value)
                    }
                    maxLength={80}
                  />
                </div>

                <div className="form-alan">
                  <label htmlFor={icerikInputId} className="alan-etiket">
                    {metin.bolumIcerikEtiket}
                  </label>
                  <textarea
                    id={icerikInputId}
                    rows={3}
                    className="alan-girdi ek-bolum-metin"
                    placeholder={metin.bolumIcerikYerTutucu}
                    value={bolum.icerik}
                    onChange={(olay) =>
                      onBolumGuncelle(bolum.id, 'icerik', olay.target.value)
                    }
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
