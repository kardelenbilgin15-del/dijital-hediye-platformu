import { useId } from 'react';
import { sablonSlotGorunumleriniHazirla } from '../../veri/slotGosterimYardimcilari';
import { OrtamAnimasyonKatmani } from './OrtamAnimasyonMotoru';
import { SablonMedyaSlotu, SablonMetinSlotu } from './SablonSlotAlanlari';
import './EnerjikEditorialSite.css';

const KOBALT_GUNLERI = new Set([
  'yildonumu',
  'babalarGunu',
  'mezuniyet',
  'yeniIsBasari',
  'tesekkur',
]);

/**
 * Enerjik Editorial teması — harici görsel asset kullanmadan tamamen CSS/HTML/inline SVG
 * ile oluşturulan, beş bölümlü yüksek moda/dergi estetiğindeki dijital hediye deneyimi.
 */
export function EnerjikEditorialSite({
  ozelGun,
  temaMetni,
  gunMetni,
  metin,
  hataliVideolar = {},
  onGorselHatasi = () => {},
  onVideoHatasi = () => {},
  sablon = null,
  slotMetinleri = null,
  slotMedyalari = null,
  eksikSlotlariGoster = false,
  onSlotSec,
  dil = 'tr',
}) {
  const monogramId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ustYayId = `enerjik-ust-yay-${monogramId}`;
  const altYayId = `enerjik-alt-yay-${monogramId}`;

  const gunAnahtari = ozelGun || sablon?.ozelGun || 'sanaOzel';
  const animasyonOzelGun = ozelGun || sablon?.ozelGun || null;
  const animasyonTema = sablon?.tasarimTemasi || 'eglenceli';
  const enerjikMetin = metin?.eglenceli?.enerjik || {};
  const gunKopya =
    enerjikMetin.ozelGunler?.[gunAnahtari] ||
    enerjikMetin.ozelGunler?.sanaOzel ||
    {};

  const { slotHaritasi = {} } = sablonSlotGorunumleriniHazirla({
    sablon,
    slotMetinleri: slotMetinleri || {},
    slotMedyalari: slotMedyalari || {},
    eksikSlotlariGoster,
    dil,
  });

  const tarihSlot = slotHaritasi.tarih || null;
  const p1 = slotHaritasi.photo_1 || null;
  const p2 = slotHaritasi.photo_2 || null;
  const p3 = slotHaritasi.photo_3 || null;
  const p4 = slotHaritasi.photo_4 || null;
  const p5 = slotHaritasi.photo_5 || null;
  const p6 = slotHaritasi.photo_6 || null;
  const p7 = slotHaritasi.photo_7 || null;
  const v1 = slotHaritasi.vertical_video_1 || null;
  const not4 = slotHaritasi.not_4 || null;
  const not5 = slotHaritasi.not_5 || null;
  const not9 = slotHaritasi.not_9 || null;
  const letter1 = slotHaritasi.letter_1 || null;
  const senderSlot = slotHaritasi.sender_name || null;

  const heroBaslik = gunKopya.heroBaslik || {};
  const videoBaslik = gunKopya.videoBolumBaslik || {};
  const kayanYazi = gunKopya.kayanYazi || '';
  const kayanTekrar = Array.from({ length: 4 }, () => kayanYazi);
  const not5KobaltMi = KOBALT_GUNLERI.has(gunAnahtari);

  return (
    <article
      className="kws-sayfa enerjik-ed-kok"
      aria-label={`${temaMetni?.ad || 'Enerjik'} — ${gunMetni?.baslik || ''}`}
      data-sablon-id={sablon?.sablonId || ''}
      data-tema="eglenceli"
      data-duzen="enerjik_editoryal"
    >
      {/* ═══ BÖLÜM 1: ÜST BAR + EDİTORYAL KAPAK ═══ */}
      <header className="enerjik-ed-bolum1">
        <div className="enerjik-ed-ust-bar">
          <div className="enerjik-ed-ust-tarih-kapsayici">
            {tarihSlot?.gosterilsinMi && (
              <SablonMetinSlotu
                slot={tarihSlot.slot}
                deger={tarihSlot.metinDegeri}
                dil={dil}
                eksikSlotlariGoster={eksikSlotlariGoster}
                onSlotSec={onSlotSec}
                className="enerjik-ed-ust-tarih"
              />
            )}
          </div>

          <div className="enerjik-ed-monogram" aria-hidden="true">
            <svg
              className="enerjik-ed-monogram-svg"
              viewBox="0 0 120 72"
              width="108"
              height="64"
              focusable="false"
            >
              <defs>
                <path id={ustYayId} d="M 12,34 A 48,26 0 0,1 108,34" />
                <path id={altYayId} d="M 14,44 A 48,24 0 0,0 106,44" />
              </defs>
              <text className="enerjik-ed-monogram-yay-metin">
                <textPath href={`#${ustYayId}`} startOffset="50%" textAnchor="middle">
                  {enerjikMetin.monogramUst || 'ÖZEL SAYI'}
                </textPath>
              </text>
              <polygon
                points="60,23 68,36 60,49 52,36"
                fill="none"
                stroke="#D84315"
                strokeWidth="1.6"
              />
              <circle cx="60" cy="36" r="2.6" fill="#FF6B00" />
              <text className="enerjik-ed-monogram-yay-metin">
                <textPath href={`#${altYayId}`} startOffset="50%" textAnchor="middle">
                  {enerjikMetin.monogramAlt || 'EDİTORYAL'}
                </textPath>
              </text>
            </svg>
          </div>

          <div className="enerjik-ed-ust-sag">
            <a href="#enerjik-bolum-2" className="enerjik-ed-ust-pill">
              {enerjikMetin.ustEtiket || 'SÜRPRİZİ AÇ'}
            </a>
          </div>
        </div>

        <div className="enerjik-ed-hero-izgara">
          <div className="enerjik-ed-hero-foto-sutun">
            {p1?.gosterilsinMi && (
              <SablonMedyaSlotu
                slot={p1.slot}
                medya={p1.medya}
                dil={dil}
                eksikSlotlariGoster={eksikSlotlariGoster}
                metin={metin}
                onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                onSlotSec={onSlotSec}
                sabitOran="4/5"
                className="enerjik-ed-hero-medya-cerceve"
                gorselSinifi="enerjik-ed-hero-foto-gorsel"
              />
            )}
          </div>

          <div className="enerjik-ed-hero-panel">
            <OrtamAnimasyonKatmani
              ozelGun={animasyonOzelGun}
              tasarimTemasi={animasyonTema}
              bolumKonumu="acilis"
              yogunluk="dusuk"
            />
            <div className="enerjik-ed-hero-panel-ic">
              <h1 className="enerjik-ed-hero-baslik">
                <span className="enerjik-ed-hero-satir">
                  <span>{heroBaslik.satir1Duz}</span>{' '}
                  {heroBaslik.satir1Vurgu ? (
                    <em className="enerjik-ed-vurgu">{heroBaslik.satir1Vurgu}</em>
                  ) : null}
                </span>
                <span className="enerjik-ed-hero-satir">
                  <span>{heroBaslik.satir2Duz}</span>{' '}
                  {heroBaslik.satir2Vurgu ? (
                    <em className="enerjik-ed-vurgu">{heroBaslik.satir2Vurgu}</em>
                  ) : null}
                </span>
              </h1>

              {gunKopya.heroDestekPill ? (
                <span className="enerjik-ed-pill enerjik-ed-pill-sari enerjik-ed-hero-pill">
                  {gunKopya.heroDestekPill}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {/* ═══ KESİNTİSİZ TURUNCU KAYAN BANT ═══ */}
      <div className="enerjik-ed-marquee" aria-label={kayanYazi}>
        <div className="enerjik-ed-marquee-ray">
          <div className="enerjik-ed-marquee-grup">
            {kayanTekrar.map((metinOge, indeks) => (
              <span key={`m1-${indeks}`} className="enerjik-ed-marquee-oge">
                {metinOge}
              </span>
            ))}
          </div>
          <div className="enerjik-ed-marquee-grup" aria-hidden="true">
            {kayanTekrar.map((metinOge, indeks) => (
              <span key={`m2-${indeks}`} className="enerjik-ed-marquee-oge">
                {metinOge}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ BÖLÜM 2: ÜÇLÜ KARE ANILAR GALERİSİ ═══ */}
      <section
        id="enerjik-bolum-2"
        className="enerjik-ed-bolum2"
        aria-label={gunKopya.galeriBaslik}
      >
        <OrtamAnimasyonKatmani
          ozelGun={animasyonOzelGun}
          tasarimTemasi={animasyonTema}
          bolumKonumu="galeri"
        />
        <div className="enerjik-ed-bolum-ic">
          <div className="enerjik-ed-bolum-baslik-alani">
            <h2 className="enerjik-ed-bolum-baslik">{gunKopya.galeriBaslik}</h2>
            <p className="enerjik-ed-bolum-altbaslik">{gunKopya.galeriAltBaslik}</p>
          </div>

          <div className="enerjik-ed-galeri-izgara">
            {[
              { foto: p2, not: slotHaritasi.not_1, key: 'photo_2' },
              { foto: p3, not: slotHaritasi.not_2, key: 'photo_3' },
              { foto: p4, not: slotHaritasi.not_3, key: 'photo_4' },
            ].map(({ foto, not, key }) => (
              <figure key={key} className="enerjik-ed-galeri-kart">
                <div className="enerjik-ed-galeri-medya-kutu">
                  {foto?.gosterilsinMi && (
                    <SablonMedyaSlotu
                      slot={foto.slot}
                      medya={foto.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                      onSlotSec={onSlotSec}
                      sabitOran="1/1"
                      className="enerjik-ed-galeri-medya-cerceve"
                      gorselSinifi="enerjik-ed-galeri-gorsel"
                    />
                  )}
                </div>
                <figcaption className="enerjik-ed-galeri-altyazi-sarici">
                  {not?.gosterilsinMi && (
                    <SablonMetinSlotu
                      slot={not.slot}
                      deger={not.metinDegeri}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      onSlotSec={onSlotSec}
                      className="enerjik-ed-galeri-altyazi"
                    />
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ BÖLÜM 3: ÖZEL MESAJLAR & TAM BOY VİDEO ═══ */}
      <section
        className="enerjik-ed-bolum3"
        aria-label={`${videoBaslik.duz || ''} ${videoBaslik.vurgu || ''}`.trim()}
      >
        <div className="enerjik-ed-bolum3-panel">
          <OrtamAnimasyonKatmani
            ozelGun={animasyonOzelGun}
            tasarimTemasi={animasyonTema}
            bolumKonumu="mesaj"
          />
          <div className="enerjik-ed-bolum3-panel-ic">
            <h2 className="enerjik-ed-bolum3-baslik">
              <span>{videoBaslik.duz}</span>{' '}
              {videoBaslik.vurgu ? (
                <em className="enerjik-ed-vurgu">{videoBaslik.vurgu}</em>
              ) : null}
            </h2>

            <div className="enerjik-ed-not-blok">
              {not4?.gosterilsinMi && (
                <SablonMetinSlotu
                  slot={not4.slot}
                  deger={not4.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  onSlotSec={onSlotSec}
                  className="enerjik-ed-not-govde"
                />
              )}
              {gunKopya.not4Pill ? (
                <span className="enerjik-ed-pill enerjik-ed-pill-sari">
                  {gunKopya.not4Pill}
                </span>
              ) : null}
            </div>

            <div className="enerjik-ed-not-blok">
              {not5?.gosterilsinMi && (
                <SablonMetinSlotu
                  slot={not5.slot}
                  deger={not5.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  onSlotSec={onSlotSec}
                  className="enerjik-ed-not-govde"
                />
              )}
              {gunKopya.not5Pill ? (
                <span
                  className={`enerjik-ed-pill ${
                    not5KobaltMi ? 'enerjik-ed-pill-kobalt' : 'enerjik-ed-pill-nane'
                  }`}
                >
                  {gunKopya.not5Pill}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="enerjik-ed-video-sutun">
          {v1?.gosterilsinMi && (
            <SablonMedyaSlotu
              slot={v1.slot}
              medya={v1.medya}
              dil={dil}
              eksikSlotlariGoster={eksikSlotlariGoster}
              metin={metin}
              hataliVideolar={hataliVideolar}
              onVideoHatasi={(_, m) => m?.id && onVideoHatasi(m.id)}
              onSlotSec={onSlotSec}
              sabitOran="4/5"
              className="enerjik-ed-video-cerceve"
              gorselSinifi="enerjik-ed-video-gorsel"
            />
          )}
        </div>
      </section>

      {/* ═══ BÖLÜM 4: TURUNCU FAVORİLER BÖLÜMÜ ═══ */}
      <section
        className="enerjik-ed-bolum4"
        aria-label={`${gunKopya.favorilerBaslikSatir1 || ''} ${gunKopya.favorilerBaslikSatir2 || ''}`.trim()}
      >
        <OrtamAnimasyonKatmani
          ozelGun={animasyonOzelGun}
          tasarimTemasi={animasyonTema}
          bolumKonumu="baslikCevresi"
        />
        <div className="enerjik-ed-bolum-ic">
          <div className="enerjik-ed-favoriler-izgara">
            <div className="enerjik-ed-favoriler-sol">
              <h2 className="enerjik-ed-favoriler-baslik">
                <span className="enerjik-ed-favoriler-satir">
                  {gunKopya.favorilerBaslikSatir1}
                </span>
                <em className="enerjik-ed-favoriler-satir enerjik-ed-vurgu">
                  {gunKopya.favorilerBaslikSatir2}
                </em>
              </h2>
              <p className="enerjik-ed-favoriler-alt">{gunKopya.favorilerAltBaslik}</p>
            </div>

            <div className="enerjik-ed-favoriler-kartlar">
              {[
                { foto: p5, not: slotHaritasi.not_6, key: 'photo_5' },
                { foto: p6, not: slotHaritasi.not_7, key: 'photo_6' },
                { foto: p7, not: slotHaritasi.not_8, key: 'photo_7' },
              ].map(({ foto, not, key }) => (
                <figure key={key} className="enerjik-ed-favori-kart">
                  <div className="enerjik-ed-favori-medya-kutu">
                    {foto?.gosterilsinMi && (
                      <SablonMedyaSlotu
                        slot={foto.slot}
                        medya={foto.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                        onSlotSec={onSlotSec}
                        sabitOran="3/4"
                        className="enerjik-ed-favori-medya-cerceve"
                        gorselSinifi="enerjik-ed-favori-gorsel"
                      />
                    )}
                  </div>
                  <figcaption className="enerjik-ed-favori-altyazi-sarici">
                    {not?.gosterilsinMi && (
                      <SablonMetinSlotu
                        slot={not.slot}
                        deger={not.metinDegeri}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        onSlotSec={onSlotSec}
                        className="enerjik-ed-favori-altyazi"
                      />
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {gunKopya.favorilerPill ? (
            <div className="enerjik-ed-favoriler-alt-pill-sarici">
              <span className="enerjik-ed-pill enerjik-ed-pill-leylak">
                {gunKopya.favorilerPill}
              </span>
            </div>
          ) : null}
        </div>
      </section>

      {/* ═══ BÖLÜM 5: EDİTORYAL MEKTUP & İMZA KAPANIŞI ═══ */}
      <footer className="enerjik-ed-bolum5" aria-label={gunKopya.mektupBaslik}>
        <OrtamAnimasyonKatmani
          ozelGun={animasyonOzelGun}
          tasarimTemasi={animasyonTema}
          bolumKonumu="kapanis"
        />
        <div className="enerjik-ed-bolum-ic">
          <div className="enerjik-ed-bolum-baslik-alani">
            <h2 className="enerjik-ed-bolum-baslik">{gunKopya.mektupBaslik}</h2>
            <p className="enerjik-ed-bolum-altbaslik">{gunKopya.mektupAltBaslik}</p>
          </div>

          <div className="enerjik-ed-mektup-izgara">
            <div className="enerjik-ed-mektup-sutun">
              <h3 className="enerjik-ed-mektup-sutun-baslik">{gunKopya.not9Baslik}</h3>
              {not9?.gosterilsinMi && (
                <SablonMetinSlotu
                  slot={not9.slot}
                  deger={not9.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  onSlotSec={onSlotSec}
                  className="enerjik-ed-mektup-metin"
                />
              )}
            </div>

            <div className="enerjik-ed-mektup-sutun">
              <h3 className="enerjik-ed-mektup-sutun-baslik">
                {gunKopya.mektupSutunBaslik}
              </h3>
              {letter1?.gosterilsinMi && (
                <SablonMetinSlotu
                  slot={letter1.slot}
                  deger={letter1.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  onSlotSec={onSlotSec}
                  className="enerjik-ed-mektup-metin"
                />
              )}
            </div>
          </div>

          <div className="enerjik-ed-imza-alani">
            <div className="enerjik-ed-imza-pill">
              <span className="enerjik-ed-imza-onek">{gunKopya.imzaOnEki}</span>
              {senderSlot?.gosterilsinMi && (
                <SablonMetinSlotu
                  slot={senderSlot.slot}
                  deger={senderSlot.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  onSlotSec={onSlotSec}
                  className="enerjik-ed-imza-ad"
                />
              )}
            </div>
          </div>
        </div>
      </footer>
    </article>
  );
}
