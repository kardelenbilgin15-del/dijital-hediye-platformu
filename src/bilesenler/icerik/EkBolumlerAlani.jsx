import { useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import { EK_BOLUM_LIMITLERI } from '../../veri/icerikLimitleri';
import './EkBolumlerAlani.css';

function sayiBicimle(sayi, dil) {
  return new Intl.NumberFormat(dil === 'en' ? 'en-US' : 'tr-TR').format(sayi);
}

/**
 * Aşama 3 - İsteğe Bağlı Kişisel İçerik Bölümleri Bileşeni.
 * Kullanıcının en fazla 15 özel bölüm eklemesini, sıralamasını ve sunucu sınırlarıyla uyumlu düzenlemesini sağlar.
 */
export function EkBolumlerAlani({
  ekBolumler,
  onBolumEkle,
  onBolumGuncelle,
  onBolumSil,
  onBolumSirala,
}) {
  const { dil, ceviri } = useDil();
  const metin = ceviri.icerikAkisi.ekBolumler;
  const [alanUyarisi, setAlanUyarisi] = useState(null);
  const [bolumSayisiUyarisi, setBolumSayisiUyarisi] = useState(false);

  const siniraUlasildiMi =
    ekBolumler.length >= EK_BOLUM_LIMITLERI.maksBolumSayisi;
  const siniraYakinMi =
    !siniraUlasildiMi &&
    ekBolumler.length >= EK_BOLUM_LIMITLERI.maksBolumSayisi - 2;

  const bolumEkleGuvenli = (baslik, icerik) => {
    if (ekBolumler.length >= EK_BOLUM_LIMITLERI.maksBolumSayisi) {
      setBolumSayisiUyarisi(true);
      return;
    }
    setBolumSayisiUyarisi(false);
    onBolumEkle(
      baslik.slice(0, EK_BOLUM_LIMITLERI.baslik),
      icerik.slice(0, EK_BOLUM_LIMITLERI.icerik)
    );
  };

  const bolumAlaniGuncelle = (bolumId, alan, hamDeger) => {
    const maks = EK_BOLUM_LIMITLERI[alan];
    if (maks && hamDeger.length > maks) {
      onBolumGuncelle(bolumId, alan, hamDeger.slice(0, maks));
      setAlanUyarisi({ bolumId, alan, maks });
      return;
    }
    if (alanUyarisi?.bolumId === bolumId && alanUyarisi?.alan === alan) {
      setAlanUyarisi(null);
    }
    onBolumGuncelle(bolumId, alan, hamDeger);
  };

  const bolumSilGuvenli = (bolumId) => {
    setBolumSayisiUyarisi(false);
    if (alanUyarisi?.bolumId === bolumId) {
      setAlanUyarisi(null);
    }
    onBolumSil(bolumId);
  };

  return (
    <section className="icerik-kart-bolum" aria-labelledby="ek-bolumler-baslik">
      <div className="icerik-bolum-baslik-alani">
        <div className="bolum-baslik-sayac-satir">
          <h2 id="ek-bolumler-baslik" className="icerik-bolum-baslik">
            {metin.baslik}
          </h2>
          <span
            className={`medya-sayac-rozet ${
              siniraUlasildiMi || siniraYakinMi ? 'ek-bolum-sayac-vurgulu' : ''
            }`}
          >
            {ekBolumler.length} / {EK_BOLUM_LIMITLERI.maksBolumSayisi}{' '}
            {metin.bolumAdetBirimi}
          </span>
        </div>
        <p className="icerik-bolum-aciklama">{metin.altAciklama}</p>
        <p className="ek-bolum-limit-bilgi">{metin.limitBilgisi}</p>
      </div>

      <div className="sablon-ekleme-alani">
        <span className="alan-etiket">{metin.hazirSablonlarBaslik}</span>
        <div className="sablon-dugme-grubu">
          {metin.sablonlar.map((sablonBaslik) => (
            <button
              key={sablonBaslik}
              type="button"
              className="sablon-ekle-dugme"
              disabled={siniraUlasildiMi}
              onClick={() => bolumEkleGuvenli(sablonBaslik, '')}
            >
              + {sablonBaslik}
            </button>
          ))}
          <button
            type="button"
            className="sablon-ekle-dugme sablon-bos-dugme"
            disabled={siniraUlasildiMi}
            onClick={() => bolumEkleGuvenli('', '')}
          >
            {metin.bosBolumButonu}
          </button>
        </div>

        {(siniraUlasildiMi || bolumSayisiUyarisi) && (
          <p className="alan-uyari-notu" role="status">
            {metin.maksBolumUyarisi}
          </p>
        )}

        {siniraYakinMi && (
          <p className="ek-bolum-yaklasma-notu" role="status">
            {metin.siniraYakinUyarisi}
          </p>
        )}
      </div>

      {ekBolumler.length > 0 && (
        <div className="ek-bolum-listesi">
          {ekBolumler.map((bolum, indeks) => {
            const baslikInputId = `ek-bolum-baslik-${bolum.id}`;
            const icerikInputId = `ek-bolum-icerik-${bolum.id}`;

            const baslikUzunluk = (bolum.baslik || '').length;
            const icerikUzunluk = (bolum.icerik || '').length;
            const baslikAsildi =
              (alanUyarisi?.bolumId === bolum.id &&
                alanUyarisi?.alan === 'baslik') ||
              baslikUzunluk > EK_BOLUM_LIMITLERI.baslik;
            const icerikAsildi =
              (alanUyarisi?.bolumId === bolum.id &&
                alanUyarisi?.alan === 'icerik') ||
              icerikUzunluk > EK_BOLUM_LIMITLERI.icerik;
            const baslikYakin =
              baslikUzunluk >= Math.floor(EK_BOLUM_LIMITLERI.baslik * 0.9);
            const icerikYakin =
              icerikUzunluk >= Math.floor(EK_BOLUM_LIMITLERI.icerik * 0.9);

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
                      onClick={() => bolumSilGuvenli(bolum.id)}
                    >
                      {metin.silButonu}
                    </button>
                  </div>
                </div>

                <div className="form-alan">
                  <div className="alan-etiket-satir">
                    <label htmlFor={baslikInputId} className="alan-etiket">
                      {metin.bolumBaslikEtiket}
                    </label>
                    <span
                      className={`alan-sayac ${
                        baslikAsildi ? 'sinirda' : baslikYakin ? 'yakin' : ''
                      }`}
                    >
                      {sayiBicimle(baslikUzunluk, dil)} /{' '}
                      {sayiBicimle(EK_BOLUM_LIMITLERI.baslik, dil)}
                    </span>
                  </div>
                  <input
                    id={baslikInputId}
                    type="text"
                    className="alan-girdi"
                    placeholder={metin.bolumBaslikYerTutucu}
                    value={bolum.baslik}
                    onChange={(olay) =>
                      bolumAlaniGuncelle(bolum.id, 'baslik', olay.target.value)
                    }
                  />
                  {baslikAsildi && (
                    <p className="alan-uyari-notu" role="status">
                      {metin.karakterSinirUyarisi.replace(
                        '{maks}',
                        sayiBicimle(EK_BOLUM_LIMITLERI.baslik, dil)
                      )}
                    </p>
                  )}
                </div>

                <div className="form-alan">
                  <div className="alan-etiket-satir">
                    <label htmlFor={icerikInputId} className="alan-etiket">
                      {metin.bolumIcerikEtiket}
                    </label>
                    <span
                      className={`alan-sayac ${
                        icerikAsildi ? 'sinirda' : icerikYakin ? 'yakin' : ''
                      }`}
                    >
                      {sayiBicimle(icerikUzunluk, dil)} /{' '}
                      {sayiBicimle(EK_BOLUM_LIMITLERI.icerik, dil)}
                    </span>
                  </div>
                  <textarea
                    id={icerikInputId}
                    rows={3}
                    className="alan-girdi ek-bolum-metin"
                    placeholder={metin.bolumIcerikYerTutucu}
                    value={bolum.icerik}
                    onChange={(olay) =>
                      bolumAlaniGuncelle(bolum.id, 'icerik', olay.target.value)
                    }
                  />
                  {icerikAsildi && (
                    <p className="alan-uyari-notu" role="status">
                      {metin.karakterSinirUyarisi.replace(
                        '{maks}',
                        sayiBicimle(EK_BOLUM_LIMITLERI.icerik, dil)
                      )}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
