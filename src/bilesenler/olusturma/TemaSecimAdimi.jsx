import { useEffect, useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import { tasarimTemalariVerisi } from '../../veri/tasarimTemalariVerisi';
import { TemaOnizlemeMaketi } from './TemaOnizlemeMaketi';
import './TemaSecimAdimi.css';

/**
 * Oluşturma Akışı - Adım 2: Tasarım Teması Seçimi
 * Altı özgün temayı mini web sitesi taslağı ve büyük canlı önizlemeyle sunar.
 */
export function TemaSecimAdimi({
  seciliGun,
  seciliTema,
  onTemaSec,
  onOncekiAdim,
  onDevamEt,
}) {
  const { ceviri } = useDil();
  const metin = ceviri.olusturAkisi.temaAdimi;
  const seciliGunMetni = seciliGun
    ? ceviri.olusturAkisi.ozelGunAdimi.kategoriler[seciliGun]
    : null;

  const [modalTemaAnahtari, setModalTemaAnahtari] = useState(null);

  useEffect(() => {
    if (!modalTemaAnahtari) return;
    const tusKontrolu = (olay) => {
      if (olay.key === 'Escape') {
        setModalTemaAnahtari(null);
      }
    };
    window.addEventListener('keydown', tusKontrolu);
    return () => window.removeEventListener('keydown', tusKontrolu);
  }, [modalTemaAnahtari]);

  const aktifTemaVerisi =
    tasarimTemalariVerisi.find((t) => t.anahtar === seciliTema) || null;
  const modalTemaVerisi =
    tasarimTemalariVerisi.find((t) => t.anahtar === modalTemaAnahtari) || null;

  const modalAc = (temaAnahtari) => {
    onTemaSec(temaAnahtari);
    setModalTemaAnahtari(temaAnahtari);
  };

  return (
    <section className="olustur-adim" aria-labelledby="adim-tema-baslik">
      <div className="tema-adim-ust">
        <div className="adim-baslik-alani">
          <span className="bolum-etiket">{metin.etiket}</span>
          <h1 id="adim-tema-baslik" className="bolum-baslik">
            {metin.baslik}
          </h1>
          <p className="bolum-alt-metin">{metin.aciklama}</p>
        </div>

        {seciliGunMetni && (
          <div className="secili-gun-ozet-rozeti">
            <span className="ozet-rozet-etiket">{metin.seciliGunBilgisi}</span>
            <strong className="ozet-rozet-deger">{seciliGunMetni.ad}</strong>
          </div>
        )}
      </div>

      <div className="tema-secim-yerlesim">
        <div
          className="tema-secim-izgara"
          role="radiogroup"
          aria-label={metin.baslik}
        >
          {tasarimTemalariVerisi.map((tema) => {
            const temaMetni = ceviri.tasarimTemalari.ogeler[tema.anahtar];
            const seciliMi = seciliTema === tema.anahtar;

            return (
              <article
                key={tema.anahtar}
                className={`tema-secim-karti ${seciliMi ? 'secili' : ''}`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={seciliMi}
                  className="tema-kart-secim-alani"
                  onClick={() => onTemaSec(tema.anahtar)}
                >
                  <span
                    className={`tema-onay-rozeti ${seciliMi ? 'gorunur' : ''}`}
                    aria-hidden="true"
                  >
                    ✓
                  </span>

                  <TemaOnizlemeMaketi
                    tema={tema}
                    seciliGunAnahtari={seciliGun}
                    boyut="kart"
                  />

                  <div className="tema-kart-bilgi">
                    <div className="tema-kart-ust-satir">
                      <h2 className="tema-kart-ad">{temaMetni.ad}</h2>
                      <div className="tema-kart-palet" aria-hidden="true">
                        {tema.palet.map((renk) => (
                          <span
                            key={renk}
                            className="tema-kart-renk"
                            style={{
                              backgroundColor: renk,
                              borderColor: tema.cerceveRengi,
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="tema-kart-yazi-tipi">
                      {metin.yaziTipiAdlari[tema.anahtar]}
                    </p>
                    <p className="tema-kart-tanim">{temaMetni.tanim}</p>
                  </div>
                </button>

                <div className="tema-kart-alt">
                  <span className="tema-kart-renk-etiket">
                    {temaMetni.renkEtiketi}
                  </span>
                  <button
                    type="button"
                    className="tema-buyut-dugme"
                    onClick={() => modalAc(tema.anahtar)}
                  >
                    {metin.buyukOnizleButonu}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="tema-buyuk-onizleme-panel" aria-live="polite">
          {aktifTemaVerisi ? (
            <div className="buyuk-onizleme-kapsam">
              <div className="buyuk-onizleme-baslik-satiri">
                <div>
                  <span className="buyuk-onizleme-etiket">
                    {metin.buyukOnizlemeBaslik}
                  </span>
                  <h2 className="buyuk-onizleme-ad">
                    {ceviri.tasarimTemalari.ogeler[aktifTemaVerisi.anahtar].ad}
                  </h2>
                </div>
                <button
                  type="button"
                  className="dugme dugme-ikincil dugme-kucuk"
                  onClick={() => setModalTemaAnahtari(aktifTemaVerisi.anahtar)}
                >
                  {metin.tamEkranButonu}
                </button>
              </div>

              <TemaOnizlemeMaketi
                tema={aktifTemaVerisi}
                seciliGunAnahtari={seciliGun}
                boyut="buyuk"
              />

              <div className="buyuk-onizleme-detaylar">
                <div className="detay-satir">
                  <span className="detay-etiket">{metin.yaziTipiEtiketi}</span>
                  <span className="detay-deger">
                    {metin.yaziTipiAdlari[aktifTemaVerisi.anahtar]}
                  </span>
                </div>
                <div className="detay-satir">
                  <span className="detay-etiket">{metin.renkPaletiEtiketi}</span>
                  <div className="detay-palet">
                    {aktifTemaVerisi.palet.map((renk) => (
                      <span
                        key={renk}
                        className="detay-palet-kutu"
                        style={{
                          backgroundColor: renk,
                          borderColor: aktifTemaVerisi.cerceveRengi,
                        }}
                        title={renk}
                      />
                    ))}
                    <span className="detay-deger">
                      {ceviri.tasarimTemalari.ogeler[aktifTemaVerisi.anahtar].renkEtiketi}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="buyuk-onizleme-bos">
              <span className="buyuk-onizleme-etiket">{metin.buyukOnizlemeBaslik}</span>
              <h2 className="buyuk-onizleme-ad">{metin.bosOnizlemeBaslik}</h2>
              <p className="buyuk-onizleme-bos-metin">{metin.bosOnizlemeAciklama}</p>
            </div>
          )}
        </aside>
      </div>

      <div className="adim-alt-cubuk">
        <button
          type="button"
          className="dugme dugme-ikincil"
          onClick={onOncekiAdim}
        >
          <span aria-hidden="true">←</span>
          <span>{metin.oncekiAdim}</span>
        </button>

        <div className="tema-alt-sag">
          <p className="adim-durum-notu" aria-live="polite">
            {aktifTemaVerisi
              ? `${metin.seciliRozeti}: ${ceviri.tasarimTemalari.ogeler[aktifTemaVerisi.anahtar].ad}`
              : metin.uyariMetni}
          </p>

          <button
            type="button"
            className="dugme dugme-birincil"
            disabled={!seciliTema}
            onClick={onDevamEt}
          >
            <span>{metin.devamEt}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      {modalTemaVerisi && (
        <div
          className="tema-modal-arkaplan"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tema-modal-baslik"
          onClick={() => setModalTemaAnahtari(null)}
        >
          <div
            className="tema-modal-kutu"
            onClick={(olay) => olay.stopPropagation()}
          >
            <div className="tema-modal-ust">
              <div>
                <span className="buyuk-onizleme-etiket">
                  {metin.yaziTipiAdlari[modalTemaVerisi.anahtar]}
                </span>
                <h2 id="tema-modal-baslik" className="buyuk-onizleme-ad">
                  {ceviri.tasarimTemalari.ogeler[modalTemaVerisi.anahtar].ad}
                </h2>
              </div>

              <button
                type="button"
                className="dugme dugme-ikincil dugme-kucuk"
                onClick={() => setModalTemaAnahtari(null)}
              >
                {metin.modalKapat}
              </button>
            </div>

            <TemaOnizlemeMaketi
              tema={modalTemaVerisi}
              seciliGunAnahtari={seciliGun}
              boyut="buyuk"
            />

            <div className="tema-modal-alt">
              <p className="tema-modal-aciklama">
                {ceviri.tasarimTemalari.ogeler[modalTemaVerisi.anahtar].tanim}
              </p>
              <button
                type="button"
                className="dugme dugme-birincil"
                onClick={() => {
                  onTemaSec(modalTemaVerisi.anahtar);
                  setModalTemaAnahtari(null);
                }}
              >
                {metin.secButonu}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
