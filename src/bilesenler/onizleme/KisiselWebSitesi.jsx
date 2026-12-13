import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import { tasarimTemalariVerisi } from '../../veri/tasarimTemalariVerisi';
import './KisiselWebSitesi.css';

function tarihiBicimle(tarihStr, dil) {
  if (!tarihStr) return '';
  try {
    const [yil, ay, gun] = tarihStr.split('-').map(Number);
    if (!yil || !ay || !gun) return tarihStr;
    const tarih = new Date(yil, ay - 1, gun);
    return new Intl.DateTimeFormat(dil === 'en' ? 'en-US' : 'tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(tarih);
  } catch {
    return tarihStr;
  }
}

/**
 * Aşama 4 - Seçilen tema ve kullanıcı içeriklerinden üretilen gerçek kişisel web sitesi.
 * Yalnızca kullanıcının doldurduğu alanları gösterir; boş alanlar için yer tutucu üretmez.
 */
export function KisiselWebSitesi({
  ozelGun,
  tasarimTemasi,
  kisiselBilgiler,
  fotograflar,
  videolar,
  ekBolumler,
}) {
  const { dil, ceviri } = useDil();
  const metin = ceviri.sonOnizleme;
  const [hataliGorseller, setHataliGorseller] = useState({});

  const tema =
    tasarimTemalariVerisi.find((t) => t.anahtar === tasarimTemasi) ||
    tasarimTemalariVerisi[0];
  const temaMetni = ceviri.tasarimTemalari.ogeler[tema.anahtar];
  const gunMetni =
    (ozelGun && ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun]) ||
    ceviri.olusturAkisi.ozelGunAdimi.kategoriler.sanaOzel;

  const siteBasligi = kisiselBilgiler.siteBasligi.trim();
  const aliciAdi = kisiselBilgiler.aliciAdi.trim();
  const hazirlayanAdi = kisiselBilgiler.hazirlayanAdi.trim();
  const kisaAciklama = kisiselBilgiler.kisaAciklama.trim();
  const mesaj = kisiselBilgiler.mesaj.trim();
  const bicimliTarih = tarihiBicimle(kisiselBilgiler.ozelTarih, dil);

  const gecerliFotograflar = fotograflar.filter(
    (foto) => foto.onizlemeUrl && !hataliGorseller[foto.id]
  );
  const doluEkBolumler = ekBolumler.filter(
    (bolum) => bolum.baslik.trim() || bolum.icerik.trim()
  );

  const hicIcerikYokMu =
    !siteBasligi &&
    !aliciAdi &&
    !hazirlayanAdi &&
    !kisaAciklama &&
    !bicimliTarih &&
    !mesaj &&
    gecerliFotograflar.length === 0 &&
    videolar.length === 0 &&
    doluEkBolumler.length === 0;

  const temaStilDegiskenleri = {
    '--kws-zemin': tema.zeminRengi,
    '--kws-ikincil-zemin': tema.ikincilZemin,
    '--kws-cerceve': tema.cerceveRengi,
    '--kws-metin': tema.metinRengi,
    '--kws-ikincil-metin': tema.ikincilMetinRengi,
    '--kws-vurgu': tema.vurguRengi,
    '--kws-baslik-font': tema.baslikYaziTipi,
    '--kws-govde-font': tema.govdeYaziTipi,
  };

  const gorselHatasiIsaretle = (fotoId) => {
    setHataliGorseller((onceki) => ({ ...onceki, [fotoId]: true }));
  };

  const editorialIkiliMod =
    tema.anahtar === 'editorial' && mesaj && gecerliFotograflar.length > 0;
  const galeriFotograflari = editorialIkiliMod
    ? gecerliFotograflar.slice(1)
    : gecerliFotograflar;
  const ilkEditorialFoto = editorialIkiliMod ? gecerliFotograflar[0] : null;

  return (
    <article
      className={`kws-sayfa kws-tema-${tema.anahtar}`}
      style={temaStilDegiskenleri}
      aria-label={siteBasligi || aliciAdi || gunMetni.ad}
    >
      <div className="kws-cerceve">
        {/* Üst Başlık / Kahraman Alanı */}
        <header className="kws-ust-bilgi">
          <div className="kws-ust-meta">
            <span className="kws-gun-etiketi">{gunMetni.ad}</span>
            {bicimliTarih && (
              <time className="kws-ozel-tarih" dateTime={kisiselBilgiler.ozelTarih}>
                {bicimliTarih}
              </time>
            )}
          </div>

          {siteBasligi ? (
            <h1 className="kws-ana-baslik">{siteBasligi}</h1>
          ) : aliciAdi ? (
            <h1 className="kws-ana-baslik">
              {metin.aliciPrefix} {aliciAdi}
            </h1>
          ) : null}

          {siteBasligi && aliciAdi && (
            <p className="kws-alici-satir">
              <span>{metin.aliciPrefix}:</span> <strong>{aliciAdi}</strong>
            </p>
          )}

          {kisaAciklama && <p className="kws-kisa-aciklama">{kisaAciklama}</p>}

          {(tema.anahtar === 'romantik' || tema.anahtar === 'glamour') && (
            <div className="kws-sus-ayrac" aria-hidden="true">
              <span className="kws-ayrac-cizgi" />
              <span className="kws-ayrac-simge">✦</span>
              <span className="kws-ayrac-cizgi" />
            </div>
          )}
        </header>

        {hicIcerikYokMu ? (
          <section className="kws-bos-durum">
            <h2 className="kws-bos-baslik">{metin.bosIcerikBaslik}</h2>
            <p className="kws-bos-aciklama">{metin.bosIcerikAciklama}</p>
            <Link to="/olustur/icerik" className="kws-bos-dugme">
              ← {metin.icerikEklemeyeGit}
            </Link>
          </section>
        ) : (
          <div className="kws-ana-akis">
            {/* Editorial temada baş fotoğraf + mektup yan yana hikâye düzeni */}
            {editorialIkiliMod ? (
              <section className="kws-editorial-hikaye" aria-label={metin.mektupBaslik}>
                <figure className="kws-foto-kart kws-foto-tekli kws-editorial-ana-foto">
                  <div className="kws-foto-kutu">
                    <img
                      src={ilkEditorialFoto.onizlemeUrl}
                      alt={ilkEditorialFoto.ad}
                      className="kws-foto-img"
                      decoding="async"
                      onError={() => gorselHatasiIsaretle(ilkEditorialFoto.id)}
                    />
                  </div>
                  <figcaption className="kws-foto-no">No. 01</figcaption>
                </figure>

                <div className="kws-mektup-bolumu kws-editorial-mektup">
                  <span className="kws-bolum-etiket">{metin.mektupBaslik}</span>
                  <p className="kws-mektup-metin">{mesaj}</p>
                </div>
              </section>
            ) : (
              mesaj && (
                <section className="kws-mektup-bolumu" aria-label={metin.mektupBaslik}>
                  <span className="kws-bolum-etiket">{metin.mektupBaslik}</span>
                  <p className="kws-mektup-metin">{mesaj}</p>
                </section>
              )
            )}

            {/* Fotoğraf Galerisi */}
            {galeriFotograflari.length > 0 && (
              <section className="kws-galeri-bolumu" aria-label={metin.fotograflarBaslik}>
                <div className="kws-bolum-ust">
                  <span className="kws-bolum-etiket">{metin.fotograflarBaslik}</span>
                  <span className="kws-bolum-sayac">
                    {String(gecerliFotograflar.length).padStart(2, '0')}
                  </span>
                </div>

                <div
                  className={`kws-foto-izgara ${
                    galeriFotograflari.length === 1 ? 'tek-foto' : ''
                  } ${galeriFotograflari.length === 2 ? 'iki-foto' : ''}`}
                >
                  {galeriFotograflari.map((foto, indeks) => {
                    const gosterilenSira = editorialIkiliMod ? indeks + 2 : indeks + 1;
                    return (
                      <figure
                        key={foto.id}
                        className={`kws-foto-kart ${
                          indeks === 0 && !editorialIkiliMod ? 'ilk-kart' : ''
                        }`}
                      >
                        <div className="kws-foto-kutu">
                          <img
                            src={foto.onizlemeUrl}
                            alt={foto.ad}
                            className="kws-foto-img"
                            decoding="async"
                            onError={() => gorselHatasiIsaretle(foto.id)}
                          />
                        </div>
                        {(tema.anahtar === 'vintage' ||
                          tema.anahtar === 'editorial' ||
                          tema.anahtar === 'eglenceli') && (
                          <figcaption className="kws-foto-no">
                            No. {String(gosterilenSira).padStart(2, '0')}
                          </figcaption>
                        )}
                      </figure>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Videolar */}
            {videolar.length > 0 && (
              <section className="kws-video-bolumu" aria-label={metin.videolarBaslik}>
                <div className="kws-bolum-ust">
                  <span className="kws-bolum-etiket">{metin.videolarBaslik}</span>
                  <span className="kws-bolum-sayac">
                    {String(videolar.length).padStart(2, '0')}
                  </span>
                </div>

                <div
                  className={`kws-video-izgara ${
                    videolar.length === 1 ? 'tek-video' : ''
                  }`}
                >
                  {videolar.map((video, indeks) => (
                    <div key={video.id} className="kws-video-kart">
                      <video
                        className="kws-video-oynatici"
                        controls
                        preload="metadata"
                        playsInline
                        src={video.onizlemeUrl}
                      />
                      <span className="kws-video-no">
                        {String(indeks + 1).padStart(2, '0')}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Ek Kişisel İçerik Bölümleri */}
            {doluEkBolumler.length > 0 && (
              <section className="kws-ek-bolumler-alani" aria-label={metin.arsivEtiketi}>
                {doluEkBolumler.map((bolum, indeks) => (
                  <article key={bolum.id} className="kws-ek-bolum-kart">
                    <span className="kws-ek-no">
                      {String(indeks + 1).padStart(2, '0')}
                    </span>
                    {bolum.baslik.trim() && (
                      <h2 className="kws-ek-baslik">{bolum.baslik.trim()}</h2>
                    )}
                    {bolum.icerik.trim() && (
                      <p className="kws-ek-icerik">{bolum.icerik.trim()}</p>
                    )}
                  </article>
                ))}
              </section>
            )}
          </div>
        )}

        {/* Alt İmza */}
        {(hazirlayanAdi || bicimliTarih) && !hicIcerikYokMu && (
          <footer className="kws-alt-imza">
            <span className="kws-imza-metin">
              {hazirlayanAdi
                ? `${metin.hazirlayanPrefix} ${hazirlayanAdi}`
                : `${gunMetni.ad}${bicimliTarih ? ` · ${bicimliTarih}` : ''}`}
            </span>
            <span className="kws-tema-etiket">{temaMetni.ad}</span>
          </footer>
        )}
      </div>
    </article>
  );
}
