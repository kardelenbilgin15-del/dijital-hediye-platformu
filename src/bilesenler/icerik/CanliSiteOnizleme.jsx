import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import { fotografKadrajStiliAl } from '../../veri/fotografKadraj';
import { eskiTarihiBicimle } from '../../veri/tarihBicimleme';
import { tasarimTemalariVerisi } from '../../veri/tasarimTemalariVerisi';
import { KisiselWebSitesi } from '../onizleme/KisiselWebSitesi';
import { OtomatikVideoOynatici } from '../onizleme/OtomatikVideoOynatici';
import './CanliSiteOnizleme.css';

/**
 * Aşama 3 - Canlı Web Sitesi Ön İzlemesi
 * Kullanıcının seçtiği tasarım temasını renk, tipografi, boşluk ve yerleşim diliyle uygular.
 */
export function CanliSiteOnizleme({
  ozelGun,
  tasarimTemasi,
  kisiselBilgiler,
  fotograflar,
  videolar,
  ekBolumler,
  sablon = null,
  slotMetinleri = null,
  slotMedyalari = null,
  eksikSlotlariGoster = true,
  onSlotSec,
}) {
  const { dil, ceviri } = useDil();
  const metin = ceviri.icerikAkisi.canliOnizleme;
  const videoMetin = ceviri.sonOnizleme;
  const [hataliVideolar, setHataliVideolar] = useState({});

  const tema =
    tasarimTemalariVerisi.find((t) => t.anahtar === tasarimTemasi) ||
    tasarimTemalariVerisi[0];
  const temaMetni = ceviri.tasarimTemalari.ogeler[tema.anahtar];
  const gunMetni =
    (ozelGun && ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun]) ||
    ceviri.olusturAkisi.ozelGunAdimi.kategoriler.sanaOzel;

  const gorunenBaslik =
    kisiselBilgiler.siteBasligi.trim() ||
    gunMetni.ornekBaslik ||
    metin.varsayilanSiteBasligi;
  const gorunenAlici = kisiselBilgiler.aliciAdi.trim();
  const gorunenHazirlayan = kisiselBilgiler.hazirlayanAdi.trim();
  const gorunenKisaAciklama =
    kisiselBilgiler.kisaAciklama.trim() || metin.varsayilanKisaAciklama;
  const gorunenMesaj = kisiselBilgiler.mesaj.trim() || metin.varsayilanMesaj;
  const bicimliTarih = eskiTarihiBicimle(kisiselBilgiler.ozelTarih, dil);

  const doluEkBolumler = ekBolumler.filter(
    (b) => b.baslik.trim() || b.icerik.trim()
  );

  const siteIcerigi = sablon ? (
    <div
      className="canli-site-tuval canli-gercek-sablon-kapsam"
      style={{ borderColor: tema.cerceveRengi }}
    >
      <div
        className="canli-ust-cubuk"
        style={{
          backgroundColor: tema.zeminRengi,
          borderBottomColor: tema.cerceveRengi,
        }}
      >
        <div className="maket-noktalar" aria-hidden="true">
          <span style={{ backgroundColor: tema.cerceveRengi }} />
          <span style={{ backgroundColor: tema.cerceveRengi }} />
          <span style={{ backgroundColor: tema.cerceveRengi }} />
        </div>
        <span
          className="canli-site-etiket"
          style={{ color: tema.ikincilMetinRengi }}
        >
          {gunMetni.ad} · {temaMetni.ad}
        </span>
      </div>

      <div className="canli-gercek-onizleme-govde">
        <KisiselWebSitesi
          ozelGun={ozelGun}
          tasarimTemasi={tasarimTemasi}
          kisiselBilgiler={kisiselBilgiler}
          fotograflar={fotograflar}
          videolar={videolar}
          ekBolumler={ekBolumler}
          sablon={sablon}
          slotMetinleri={slotMetinleri}
          slotMedyalari={slotMedyalari}
          eksikSlotlariGoster={eksikSlotlariGoster}
          onSlotSec={onSlotSec}
        />
      </div>
    </div>
  ) : (
    <div
      className={`canli-site-tuval canli-tema-${tema.anahtar}`}
      style={{
        backgroundColor: tema.zeminRengi,
        borderColor: tema.cerceveRengi,
        color: tema.metinRengi,
        fontFamily: tema.govdeYaziTipi,
      }}
    >
      {/* Tarayıcı üst çubuğu */}
      <div
        className="canli-ust-cubuk"
        style={{ borderBottomColor: tema.cerceveRengi }}
      >
        <div className="maket-noktalar" aria-hidden="true">
          <span style={{ backgroundColor: tema.cerceveRengi }} />
          <span style={{ backgroundColor: tema.cerceveRengi }} />
          <span style={{ backgroundColor: tema.cerceveRengi }} />
        </div>
        <span
          className="canli-site-etiket"
          style={{ color: tema.ikincilMetinRengi }}
        >
          {gunMetni.ad} · {temaMetni.ad}
        </span>
      </div>

      {/* İç çerçeve */}
      <div
        className="canli-site-govde"
        style={{ borderColor: tema.cerceveRengi }}
      >
        {/* Kahraman / Başlık Alanı */}
        <header
          className="canli-kahraman"
          style={{ borderBottomColor: tema.cerceveRengi }}
        >
          <div className="canli-meta-satir">
            <span
              className="canli-gun-rozet"
              style={{
                color: tema.vurguRengi,
                borderColor: tema.cerceveRengi,
              }}
            >
              {gunMetni.ad}
            </span>
            {bicimliTarih && (
              <span
                className="canli-tarih"
                style={{ color: tema.ikincilMetinRengi }}
              >
                {bicimliTarih}
              </span>
            )}
          </div>

          <h3
            className="canli-site-baslik"
            style={{ fontFamily: tema.baslikYaziTipi }}
          >
            {gorunenBaslik}
          </h3>

          {gorunenAlici && (
            <p className="canli-alici-satir" style={{ color: tema.vurguRengi }}>
              {metin.aliciPrefix} <strong>{gorunenAlici}</strong>
            </p>
          )}

          <p
            className="canli-kisa-aciklama"
            style={{ color: tema.ikincilMetinRengi }}
          >
            {gorunenKisaAciklama}
          </p>
        </header>

        {/* Fotoğraf Galerisi */}
        <section className="canli-bolum" aria-label={metin.fotograflarBaslik}>
          <div className="canli-bolum-ust">
            <span
              className="canli-bolum-etiket"
              style={{ color: tema.vurguRengi }}
            >
              {metin.fotograflarBaslik}
            </span>
          </div>

          {fotograflar.length > 0 ? (
            <div
              className={`canli-fotograf-izgara ${
                fotograflar.length === 1 ? 'tekli' : ''
              }`}
            >
              {fotograflar.map((foto, indeks) => {
                const { kutuStili, gorselStili } = fotografKadrajStiliAl(
                  foto.kadraj
                );
                return (
                  <figure
                    key={foto.id}
                    className={`canli-foto-cerceve ${
                      indeks === 0 ? 'ilk-foto' : ''
                    }`}
                    style={{
                      backgroundColor: tema.ikincilZemin,
                      borderColor: tema.cerceveRengi,
                      ...kutuStili,
                    }}
                  >
                    <img
                      src={foto.onizlemeUrl}
                      alt={foto.ad}
                      className="canli-foto-img"
                      style={gorselStili}
                    />
                  </figure>
                );
              })}
            </div>
          ) : (
            <div
              className="canli-bos-galeri"
              style={{
                backgroundColor: tema.ikincilZemin,
                borderColor: tema.cerceveRengi,
                color: tema.ikincilMetinRengi,
              }}
            >
              {metin.bosGaleriNotu}
            </div>
          )}
        </section>

        {/* Kişisel Mektup / Mesaj */}
        <section
          className="canli-mesaj-kutusu"
          style={{
            backgroundColor: tema.ikincilZemin,
            borderColor: tema.cerceveRengi,
          }}
        >
          <span
            className="canli-bolum-etiket"
            style={{ color: tema.vurguRengi }}
          >
            {ceviri.olusturAkisi.temaAdimi.maket.mektupEtiketi}
          </span>
          <p
            className={`canli-mesaj-metin ${
              !kisiselBilgiler.mesaj.trim() ? 'yer-tutucu' : ''
            }`}
            style={{ fontFamily: tema.baslikYaziTipi }}
          >
            {gorunenMesaj}
          </p>
        </section>

        {/* Video Anılar */}
        {videolar.length > 0 && (
          <section className="canli-bolum" aria-label={metin.videolarBaslik}>
            <span
              className="canli-bolum-etiket"
              style={{ color: tema.vurguRengi }}
            >
              {metin.videolarBaslik}
            </span>
            <div className="canli-video-izgara">
              {videolar.map((video, indeks) => {
                const videoAnahtar = video.id || `canli-video-${indeks}`;
                return (
                  <div
                    key={videoAnahtar}
                    className="canli-video-cerceve"
                    style={{
                      backgroundColor: tema.ikincilZemin,
                      borderColor: tema.cerceveRengi,
                    }}
                  >
                    {hataliVideolar[videoAnahtar] ? (
                      <div className="kws-video-hata" role="alert">
                        <p className="kws-video-hata-metin">
                          {videoMetin.videoYuklenemedi}
                        </p>
                      </div>
                    ) : (
                      <OtomatikVideoOynatici
                        className="canli-video-oynatici"
                        src={video.onizlemeUrl}
                        kadraj={video.kadraj}
                        metin={videoMetin}
                        onYuklemeHatasi={() =>
                          setHataliVideolar((onceki) => ({
                            ...onceki,
                            [videoAnahtar]: true,
                          }))
                        }
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Ek Kişisel Bölümler */}
        {doluEkBolumler.length > 0 && (
          <div className="canli-ek-bolumler">
            {doluEkBolumler.map((bolum) => (
              <article
                key={bolum.id}
                className="canli-ek-bolum"
                style={{
                  borderColor: tema.cerceveRengi,
                  backgroundColor: tema.ikincilZemin,
                }}
              >
                {bolum.baslik.trim() && (
                  <h4
                    className="canli-ek-baslik"
                    style={{
                      fontFamily: tema.baslikYaziTipi,
                      color: tema.metinRengi,
                    }}
                  >
                    {bolum.baslik}
                  </h4>
                )}
                {bolum.icerik.trim() && (
                  <p
                    className="canli-ek-icerik"
                    style={{ color: tema.ikincilMetinRengi }}
                  >
                    {bolum.icerik}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Alt imza */}
        <footer
          className="canli-site-alt"
          style={{
            borderTopColor: tema.cerceveRengi,
            color: tema.ikincilMetinRengi,
          }}
        >
          <span>
            {gorunenHazirlayan
              ? `${metin.hazirlayanPrefix} ${gorunenHazirlayan}`
              : ceviri.olusturAkisi.temaAdimi.maket.altNot}
          </span>
          <span style={{ color: tema.vurguRengi }}>{temaMetni.ad}</span>
        </footer>
      </div>
    </div>
  );

  return (
    <aside className="canli-onizleme-panel" aria-label={metin.baslik}>
      <div className="canli-panel-ust">
        <div>
          <span className="canli-panel-etiket">
            {temaMetni.ad} · {gunMetni.ad}
          </span>
          <h2 className="canli-panel-baslik">{metin.baslik}</h2>
        </div>

        <Link
          to="/olustur/onizleme"
          className="dugme dugme-ikincil dugme-kucuk"
        >
          {metin.tamEkranAc}
        </Link>
      </div>

      {siteIcerigi}
    </aside>
  );
}
