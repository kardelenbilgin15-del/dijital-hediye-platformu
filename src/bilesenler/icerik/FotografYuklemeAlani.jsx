import { useId, useRef, useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import {
  boyutMbBicimle,
  DESTEKLENEN_GORSEL_MIMELERI,
  MAKS_FOTOGRAF_SAYISI,
  MAKS_TOPLAM_MEDYA_BOYUTU,
  medyaDosyalariniDogrula,
  toplamMedyaBoyutuHesapla,
} from '../../veri/icerikLimitleri';
import { fotografKadrajStiliAl } from '../../veri/fotografKadraj';
import { FotografKadrajModal } from './FotografKadrajModal';
import './FotografYuklemeAlani.css';

const HATA_KODU_METIN_ANAHTARI = {
  DESTEKLENMEYEN_DOSYA: 'gecersizTurHatasi',
  GECERSIZ_DOSYA_BOYUTU: 'gecersizBoyutHatasi',
  DOSYA_BOYUTU_ASIMI: 'boyutAsimiHatasi',
  DOSYA_SAYISI_ASIMI: 'sayiAsimiHatasi',
  TOPLAM_BOYUT_ASIMI: 'toplamBoyutAsimiHatasi',
};

/**
 * Aşama 3 - Çoklu Fotoğraf Yükleme, Sürükle-Bırak, Silme ve Sıralama Bileşeni.
 */
export function FotografYuklemeAlani({
  fotograflar,
  toplamMedyaBoyutu,
  onFotografEkle,
  onFotografSil,
  onFotografSirala,
  onFotografKadrajGuncelle,
}) {
  const { ceviri } = useDil();
  const metin = ceviri.icerikAkisi.fotografYukleme;
  const dosyaInputId = useId();
  const dosyaInputRef = useRef(null);

  const [surukleniyorMu, setSurukleniyorMu] = useState(false);
  const [hataKodlari, setHataKodlari] = useState([]);
  const [duzenlenenFotoId, setDuzenlenenFotoId] = useState(null);

  const duzenlenenFotograf =
    fotograflar.find((f) => f.id === duzenlenenFotoId) || null;

  const guncelToplamBoyut =
    typeof toplamMedyaBoyutu === 'number'
      ? toplamMedyaBoyutu
      : toplamMedyaBoyutuHesapla(fotograflar, []);

  const dosyalariIsle = (dosyaListesi) => {
    const { gecerliler, hataKodlari: yeniHatalar } = medyaDosyalariniDogrula({
      secilenDosyalar: dosyaListesi,
      tur: 'fotograf',
      mevcutAdet: fotograflar.length,
      mevcutToplamBoyut: guncelToplamBoyut,
    });

    setHataKodlari(yeniHatalar);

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

  const silmeIsle = (fotoId) => {
    setHataKodlari([]);
    onFotografSil(fotoId);
  };

  const hataMesajlari = hataKodlari
    .map((kod) => metin[HATA_KODU_METIN_ANAHTARI[kod]])
    .filter(Boolean);

  return (
    <section className="icerik-kart-bolum" aria-labelledby="fotograf-yukleme-baslik">
      <div className="icerik-bolum-baslik-alani">
        <div className="bolum-baslik-sayac-satir">
          <h2 id="fotograf-yukleme-baslik" className="icerik-bolum-baslik">
            {metin.baslik}
          </h2>
          <div className="medya-sayac-grubu">
            <span className="medya-sayac-rozet">
              {fotograflar.length} / {MAKS_FOTOGRAF_SAYISI} {metin.adetBilgisi}
            </span>
            <span className="medya-sayac-rozet medya-boyut-rozet">
              {metin.toplamBoyutEtiketi}: {boyutMbBicimle(guncelToplamBoyut)} /{' '}
              {boyutMbBicimle(MAKS_TOPLAM_MEDYA_BOYUTU)}
            </span>
          </div>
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
          accept={DESTEKLENEN_GORSEL_MIMELERI.join(',')}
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
        <p className="birakma-bilgi">{metin.maksAdetNotu}</p>
      </div>

      {hataMesajlari.length > 0 && (
        <div className="medya-hata-mesaji" role="alert">
          {hataMesajlari.map((mesaj, indeks) => (
            <p key={indeks} className="medya-hata-satir">
              {mesaj}
            </p>
          ))}
        </div>
      )}

      {fotograflar.length > 0 && (
        <div className="fotograf-izgara">
          {fotograflar.map((foto, indeks) => {
            const { ozelKadrajMi, kutuStili, gorselStili } =
              fotografKadrajStiliAl(foto.kadraj);
            return (
              <article key={foto.id} className="fotograf-kucuk-kart">
                <div className="fotograf-kucuk-cerceve" style={kutuStili}>
                  <img
                    src={foto.onizlemeUrl}
                    alt={foto.ad}
                    className="fotograf-kucuk-gorsel"
                    style={gorselStili}
                  />
                  <span className="fotograf-sira-rozet">
                    {metin.siraEtiketi} {indeks + 1}
                  </span>
                  {ozelKadrajMi && (
                    <span className="fotograf-kadraj-rozet">
                      {metin.kadrajDuzenlendi}
                    </span>
                  )}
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
                    {typeof onFotografKadrajGuncelle === 'function' && (
                      <button
                        type="button"
                        className="kadraj-dugme"
                        aria-label={`${metin.kadrajDuzenleAria}: ${foto.ad}`}
                        onClick={() => setDuzenlenenFotoId(foto.id)}
                      >
                        {metin.kadrajButonu}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    className="medya-sil-dugme"
                    onClick={() => silmeIsle(foto.id)}
                  >
                    {metin.silButonu}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {duzenlenenFotograf && (
        <FotografKadrajModal
          fotograf={duzenlenenFotograf}
          metin={metin.kadrajModal}
          onKapat={() => setDuzenlenenFotoId(null)}
          onKaydet={(yeniKadraj) => {
            onFotografKadrajGuncelle?.(duzenlenenFotograf.id, yeniKadraj);
            setDuzenlenenFotoId(null);
          }}
        />
      )}
    </section>
  );
}
