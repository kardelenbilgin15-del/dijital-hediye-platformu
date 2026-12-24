import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import { fotografKadrajStiliAl } from '../../veri/fotografKadraj';
import { SLOT_TURLERI } from '../../veri/sablonTanimlari';
import { sablonSlotGorunumleriniHazirla } from '../../veri/slotGosterimYardimcilari';
import { eskiTarihiBicimle } from '../../veri/tarihBicimleme';
import { tasarimTemalariVerisi } from '../../veri/tasarimTemalariVerisi';
import { EnerjikEditorialSite } from './EnerjikEditorialSite';
import { MinimalistEditorialSite } from './MinimalistEditorialSite';
import { RomanticEditorialSite } from './RomanticEditorialSite';
import { VintageEditorialSite } from './VintageEditorialSite';
import { OtomatikVideoOynatici } from './OtomatikVideoOynatici';
import { SablonMedyaSlotu, SablonMetinSlotu } from './SablonSlotAlanlari';
import './KisiselWebSitesi.css';

/**
 * Aşama 4 - Seçilen tema ve kullanıcı içeriklerinden üretilen gerçek kişisel web sitesi.
 * Yalnızca kullanıcının doldurduğu alanları gösterir; boş alanlar için yer tutucu üretmez.
 */
export function KisiselWebSitesi({
  ozelGun,
  tasarimTemasi,
  kisiselBilgiler = {},
  fotograflar = [],
  videolar = [],
  ekBolumler = [],
  aliciGorunumu = false,
  sablon = null,
  slotMetinleri = null,
  slotMedyalari = null,
  eksikSlotlariGoster = false,
  onSlotSec,
}) {
  const { dil, ceviri } = useDil();
  const metin = ceviri.sonOnizleme;
  const [hataliGorseller, setHataliGorseller] = useState({});
  const [hataliVideolar, setHataliVideolar] = useState({});

  const tema =
    tasarimTemalariVerisi.find((t) => t.anahtar === tasarimTemasi) ||
    tasarimTemalariVerisi[0];
  const temaMetni = ceviri.tasarimTemalari.ogeler[tema.anahtar];
  const gunMetni =
    (ozelGun && ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun]) ||
    ceviri.olusturAkisi.ozelGunAdimi.kategoriler.sanaOzel;

  const siteBasligi = (kisiselBilgiler?.siteBasligi || '').trim();
  const aliciAdi = (kisiselBilgiler?.aliciAdi || '').trim();
  const hazirlayanAdi = (kisiselBilgiler?.hazirlayanAdi || '').trim();
  const kisaAciklama = (kisiselBilgiler?.kisaAciklama || '').trim();
  const mesaj = (kisiselBilgiler?.mesaj || '').trim();
  const bicimliTarih = eskiTarihiBicimle(kisiselBilgiler?.ozelTarih, dil);

  const gecerliFotograflar = (fotograflar || []).filter(
    (foto) =>
      typeof foto?.onizlemeUrl === 'string' &&
      foto.onizlemeUrl.trim() !== '' &&
      !hataliGorseller[foto.id]
  );
  const gecerliVideolar = (videolar || []).filter(
    (video) =>
      typeof video?.onizlemeUrl === 'string' && video.onizlemeUrl.trim() !== ''
  );
  const doluEkBolumler = (ekBolumler || []).filter(
    (bolum) => (bolum?.baslik || '').trim() || (bolum?.icerik || '').trim()
  );

  const hicIcerikYokMu =
    !siteBasligi &&
    !aliciAdi &&
    !hazirlayanAdi &&
    !kisaAciklama &&
    !bicimliTarih &&
    !mesaj &&
    gecerliFotograflar.length === 0 &&
    gecerliVideolar.length === 0 &&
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

  const videoHatasiIsaretle = (videoId) => {
    setHataliVideolar((onceki) => ({ ...onceki, [videoId]: true }));
  };

  if (tema.anahtar === 'eglenceli' && sablon?.duzen === 'enerjik_editoryal') {
    return (
      <EnerjikEditorialSite
        ozelGun={ozelGun}
        tema={tema}
        temaMetni={temaMetni}
        gunMetni={gunMetni}
        metin={metin}
        hataliVideolar={hataliVideolar}
        onGorselHatasi={gorselHatasiIsaretle}
        onVideoHatasi={videoHatasiIsaretle}
        sablon={sablon}
        slotMetinleri={slotMetinleri}
        slotMedyalari={slotMedyalari}
        eksikSlotlariGoster={eksikSlotlariGoster}
        onSlotSec={onSlotSec}
        dil={dil}
      />
    );
  }

  if (tema.anahtar === 'minimalist') {
    return (
      <MinimalistEditorialSite
        ozelGun={ozelGun}
        tema={tema}
        temaMetni={temaMetni}
        gunMetni={gunMetni}
        metin={metin}
        siteBasligi={siteBasligi}
        aliciAdi={aliciAdi}
        hazirlayanAdi={hazirlayanAdi}
        kisaAciklama={kisaAciklama}
        bicimliTarih={bicimliTarih}
        mesaj={mesaj}
        gecerliFotograflar={gecerliFotograflar}
        gecerliVideolar={gecerliVideolar}
        doluEkBolumler={doluEkBolumler}
        hataliVideolar={hataliVideolar}
        onGorselHatasi={gorselHatasiIsaretle}
        onVideoHatasi={videoHatasiIsaretle}
        hicIcerikYokMu={hicIcerikYokMu}
        aliciGorunumu={aliciGorunumu}
        sablon={sablon}
        slotMetinleri={slotMetinleri}
        slotMedyalari={slotMedyalari}
        eksikSlotlariGoster={eksikSlotlariGoster}
        onSlotSec={onSlotSec}
        dil={dil}
      />
    );
  }

  if (tema.anahtar === 'vintage') {
    return (
      <VintageEditorialSite
        ozelGun={ozelGun}
        tema={tema}
        temaMetni={temaMetni}
        gunMetni={gunMetni}
        metin={metin}
        siteBasligi={siteBasligi}
        aliciAdi={aliciAdi}
        hazirlayanAdi={hazirlayanAdi}
        kisaAciklama={kisaAciklama}
        bicimliTarih={bicimliTarih}
        ozelTarihHam={kisiselBilgiler?.ozelTarih || ''}
        mesaj={mesaj}
        gecerliFotograflar={gecerliFotograflar}
        gecerliVideolar={gecerliVideolar}
        doluEkBolumler={doluEkBolumler}
        hataliVideolar={hataliVideolar}
        onGorselHatasi={gorselHatasiIsaretle}
        onVideoHatasi={videoHatasiIsaretle}
        hicIcerikYokMu={hicIcerikYokMu}
        aliciGorunumu={aliciGorunumu}
        sablon={sablon}
        slotMetinleri={slotMetinleri}
        slotMedyalari={slotMedyalari}
        eksikSlotlariGoster={eksikSlotlariGoster}
        onSlotSec={onSlotSec}
        dil={dil}
      />
    );
  }

  if (tema.anahtar === 'romantik' && sablon?.duzen === 'romantik_mektup') {
    return (
      <RomanticEditorialSite
        ozelGun={ozelGun}
        gunMetni={gunMetni}
        metin={metin}
        hataliVideolar={hataliVideolar}
        onGorselHatasi={gorselHatasiIsaretle}
        onVideoHatasi={videoHatasiIsaretle}
        sablon={sablon}
        slotMetinleri={slotMetinleri}
        slotMedyalari={slotMedyalari}
        eksikSlotlariGoster={eksikSlotlariGoster}
        onSlotSec={onSlotSec}
        dil={dil}
      />
    );
  }

  if (sablon) {
    const { siraliSlotlar, slotHaritasi } = sablonSlotGorunumleriniHazirla({
      sablon,
      slotMetinleri: slotMetinleri || {},
      slotMedyalari: slotMedyalari || {},
      eksikSlotlariGoster,
      dil,
    });

    const aliciSlot = slotHaritasi.recipient_name || null;
    const hazirlayanSlot = slotHaritasi.sender_name || null;
    const tarihSlot = slotHaritasi.special_date || null;
    const metinSlotlari = siraliSlotlar.filter(
      (s) =>
        s.tur === SLOT_TURLERI.UZUN_METIN || s.tur === SLOT_TURLERI.SIIR
    );
    const fotoSlotlari = siraliSlotlar.filter(
      (s) => s.tur === SLOT_TURLERI.FOTOGRAF
    );
    const videoSlotlari = siraliSlotlar.filter(
      (s) => s.tur === SLOT_TURLERI.VIDEO
    );

    return (
      <article
        className={`kws-sayfa kws-tema-${tema.anahtar}`}
        style={temaStilDegiskenleri}
        aria-label={gunMetni.ad}
      >
        <div className="kws-cerceve">
          <header className="kws-ust-bilgi">
            <div className="kws-ust-meta">
              <span className="kws-gun-etiketi">{gunMetni.ad}</span>
              {tarihSlot && tarihSlot.gosterilsinMi && (
                <SablonMetinSlotu
                  slot={tarihSlot.slot}
                  deger={tarihSlot.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  className="kws-ozel-tarih"
                  as="time"
                  onSlotSec={onSlotSec}
                />
              )}
            </div>

            {aliciSlot && aliciSlot.gosterilsinMi && (
              <SablonMetinSlotu
                slot={aliciSlot.slot}
                deger={aliciSlot.metinDegeri}
                dil={dil}
                eksikSlotlariGoster={eksikSlotlariGoster}
                className="kws-ana-baslik"
                as="h1"
                onSlotSec={onSlotSec}
              />
            )}

            {(tema.anahtar === 'romantik' || tema.anahtar === 'glamour') && (
              <div className="kws-sus-ayrac" aria-hidden="true">
                <span className="kws-ayrac-cizgi" />
                <span className="kws-ayrac-simge">✦</span>
                <span className="kws-ayrac-cizgi" />
              </div>
            )}
          </header>

          <div className="kws-ana-akis">
            {metinSlotlari.map((cozulen) =>
              cozulen.gosterilsinMi ? (
                <section
                  key={cozulen.slotId}
                  className="kws-mektup-bolumu"
                  aria-label={cozulen.baslik}
                >
                  <span className="kws-bolum-etiket">{cozulen.baslik}</span>
                  <SablonMetinSlotu
                    slot={cozulen.slot}
                    deger={cozulen.metinDegeri}
                    dil={dil}
                    eksikSlotlariGoster={eksikSlotlariGoster}
                    className="kws-mektup-metin"
                    onSlotSec={onSlotSec}
                  />
                </section>
              ) : null
            )}

            {fotoSlotlari.some((s) => s.gosterilsinMi) && (
              <section
                className="kws-galeri-bolumu"
                aria-label={metin.fotograflarBaslik}
              >
                <div className="kws-bolum-ust">
                  <span className="kws-bolum-etiket">
                    {metin.fotograflarBaslik}
                  </span>
                </div>
                <div className="kws-foto-izgara">
                  {fotoSlotlari.map((cozulen, indeks) =>
                    cozulen.gosterilsinMi ? (
                      <figure key={cozulen.slotId} className="kws-foto-kart">
                        <SablonMedyaSlotu
                          slot={cozulen.slot}
                          medya={cozulen.medya}
                          dil={dil}
                          eksikSlotlariGoster={eksikSlotlariGoster}
                          metin={metin}
                          className="kws-foto-kutu"
                          gorselSinifi="kws-foto-img"
                          onGorselHatasi={(_, m) =>
                            m?.id && gorselHatasiIsaretle(m.id)
                          }
                          onSlotSec={onSlotSec}
                        />
                        {(tema.anahtar === 'editorial' ||
                          tema.anahtar === 'eglenceli') && (
                          <figcaption className="kws-foto-no">
                            No. {String(indeks + 1).padStart(2, '0')}
                          </figcaption>
                        )}
                      </figure>
                    ) : null
                  )}
                </div>
              </section>
            )}

            {videoSlotlari.some((s) => s.gosterilsinMi) && (
              <section
                className="kws-video-bolumu"
                aria-label={metin.videolarBaslik}
              >
                <div className="kws-bolum-ust">
                  <span className="kws-bolum-etiket">
                    {metin.videolarBaslik}
                  </span>
                </div>
                <div className="kws-video-izgara">
                  {videoSlotlari.map((cozulen, indeks) =>
                    cozulen.gosterilsinMi ? (
                      <div key={cozulen.slotId} className="kws-video-kart">
                        <SablonMedyaSlotu
                          slot={cozulen.slot}
                          medya={cozulen.medya}
                          dil={dil}
                          eksikSlotlariGoster={eksikSlotlariGoster}
                          metin={metin}
                          onVideoHatasi={(_, m) =>
                            m?.id && videoHatasiIsaretle(m.id)
                          }
                          onSlotSec={onSlotSec}
                        />
                        <span className="kws-video-no">
                          {String(indeks + 1).padStart(2, '0')}
                        </span>
                      </div>
                    ) : null
                  )}
                </div>
              </section>
            )}
          </div>

          {hazirlayanSlot && hazirlayanSlot.gosterilsinMi && (
            <footer className="kws-alt-imza">
              <SablonMetinSlotu
                slot={hazirlayanSlot.slot}
                deger={hazirlayanSlot.metinDegeri}
                dil={dil}
                eksikSlotlariGoster={eksikSlotlariGoster}
                className="kws-imza-metin"
                as="span"
                onSlotSec={onSlotSec}
              />
              <span className="kws-tema-etiket">{temaMetni.ad}</span>
            </footer>
          )}
        </div>
      </article>
    );
  }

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
            <p className="kws-bos-aciklama">
              {aliciGorunumu ? metin.bosIcerikAliciAciklama : metin.bosIcerikAciklama}
            </p>
            {!aliciGorunumu && (
              <Link to="/olustur/icerik" className="kws-bos-dugme">
                ← {metin.icerikEklemeyeGit}
              </Link>
            )}
          </section>
        ) : (
          <div className="kws-ana-akis">
            {/* Editorial temada baş fotoğraf + mektup yan yana hikâye düzeni */}
            {editorialIkiliMod ? (
              <section className="kws-editorial-hikaye" aria-label={metin.mektupBaslik}>
                {(() => {
                  const { ozelKadrajMi, kutuStili, gorselStili } =
                    fotografKadrajStiliAl(ilkEditorialFoto.kadraj);
                  const sonKutuStili =
                    kutuStili ||
                    (ozelKadrajMi ? { aspectRatio: '4 / 3' } : undefined);
                  return (
                    <figure className="kws-foto-kart kws-foto-tekli kws-editorial-ana-foto">
                      <div className="kws-foto-kutu" style={sonKutuStili}>
                        <img
                          src={ilkEditorialFoto.onizlemeUrl}
                          alt={ilkEditorialFoto.ad}
                          className="kws-foto-img"
                          style={gorselStili}
                          decoding="async"
                          onError={() => gorselHatasiIsaretle(ilkEditorialFoto.id)}
                        />
                      </div>
                      <figcaption className="kws-foto-no">No. 01</figcaption>
                    </figure>
                  );
                })()}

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
                    const { ozelKadrajMi, kutuStili, gorselStili } =
                      fotografKadrajStiliAl(foto.kadraj);
                    const tekliKutuStili =
                      kutuStili ||
                      (galeriFotograflari.length === 1 && ozelKadrajMi
                        ? { aspectRatio: '4 / 3' }
                        : undefined);
                    return (
                      <figure
                        key={foto.id}
                        className={`kws-foto-kart ${
                          indeks === 0 && !editorialIkiliMod ? 'ilk-kart' : ''
                        }`}
                      >
                        <div className="kws-foto-kutu" style={tekliKutuStili}>
                          <img
                            src={foto.onizlemeUrl}
                            alt={foto.ad}
                            className="kws-foto-img"
                            style={gorselStili}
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
            {gecerliVideolar.length > 0 && (
              <section className="kws-video-bolumu" aria-label={metin.videolarBaslik}>
                <div className="kws-bolum-ust">
                  <span className="kws-bolum-etiket">{metin.videolarBaslik}</span>
                  <span className="kws-bolum-sayac">
                    {String(gecerliVideolar.length).padStart(2, '0')}
                  </span>
                </div>

                <div
                  className={`kws-video-izgara ${
                    gecerliVideolar.length === 1 ? 'tek-video' : ''
                  }`}
                >
                  {gecerliVideolar.map((video, indeks) => {
                    const videoAnahtar = video.id || `video-${indeks}`;
                    const videoHataliMi = Boolean(hataliVideolar[videoAnahtar]);
                    return (
                      <div key={videoAnahtar} className="kws-video-kart">
                        {videoHataliMi ? (
                          <div className="kws-video-hata" role="alert">
                            <p className="kws-video-hata-metin">
                              {metin.videoYuklenemedi}
                            </p>
                          </div>
                        ) : (
                          <OtomatikVideoOynatici
                            src={video.onizlemeUrl}
                            kadraj={video.kadraj}
                            metin={metin}
                            onYuklemeHatasi={() => videoHatasiIsaretle(videoAnahtar)}
                          />
                        )}
                        <span className="kws-video-no">
                          {String(indeks + 1).padStart(2, '0')}
                        </span>
                      </div>
                    );
                  })}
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
                    {bolum.baslik?.trim() && (
                      <h2 className="kws-ek-baslik">{bolum.baslik.trim()}</h2>
                    )}
                    {bolum.icerik?.trim() && (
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
