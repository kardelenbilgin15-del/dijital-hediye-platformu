import { Link } from 'react-router-dom';
import { publicVarlikYolu } from '../../veri/varlikYolu';
import { fotografKadrajStiliAl } from '../../veri/fotografKadraj';
import { SLOT_TURLERI } from '../../veri/sablonTanimlari';
import { ozelTarihSlotunuBicimle } from '../../veri/tarihBicimleme';
import {
  SLOT_GORUNUM_DURUMLARI,
  sablonSlotGorunumleriniHazirla,
} from '../../veri/slotGosterimYardimcilari';
import {
  scriptVurguParcalarinaAyir,
  vintageDergiPlanla,
  vintageKapakBasligiHazirla,
} from '../../veri/vintageEditorialYardimcilari';
import { OtomatikVideoOynatici } from './OtomatikVideoOynatici';
import { OrtamAnimasyonKatmani } from './OrtamAnimasyonMotoru';
import { SablonMedyaSlotu, SablonMetinSlotu } from './SablonSlotAlanlari';
import './VintageEditorialSite.css';

function ScriptVurguluCumle({ metin, tersVurgu = false }) {
  const parcalar = scriptVurguParcalarinaAyir(metin);
  if (!parcalar) return null;

  return (
    <>
      {parcalar.onceki ? `${parcalar.onceki} ` : ''}
      <span className={`vin-script-vurgu ${tersVurgu ? 'ters' : ''}`}>
        {parcalar.vurgu}
      </span>
      {parcalar.sonraki ? ` ${parcalar.sonraki}` : ''}
    </>
  );
}

function VintageFoto({
  foto,
  varsayilanOran,
  cerceveSinifi = '',
  imgSinifi = '',
  onGorselHatasi,
}) {
  if (!foto) return null;
  const { kutuStili, gorselStili } = fotografKadrajStiliAl(foto.kadraj);
  const sonKutuStili = kutuStili || (varsayilanOran ? { aspectRatio: varsayilanOran } : undefined);

  return (
    <div className={`vin-foto-kutu ${cerceveSinifi}`} style={sonKutuStili}>
      <img
        src={foto.onizlemeUrl}
        alt={foto.ad || ''}
        className={`vin-foto-img ${imgSinifi}`}
        style={gorselStili}
        decoding="async"
        onError={() => onGorselHatasi?.(foto.id)}
      />
    </div>
  );
}

const VINTAGE_GORSEL_YOLLARI = Object.freeze({
  damask: publicVarlikYolu('/images/vintage/damask-bg.jpeg'),
  cerceve1: publicVarlikYolu('/images/vintage/cerceve1.png'),
  cerceve2: publicVarlikYolu('/images/vintage/cerceve2.png'),
  cerceve3: publicVarlikYolu('/images/vintage/cerceve3.png'),
  parsomenSol: publicVarlikYolu('/images/vintage/parsomensol.png'),
  parsomenSag: publicVarlikYolu('/images/vintage/parsomensag.png'),
  manzara: publicVarlikYolu('/images/vintage/landspace.jpeg'),
});

const CERCEVE_AYARLARI = Object.freeze({
  kare: { src: VINTAGE_GORSEL_YOLLARI.cerceve1, oran: '505 / 505' },
  yatay: { src: VINTAGE_GORSEL_YOLLARI.cerceve2, oran: '665 / 500' },
  oval: { src: VINTAGE_GORSEL_YOLLARI.cerceve3, oran: '425 / 612' },
});

function BarokCerceve({
  slotVerisi,
  bicim = 'kare',
  sinif = '',
  dil,
  eksikSlotlariGoster,
  metin,
  onGorselHatasi,
  onSlotSec,
}) {
  if (!slotVerisi?.gosterilsinMi) return null;
  const ayar = CERCEVE_AYARLARI[bicim] || CERCEVE_AYARLARI.kare;

  return (
    <figure
      className={`vin-barok-cerceve vin-barok-cerceve-${bicim} ${sinif}`.trim()}
    >
      <div
        className="vin-barok-cerceve-sahne"
        style={{ aspectRatio: ayar.oran }}
      >
        <div className={`vin-barok-foto-ic vin-barok-foto-ic-${bicim}`}>
          <SablonMedyaSlotu
            slot={slotVerisi.slot}
            medya={slotVerisi.medya}
            dil={dil}
            eksikSlotlariGoster={eksikSlotlariGoster}
            metin={metin}
            className="vin-barok-medya-kutu"
            gorselSinifi="vin-foto-img vin-barok-dogal-img"
            onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
            onSlotSec={onSlotSec}
          />
        </div>

        <img
          src={ayar.src}
          alt=""
          aria-hidden="true"
          className="vin-barok-cerceve-kaplama"
          draggable={false}
          decoding="async"
        />
      </div>
    </figure>
  );
}

/**
 * Vintage Editoryal Dergi & Nostaljik Fotoğraf Arşivi teması düzeni.
 * Yalnızca kullanıcının gerçek verilerini kullanır; fotoğraf tekrarı yapmaz ve boş bölümleri gizler.
 */
export function VintageEditorialSite({
  ozelGun = null,
  tema,
  temaMetni,
  gunMetni,
  metin,
  siteBasligi,
  aliciAdi,
  hazirlayanAdi,
  kisaAciklama,
  bicimliTarih,
  ozelTarihHam,
  mesaj,
  gecerliFotograflar,
  gecerliVideolar,
  doluEkBolumler,
  hataliVideolar,
  onGorselHatasi,
  onVideoHatasi,
  hicIcerikYokMu,
  aliciGorunumu,
  sablon = null,
  slotMetinleri = null,
  slotMedyalari = null,
  eksikSlotlariGoster = false,
  onSlotSec,
  dil = 'tr',
}) {
  const vinMetin = metin.vintage;

  const kapak = vintageKapakBasligiHazirla({
    siteBasligi,
    aliciAdi,
    gunAd: gunMetni.ad,
    bicimliTarih,
    ozelSayiOnEki: vinMetin.ozelSayiOnEki,
  });

  const plan = vintageDergiPlanla({
    kisaAciklama,
    mesaj,
    gecerliFotograflar,
    doluEkBolumler,
    posterVarsayilanEtiket: vinMetin.posterEtiketi,
  });

  const zamanTuneliVar =
    Boolean(plan.zamanTuneliFoto) ||
    plan.zamanTuneliParagraflari.length > 0 ||
    plan.zamanTuneliAltBasliklari.length > 0 ||
    plan.kalanMetinBolumleri.length > 0;

  const tumZamanTuneliAltBolumleri = [
    ...plan.zamanTuneliAltBasliklari,
    ...plan.kalanMetinBolumleri,
  ];

  const ilkVurguVar = Boolean(plan.ilkVurguMetni || plan.ilkBannerFoto);
  const ikinciVurguVar = Boolean(
    plan.ikinciVurguBaslik ||
      plan.ikinciBannerFoto ||
      plan.ikinciVurguSutunlari.length > 0
  );
  const kompozisyonVar = Boolean(
    plan.kompozisyonAnaFoto || plan.kompozisyonMetin || plan.kompozisyonDetayFoto
  );
  const posterVar = Boolean(plan.posterVerisi);
  const arsivKartlariVar = plan.aniKartlari.length > 0;
  const videolarVar = gecerliVideolar.length > 0;

  const ilkAnilarHedefi = arsivKartlariVar
    ? 'vin-ani-kartlari'
    : videolarVar
      ? 'vin-videolar'
      : kompozisyonVar
        ? 'vin-kompozisyon'
        : posterVar
          ? 'vin-poster'
          : ilkVurguVar
            ? 'vin-ilk-vurgu'
            : null;

  const ilkBiyografiHedefi = zamanTuneliVar
    ? 'vin-zaman-tuneli'
    : ilkVurguVar
      ? 'vin-ilk-vurgu'
      : 'vin-hero';

  const navBaglantilari = [
    !hicIcerikYokMu ? { id: ilkBiyografiHedefi, etiket: vinMetin.navBiyografi } : null,
    !hicIcerikYokMu && ilkAnilarHedefi
      ? { id: ilkAnilarHedefi, etiket: vinMetin.navAnilar }
      : null,
    !hicIcerikYokMu ? { id: 'vin-footer', etiket: vinMetin.navSonsoz } : null,
  ].filter(Boolean);

  const bolumeKaydir = (hedefId) => {
    const hedef = document.getElementById(hedefId);
    if (hedef) {
      hedef.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (sablon?.duzen === 'vintage_barok') {
    const { slotHaritasi } = sablonSlotGorunumleriniHazirla({
      sablon,
      slotMetinleri: slotMetinleri || {},
      slotMedyalari: slotMedyalari || {},
      eksikSlotlariGoster,
      dil,
    });

    const barokMetin = vinMetin.barok || {};
    const aktifOzelGun = sablon.ozelGun || ozelGun || 'sanaOzel';
    const animasyonOzelGun = ozelGun || sablon?.ozelGun || null;
    const animasyonTema = sablon?.tasarimTemasi || tema?.anahtar || 'vintage';
    const heroBaslik = barokMetin.ozelGunBasliklari?.[aktifOzelGun] || {
      satir1: gunMetni?.ad || '',
      satir2: '',
    };
    const kapanisCumlesi =
      barokMetin.ozelGunKapanislari?.[aktifOzelGun] || gunMetni?.altBaslik || '';

    const tarihSlot = slotHaritasi.special_date || null;
    const p1 = slotHaritasi.photo_1 || null;
    const p2 = slotHaritasi.photo_2 || null;
    const n1 = slotHaritasi.note_1 || null;
    const n2 = slotHaritasi.note_2 || null;
    const p3 = slotHaritasi.photo_3 || null;
    const p4 = slotHaritasi.photo_4 || null;
    const n3 = slotHaritasi.note_3 || null;
    const n4 = slotHaritasi.personal_paragraph || null;
    const video1 = slotHaritasi.vertical_video_1 || null;
    const p5 = slotHaritasi.photo_5 || null;
    const p6 = slotHaritasi.photo_6 || null;
    const p7 = slotHaritasi.photo_7 || null;

    const tamBaslikEtiketi = [heroBaslik.satir1, heroBaslik.satir2]
      .filter(Boolean)
      .join(' ');

    return (
      <article
        className="kws-sayfa kws-tema-vintage vin-sayfa vin-barok"
        aria-label={tamBaslikEtiketi || gunMetni.ad}
        style={{
          '--vin-damask-url': `url("${VINTAGE_GORSEL_YOLLARI.damask}")`,
        }}
      >
        <div className="vin-barok-damask-katman" aria-hidden="true" />

        {/* BÖLÜM 1 — Karşılama / Hero */}
        <section
          className="vin-barok-bolum vin-barok-bolum-1"
          aria-label={tamBaslikEtiketi}
        >
          <div className="vin-barok-ust-serit" aria-hidden="true" />
          <div className="vin-barok-hero-izgara">
            <div className="vin-barok-pudra-panel">
              <OrtamAnimasyonKatmani
                ozelGun={animasyonOzelGun}
                tasarimTemasi={animasyonTema}
                bolumKonumu="acilis"
                yogunluk="dusuk"
              />
              <div className="vin-barok-pudra-ic">
                <div className="vin-barok-tarih-satir">
                  <span className="vin-barok-ucgen sol" aria-hidden="true" />
                  <div className="vin-barok-tarih-cerceve">
                    <div className="vin-barok-tarih-arka">
                      {tarihSlot && (
                        <SablonMetinSlotu
                          slot={tarihSlot.slot}
                          deger={tarihSlot.metinDegeri}
                          dil={dil}
                          eksikSlotlariGoster={eksikSlotlariGoster}
                          className="vin-barok-tarih-metin"
                          onSlotSec={onSlotSec}
                        />
                      )}
                    </div>
                    <img
                      src={VINTAGE_GORSEL_YOLLARI.cerceve2}
                      alt=""
                      aria-hidden="true"
                      className="vin-barok-cerceve-kaplama"
                      draggable={false}
                      decoding="async"
                    />
                  </div>
                  <span className="vin-barok-ucgen sag" aria-hidden="true" />
                </div>

                <h1 className="vin-barok-hero-baslik">
                  <span className="vin-barok-baslik-satir-1">
                    {heroBaslik.satir1}
                  </span>
                  {heroBaslik.satir2 && (
                    <span className="vin-barok-baslik-satir-2">
                      {heroBaslik.satir2}
                    </span>
                  )}
                </h1>
              </div>
            </div>

            <div className="vin-barok-hero-gorsel-sutun">
              {p1?.gosterilsinMi && (
                <SablonMedyaSlotu
                  slot={p1.slot}
                  medya={p1.medya}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  className="vin-barok-hero-foto-kutu"
                  gorselSinifi="vin-foto-img vin-barok-dogal-img"
                  onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                  onSlotSec={onSlotSec}
                />
              )}
            </div>
          </div>
        </section>

        {/* BÖLÜM 2 — İlk Anı ve Not Kolajı */}
        <section className="vin-barok-bolum vin-barok-bolum-2">
          <OrtamAnimasyonKatmani
            ozelGun={animasyonOzelGun}
            tasarimTemasi={animasyonTema}
            bolumKonumu="baslikCevresi"
          />
          <div className="vin-barok-ic-konteyner">
            <div className="vin-barok-kolaj-izgara">
              {/* Sol Sütun: Kare Çerçeveli Fotoğraf 2 + Not 1 */}
              <div className="vin-barok-kolaj-sutun vin-barok-kolaj-sol">
                <BarokCerceve
                  slotVerisi={p2}
                  bicim="kare"
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
                {n1?.gosterilsinMi && (
                  <div className="vin-barok-not-kutu">
                    <SablonMetinSlotu
                      slot={n1.slot}
                      deger={n1.metinDegeri}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      className="vin-barok-kisa-not"
                      onSlotSec={onSlotSec}
                    />
                  </div>
                )}
              </div>

              {/* Orta Sütun: Not 2 + Geniş Yatay Çerçeveli Fotoğraf 3 */}
              <div className="vin-barok-kolaj-sutun vin-barok-kolaj-orta">
                {n2?.gosterilsinMi && (
                  <div className="vin-barok-not-kutu vin-barok-not-ust">
                    <SablonMetinSlotu
                      slot={n2.slot}
                      deger={n2.metinDegeri}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      className="vin-barok-kisa-not"
                      onSlotSec={onSlotSec}
                    />
                  </div>
                )}
                <BarokCerceve
                  slotVerisi={p3}
                  bicim="yatay"
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
              </div>

              {/* Sağ Sütun: Dikey Oval Fotoğraf 4 + Not 3 */}
              <div className="vin-barok-kolaj-sutun vin-barok-kolaj-sag">
                <BarokCerceve
                  slotVerisi={p4}
                  bicim="oval"
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
                {n3?.gosterilsinMi && (
                  <div className="vin-barok-not-kutu">
                    <SablonMetinSlotu
                      slot={n3.slot}
                      deger={n3.metinDegeri}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      className="vin-barok-kisa-not"
                      onSlotSec={onSlotSec}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* BÖLÜM 3 — Parşömen Mektup (Not 4) ve Video */}
        <section className="vin-barok-bolum vin-barok-bolum-3">
          <OrtamAnimasyonKatmani
            ozelGun={animasyonOzelGun}
            tasarimTemasi={animasyonTema}
            bolumKonumu="mesaj"
          />
          <div className="vin-barok-ic-konteyner">
            <div className="vin-barok-mektup-video-izgara">
              <div className="vin-barok-parsomen-sarici">
                <div className="vin-barok-parsomen">
                  <img
                    src={VINTAGE_GORSEL_YOLLARI.parsomenSol}
                    alt=""
                    aria-hidden="true"
                    className="vin-barok-parsomen-gorsel vin-barok-parsomen-sol-gorsel"
                    draggable={false}
                    decoding="async"
                  />
                  <div className="vin-barok-parsomen-icerik">
                    {n4?.gosterilsinMi && (
                      <SablonMetinSlotu
                        slot={n4.slot}
                        deger={n4.metinDegeri}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        className="vin-barok-parsomen-metin"
                        onSlotSec={onSlotSec}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="vin-barok-video-sarici">
                <div className="vin-barok-video-parsomen">
                  <img
                    src={VINTAGE_GORSEL_YOLLARI.parsomenSag}
                    alt=""
                    aria-hidden="true"
                    className="vin-barok-parsomen-gorsel vin-barok-parsomen-sag-gorsel"
                    draggable={false}
                    decoding="async"
                  />
                  <div className="vin-barok-video-oynatici">
                    {video1?.gosterilsinMi && (
                      <SablonMedyaSlotu
                        slot={video1.slot}
                        medya={video1.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        className="vin-barok-video-slot"
                        onVideoHatasi={(_, m) => m?.id && onVideoHatasi(m.id)}
                        onSlotSec={onSlotSec}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BÖLÜM 4 — İkinci Fotoğraf Galerisi (Yazısız Asimetrik Duvar) */}
        <section className="vin-barok-bolum vin-barok-bolum-4">
          <OrtamAnimasyonKatmani
            ozelGun={animasyonOzelGun}
            tasarimTemasi={animasyonTema}
            bolumKonumu="galeri"
          />
          <div className="vin-barok-ic-konteyner">
            <div className="vin-barok-galeri-izgara">
              <div className="vin-barok-galeri-oge vin-barok-galeri-sol">
                <BarokCerceve
                  slotVerisi={p5}
                  bicim="oval"
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
              </div>

              <div className="vin-barok-galeri-oge vin-barok-galeri-orta">
                <BarokCerceve
                  slotVerisi={p6}
                  bicim="yatay"
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
              </div>

              <div className="vin-barok-galeri-oge vin-barok-galeri-sag">
                <BarokCerceve
                  slotVerisi={p7}
                  bicim="kare"
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
              </div>
            </div>
          </div>
        </section>

        {/* BÖLÜM 5 — Kapanış Şeridi */}
        <footer className="vin-barok-bolum vin-barok-bolum-5">
          <OrtamAnimasyonKatmani
            ozelGun={animasyonOzelGun}
            tasarimTemasi={animasyonTema}
            bolumKonumu="kapanis"
          />
          <div className="vin-barok-kapanis-manzara">
            <img
              src={VINTAGE_GORSEL_YOLLARI.manzara}
              alt=""
              aria-hidden="true"
              className="vin-barok-manzara-gorsel"
              draggable={false}
              decoding="async"
            />
            <div className="vin-barok-kapanis-ortu" aria-hidden="true" />
            <p className="vin-barok-kapanis-cumle">{kapanisCumlesi}</p>
          </div>
        </footer>
      </article>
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
    const paragrafSlot =
      slotHaritasi.personal_paragraph || slotHaritasi.short_message || null;
    const ikinciParagrafSlot = slotHaritasi.personal_paragraph_2 || null;
    const siirSlot = slotHaritasi.poem || null;
    const fotoSlotlari = siraliSlotlar.filter(
      (s) => s.tur === SLOT_TURLERI.FOTOGRAF
    );
    const videoSlotlari = siraliSlotlar.filter(
      (s) => s.tur === SLOT_TURLERI.VIDEO
    );

    const p1 = fotoSlotlari[0] || null;
    const p2 = fotoSlotlari[1] || null;
    const p3 = fotoSlotlari[2] || null;
    const p4 = fotoSlotlari[3] || null;
    const p5 = fotoSlotlari[4] || null;
    const p6 = fotoSlotlari[5] || null;
    const arsivKartSlotlari = fotoSlotlari.slice(6);

    const sablonKapak = vintageKapakBasligiHazirla({
      siteBasligi: '',
      aliciAdi:
        aliciSlot?.durum === SLOT_GORUNUM_DURUMLARI.DOLU
          ? aliciSlot.metinDegeri
          : '',
      gunAd: gunMetni.ad,
      bicimliTarih:
        tarihSlot?.durum === SLOT_GORUNUM_DURUMLARI.DOLU
          ? ozelTarihSlotunuBicimle(tarihSlot.metinDegeri, dil)
          : '',
      ozelSayiOnEki: vinMetin.ozelSayiOnEki,
    });

    return (
      <article
        className="kws-sayfa kws-tema-vintage vin-sayfa"
        style={{
          '--vin-zemin': tema.zeminRengi,
          '--vin-ikincil-zemin': tema.ikincilZemin,
          '--vin-cizgi': tema.cerceveRengi,
          '--vin-metin': tema.metinRengi,
          '--vin-ikincil-metin': tema.ikincilMetinRengi,
          '--vin-baslik-font': tema.baslikYaziTipi,
          '--vin-govde-font': tema.govdeYaziTipi,
        }}
        aria-label={sablonKapak.ustAd || gunMetni.ad}
      >
        <div className="vin-kagit-doku" aria-hidden="true" />
        <div className="vin-konteyner">
          {/* B. Hero — Dergi kapağı */}
          <section id="vin-hero" className="vin-hero">
            <div className="vin-hero-satir-1">
              {aliciSlot?.durum === SLOT_GORUNUM_DURUMLARI.DOLU ? (
                <h1 className="vin-hero-ad">{sablonKapak.ustAd}</h1>
              ) : (
                aliciSlot && (
                  <SablonMetinSlotu
                    slot={aliciSlot.slot}
                    deger={aliciSlot.metinDegeri}
                    dil={dil}
                    eksikSlotlariGoster={eksikSlotlariGoster}
                    onSlotSec={onSlotSec}
                  />
                )
              )}
            </div>

            {(p1?.gosterilsinMi || sablonKapak.elYazisiHitap) && (
              <div className="vin-hero-satir-2">
                {p1?.gosterilsinMi && (
                  <figure className="vin-hero-detay">
                    <SablonMedyaSlotu
                      slot={p1.slot}
                      medya={p1.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      className="vin-foto-kutu"
                      gorselSinifi="vin-foto-img"
                      onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  </figure>
                )}
                {sablonKapak.elYazisiHitap && (
                  <p className="vin-hero-hitap">{sablonKapak.elYazisiHitap}</p>
                )}
              </div>
            )}

            {(sablonKapak.altSoyad || sablonKapak.ozelSayiEtiketi) && (
              <div className="vin-hero-satir-3">
                {sablonKapak.altSoyad && (
                  <p className="vin-hero-soyad">{sablonKapak.altSoyad}</p>
                )}
                {sablonKapak.ozelSayiEtiketi && (
                  <span className="vin-hero-sayi-etiketi">
                    {sablonKapak.ozelSayiEtiketi}
                  </span>
                )}
              </div>
            )}
          </section>

          {/* C. Geniş Editoryal Şerit 1 (photo_2) */}
          {p2?.gosterilsinMi && (
            <section id="vin-ilk-vurgu" className="vin-bolum vin-vurgu-bolumu">
              <figure className="vin-banner-21-9">
                <SablonMedyaSlotu
                  slot={p2.slot}
                  medya={p2.medya}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  className="vin-foto-kutu"
                  gorselSinifi="vin-foto-img"
                  onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                  onSlotSec={onSlotSec}
                />
              </figure>
            </section>
          )}

          {/* D. Zaman Tüneli (photo_3 + personal_paragraph) */}
          {(p3?.gosterilsinMi || paragrafSlot?.gosterilsinMi) && (
            <section
              id="vin-zaman-tuneli"
              className="vin-bolum vin-zaman-tuneli"
              aria-label={vinMetin.zamanTuneliAltBaslik}
            >
              <div className="vin-zaman-ust-izgara">
                <div className="vin-zaman-sol-baslik">
                  <span className="vin-kucuk-etiket">
                    {vinMetin.zamanTuneliBaslik}
                  </span>
                  <h2 className="vin-bolum-baslik">
                    {vinMetin.zamanTuneliAltBaslik}
                  </h2>
                </div>

                {p3?.gosterilsinMi && (
                  <figure className="vin-zaman-foto">
                    <SablonMedyaSlotu
                      slot={p3.slot}
                      medya={p3.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      className="vin-foto-kutu"
                      gorselSinifi="vin-foto-img"
                      onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  </figure>
                )}

                {paragrafSlot?.gosterilsinMi && (
                  <div className="vin-zaman-ani-metni">
                    <span className="vin-kucuk-etiket">{metin.mektupBaslik}</span>
                    <SablonMetinSlotu
                      slot={paragrafSlot.slot}
                      deger={paragrafSlot.metinDegeri}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      className="vin-govde-metin vin-ilk-harf"
                      onSlotSec={onSlotSec}
                    />
                    {ikinciParagrafSlot?.gosterilsinMi && (
                      <SablonMetinSlotu
                        slot={ikinciParagrafSlot.slot}
                        deger={ikinciParagrafSlot.metinDegeri}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        className="vin-govde-metin"
                        onSlotSec={onSlotSec}
                      />
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* E. İkinci Geniş Editoryal Şerit (photo_4) */}
          {p4?.gosterilsinMi && (
            <section className="vin-bolum vin-ikinci-vurgu">
              <figure className="vin-banner-16-9">
                <SablonMedyaSlotu
                  slot={p4.slot}
                  medya={p4.medya}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  className="vin-foto-kutu"
                  gorselSinifi="vin-foto-img"
                  onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                  onSlotSec={onSlotSec}
                />
              </figure>
            </section>
          )}

          {/* F. Fotoğraf Kompozisyonu (photo_5 & photo_6) */}
          {(p5?.gosterilsinMi || p6?.gosterilsinMi) && (
            <section
              id="vin-kompozisyon"
              className="vin-bolum vin-kompozisyon"
              aria-label={vinMetin.bolumIkincilBaslik}
            >
              <div className="vin-kompozisyon-izgara">
                {p5?.gosterilsinMi && (
                  <figure className="vin-kompozisyon-sol">
                    <SablonMedyaSlotu
                      slot={p5.slot}
                      medya={p5.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      className="vin-foto-kutu"
                      gorselSinifi="vin-foto-img"
                      onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  </figure>
                )}

                {p6?.gosterilsinMi && (
                  <figure className="vin-kompozisyon-sag-detay">
                    <SablonMedyaSlotu
                      slot={p6.slot}
                      medya={p6.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      className="vin-foto-kutu"
                      gorselSinifi="vin-foto-img"
                      onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  </figure>
                )}
              </div>
            </section>
          )}

          {/* G. Şiir Alanı (poem) */}
          {siirSlot?.gosterilsinMi && (
            <section
              id="vin-poster"
              className="vin-bolum vin-poster"
              aria-label={siirSlot.baslik}
            >
              <div className="vin-poster-merkez">
                <span className="vin-kucuk-etiket">{siirSlot.baslik}</span>
                <SablonMetinSlotu
                  slot={siirSlot.slot}
                  deger={siirSlot.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  className="vin-govde-metin"
                  onSlotSec={onSlotSec}
                />
              </div>
            </section>
          )}

          {/* H. Arşiv Kartları (photo_7, photo_8, ...) */}
          {arsivKartSlotlari.some((s) => s.gosterilsinMi) && (
            <section
              id="vin-ani-kartlari"
              className="vin-bolum vin-arsiv-bolumu"
              aria-label={vinMetin.arsivKartBaslik}
            >
              <div className="vin-arsiv-ust">
                <div>
                  <span className="vin-kucuk-etiket">
                    {vinMetin.bolumIkincilBaslik}
                  </span>
                  <h2 className="vin-bolum-baslik">
                    {vinMetin.arsivKartBaslik}
                  </h2>
                </div>
              </div>
              <div className="vin-ani-kartlar">
                {arsivKartSlotlari.map((cozulen, idx) =>
                  cozulen.gosterilsinMi ? (
                    <article key={cozulen.slotId} className="vin-ani-karti">
                      <figure className="vin-ani-kart-foto">
                        <SablonMedyaSlotu
                          slot={cozulen.slot}
                          medya={cozulen.medya}
                          dil={dil}
                          eksikSlotlariGoster={eksikSlotlariGoster}
                          metin={metin}
                          className="vin-foto-kutu"
                          gorselSinifi="vin-foto-img"
                          onGorselHatasi={(_, m) =>
                            m?.id && onGorselHatasi(m.id)
                          }
                          onSlotSec={onSlotSec}
                        />
                      </figure>
                      <div className="vin-ani-kart-icerik">
                        <span className="vin-kucuk-etiket">
                          {vinMetin.arsivKartNoOnEki}{' '}
                          {String(idx + 7).padStart(2, '0')}
                        </span>
                      </div>
                    </article>
                  ) : null
                )}
              </div>
            </section>
          )}

          {/* Videolar */}
          {videoSlotlari.some((s) => s.gosterilsinMi) && (
            <section
              id="vin-videolar"
              className="vin-bolum vin-video-bolumu"
              aria-label={metin.videolarBaslik}
            >
              <div className="vin-arsiv-ust">
                <div>
                  <span className="vin-kucuk-etiket">
                    {vinMetin.videoBolumBaslik}
                  </span>
                  <h2 className="vin-bolum-baslik">{metin.videolarBaslik}</h2>
                </div>
              </div>
              <div className="vin-video-izgara">
                {videoSlotlari.map((cozulen, idx) =>
                  cozulen.gosterilsinMi ? (
                    <div key={cozulen.slotId} className="vin-video-kart">
                      <SablonMedyaSlotu
                        slot={cozulen.slot}
                        medya={cozulen.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        onVideoHatasi={(_, m) => m?.id && onVideoHatasi(m.id)}
                        onSlotSec={onSlotSec}
                      />
                      <span className="vin-kucuk-etiket vin-video-no">
                        {vinMetin.arsivKartNoOnEki}{' '}
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                  ) : null
                )}
              </div>
            </section>
          )}

          {/* I. Footer */}
          <footer id="vin-footer" className="vin-footer">
            <div className="vin-footer-ic">
              <div className="vin-footer-sol">
                <span className="vin-kucuk-etiket">
                  {vinMetin.kapanisEtiketi}
                </span>
              </div>
              {hazirlayanSlot && (
                <div className="vin-footer-sag">
                  <span className="vin-kucuk-etiket">
                    {metin.hazirlayanPrefix}
                  </span>
                  <SablonMetinSlotu
                    slot={hazirlayanSlot.slot}
                    deger={hazirlayanSlot.metinDegeri}
                    dil={dil}
                    eksikSlotlariGoster={eksikSlotlariGoster}
                    className="vin-footer-imza"
                    onSlotSec={onSlotSec}
                  />
                </div>
              )}
            </div>
          </footer>
        </div>
      </article>
    );
  }

  return (
    <article
      className="kws-sayfa kws-tema-vintage vin-sayfa"
      style={{
        '--vin-zemin': tema.zeminRengi,
        '--vin-ikincil-zemin': tema.ikincilZemin,
        '--vin-cizgi': tema.cerceveRengi,
        '--vin-metin': tema.metinRengi,
        '--vin-ikincil-metin': tema.ikincilMetinRengi,
        '--vin-baslik-font': tema.baslikYaziTipi,
        '--vin-govde-font': tema.govdeYaziTipi,
      }}
      aria-label={siteBasligi || aliciAdi || gunMetni.ad}
    >
      <div className="vin-kagit-doku" aria-hidden="true" />

      {/* A. Header — Minimal ince çizgili üç navigasyon bağlantısı */}
      {navBaglantilari.length > 0 && (
        <header className="vin-header">
          <nav className="vin-nav" aria-label={vinMetin.navAria}>
            {navBaglantilari.map((oge) => (
              <button
                key={oge.id}
                type="button"
                className="vin-nav-dugme"
                onClick={() => bolumeKaydir(oge.id)}
              >
                {oge.etiket}
              </button>
            ))}
          </nav>
        </header>
      )}

      <div className="vin-konteyner">
        {hicIcerikYokMu ? (
          <section className="vin-bos-durum">
            <h2 className="vin-bos-baslik">{metin.bosIcerikBaslik}</h2>
            <p className="vin-bos-aciklama">
              {aliciGorunumu
                ? metin.bosIcerikAliciAciklama
                : metin.bosIcerikAciklama}
            </p>
            {!aliciGorunumu && (
              <Link to="/olustur/icerik" className="vin-bos-dugme">
                ← {metin.icerikEklemeyeGit}
              </Link>
            )}
          </section>
        ) : (
          <>
            {/* B. Hero — Dergi kapağı */}
            <section id="vin-hero" className="vin-hero">
              <div className="vin-hero-satir-1">
                {kapak.ustAd && <h1 className="vin-hero-ad">{kapak.ustAd}</h1>}

                {plan.heroKucukFotolar.length > 0 && (
                  <div className="vin-hero-uc-foto">
                    {plan.heroKucukFotolar.map((foto) => (
                      <figure key={foto.id} className="vin-hero-pul">
                        <VintageFoto
                          foto={foto}
                          varsayilanOran="3 / 4"
                          onGorselHatasi={onGorselHatasi}
                        />
                      </figure>
                    ))}
                  </div>
                )}
              </div>

              {(plan.heroDetayFoto || kapak.elYazisiHitap) && (
                <div className="vin-hero-satir-2">
                  {plan.heroDetayFoto && (
                    <figure className="vin-hero-detay">
                      <VintageFoto
                        foto={plan.heroDetayFoto}
                        varsayilanOran="4 / 5"
                        onGorselHatasi={onGorselHatasi}
                      />
                    </figure>
                  )}

                  {kapak.elYazisiHitap && (
                    <p className="vin-hero-hitap">{kapak.elYazisiHitap}</p>
                  )}
                </div>
              )}

              {(kapak.altSoyad || kapak.ozelSayiEtiketi) && (
                <div className="vin-hero-satir-3">
                  {kapak.altSoyad && (
                    <p className="vin-hero-soyad">{kapak.altSoyad}</p>
                  )}
                  {kapak.ozelSayiEtiketi && (
                    <span className="vin-hero-sayi-etiketi">
                      {ozelTarihHam ? (
                        <time dateTime={ozelTarihHam}>{kapak.ozelSayiEtiketi}</time>
                      ) : (
                        kapak.ozelSayiEtiketi
                      )}
                    </span>
                  )}
                </div>
              )}

              {plan.heroGirisMetni && (
                <p className="vin-hero-giris">{plan.heroGirisMetni}</p>
              )}
            </section>

            {/* C. İlk vurgu sözü ve 21:9 banner */}
            {ilkVurguVar && (
              <section id="vin-ilk-vurgu" className="vin-bolum vin-vurgu-bolumu">
                {plan.ilkVurguMetni && (
                  <blockquote className="vin-buyuk-alinti">
                    <ScriptVurguluCumle metin={plan.ilkVurguMetni} />
                  </blockquote>
                )}

                {plan.ilkBannerFoto && (
                  <figure className="vin-banner-21-9">
                    <VintageFoto
                      foto={plan.ilkBannerFoto}
                      varsayilanOran="21 / 9"
                      onGorselHatasi={onGorselHatasi}
                    />
                  </figure>
                )}
              </section>
            )}

            {/* D. Bölüm 1 — Zaman tüneli */}
            {zamanTuneliVar && (
              <section
                id="vin-zaman-tuneli"
                className="vin-bolum vin-zaman-tuneli"
                aria-label={vinMetin.zamanTuneliAltBaslik}
              >
                <div className="vin-zaman-ust-izgara">
                  <div className="vin-zaman-sol-baslik">
                    <span className="vin-kucuk-etiket">
                      {vinMetin.zamanTuneliBaslik}
                    </span>
                    <h2 className="vin-bolum-baslik">
                      {vinMetin.zamanTuneliAltBaslik}
                    </h2>
                    {bicimliTarih && (
                      <p className="vin-zaman-tarih-not">
                        <time dateTime={ozelTarihHam || bicimliTarih}>
                          {bicimliTarih}
                        </time>
                      </p>
                    )}
                  </div>

                  {plan.zamanTuneliFoto && (
                    <figure className="vin-zaman-foto">
                      <VintageFoto
                        foto={plan.zamanTuneliFoto}
                        varsayilanOran="4 / 5"
                        onGorselHatasi={onGorselHatasi}
                      />
                    </figure>
                  )}

                  {plan.zamanTuneliParagraflari.length > 0 && (
                    <div className="vin-zaman-ani-metni">
                      <span className="vin-kucuk-etiket">{metin.mektupBaslik}</span>
                      {plan.zamanTuneliParagraflari.map((paragraf, idx) => (
                        <p
                          key={`zt-p-${idx}`}
                          className={`vin-govde-metin ${
                            idx === 0 ? 'vin-ilk-harf' : ''
                          }`}
                        >
                          {paragraf}
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                {tumZamanTuneliAltBolumleri.length > 0 && (
                  <div
                    className={`vin-iki-sutun-duzen ${
                      tumZamanTuneliAltBolumleri.length === 1 ? 'tek-sutun' : ''
                    }`}
                  >
                    {tumZamanTuneliAltBolumleri.map((bolum) => (
                      <article key={bolum.id} className="vin-alt-baslik-kart">
                        {bolum.baslik && (
                          <h3 className="vin-alt-baslik">{bolum.baslik}</h3>
                        )}
                        {bolum.icerik && (
                          <p className="vin-govde-metin">{bolum.icerik}</p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* E. İkinci vurgu sözü ve 16:9 banner + iki kısa sütun */}
            {ikinciVurguVar && (
              <section className="vin-bolum vin-ikinci-vurgu">
                {plan.ikinciVurguBaslik && (
                  <h2 className="vin-ikinci-alinti">
                    <ScriptVurguluCumle metin={plan.ikinciVurguBaslik} />
                  </h2>
                )}

                {plan.ikinciBannerFoto && (
                  <figure className="vin-banner-16-9">
                    <VintageFoto
                      foto={plan.ikinciBannerFoto}
                      varsayilanOran="16 / 9"
                      onGorselHatasi={onGorselHatasi}
                    />
                  </figure>
                )}

                {plan.ikinciVurguSutunlari.length > 0 && (
                  <div className="vin-kisa-iki-sutun">
                    {plan.ikinciVurguSutunlari.map((sutun) => (
                      <article key={sutun.id} className="vin-kisa-sutun-ogesi">
                        {sutun.baslik && (
                          <h3 className="vin-alt-baslik">{sutun.baslik}</h3>
                        )}
                        {sutun.icerik && (
                          <p className="vin-govde-metin">{sutun.icerik}</p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* F. Fotoğraf ve metin kompozisyonu */}
            {kompozisyonVar && (
              <section
                id="vin-kompozisyon"
                className="vin-bolum vin-kompozisyon"
                aria-label={plan.kompozisyonMetin?.baslik || vinMetin.bolumIkincilBaslik}
              >
                <div className="vin-kompozisyon-izgara">
                  {plan.kompozisyonAnaFoto && (
                    <figure className="vin-kompozisyon-sol">
                      <VintageFoto
                        foto={plan.kompozisyonAnaFoto}
                        varsayilanOran="1 / 1"
                        onGorselHatasi={onGorselHatasi}
                      />
                    </figure>
                  )}

                  {plan.kompozisyonMetin && (
                    <div className="vin-kompozisyon-orta">
                      {plan.kompozisyonMetin.baslik && (
                        <h3 className="vin-alt-baslik">
                          {plan.kompozisyonMetin.baslik}
                        </h3>
                      )}
                      {plan.kompozisyonMetin.icerik && (
                        <p className="vin-govde-metin">
                          {plan.kompozisyonMetin.icerik}
                        </p>
                      )}
                    </div>
                  )}

                  {plan.kompozisyonDetayFoto && (
                    <figure className="vin-kompozisyon-sag-detay">
                      <VintageFoto
                        foto={plan.kompozisyonDetayFoto}
                        varsayilanOran="1 / 1"
                        onGorselHatasi={onGorselHatasi}
                      />
                    </figure>
                  )}
                </div>
              </section>
            )}

            {/* G. Tipografik poster */}
            {posterVar && (
              <section
                id="vin-poster"
                className="vin-bolum vin-poster"
                aria-label={plan.posterVerisi.etiket}
              >
                {plan.posterSolFoto && (
                  <figure className="vin-poster-foto vin-poster-foto-sol">
                    <VintageFoto
                      foto={plan.posterSolFoto}
                      varsayilanOran="3 / 4"
                      onGorselHatasi={onGorselHatasi}
                    />
                  </figure>
                )}

                <div className="vin-poster-merkez">
                  {plan.posterVerisi.etiket && (
                    <span className="vin-kucuk-etiket">
                      {plan.posterVerisi.etiket}
                    </span>
                  )}
                  <ul className="vin-poster-liste">
                    {plan.posterVerisi.maddeler.map((satir, i) => (
                      <li key={`poster-${i}`} className="vin-poster-satir">
                        {i % 2 === 1 ? (
                          <ScriptVurguluCumle metin={satir} />
                        ) : (
                          satir
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.posterSagFoto && (
                  <figure className="vin-poster-foto vin-poster-foto-sag">
                    <VintageFoto
                      foto={plan.posterSagFoto}
                      varsayilanOran="3 / 4"
                      onGorselHatasi={onGorselHatasi}
                    />
                  </figure>
                )}
              </section>
            )}

            {/* H. Anı kartları arşivi */}
            {arsivKartlariVar && (
              <section
                id="vin-ani-kartlari"
                className="vin-bolum vin-arsiv-bolumu"
                aria-label={vinMetin.arsivKartBaslik}
              >
                <div className="vin-arsiv-ust">
                  <div>
                    <span className="vin-kucuk-etiket">
                      {vinMetin.bolumIkincilBaslik}
                    </span>
                    <h2 className="vin-bolum-baslik">
                      {vinMetin.arsivKartBaslik}
                    </h2>
                  </div>
                  {bicimliTarih && (
                    <time
                      className="vin-arsiv-tarih"
                      dateTime={ozelTarihHam || bicimliTarih}
                    >
                      {bicimliTarih}
                    </time>
                  )}
                </div>

                <div className="vin-ani-kartlar">
                  {plan.aniKartlari.map((kart, idx) => (
                    <article key={kart.anahtar} className="vin-ani-karti">
                      <figure className="vin-ani-kart-foto">
                        <VintageFoto
                          foto={kart.foto}
                          varsayilanOran="3 / 4"
                          onGorselHatasi={onGorselHatasi}
                        />
                      </figure>

                      <div className="vin-ani-kart-icerik">
                        <div className="vin-ani-kart-meta">
                          <span className="vin-kucuk-etiket">
                            {vinMetin.arsivKartNoOnEki}{' '}
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {bicimliTarih && (
                            <span className="vin-ani-kart-tarih">
                              {bicimliTarih}
                            </span>
                          )}
                        </div>
                        {kart.baslik && (
                          <h3 className="vin-ani-kart-baslik">{kart.baslik}</h3>
                        )}
                        {kart.not && (
                          <p className="vin-ani-kart-not">{kart.not}</p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Hareketli Arşiv (Videolar — mevcut otomatik oynatma & ses sistemi korunur) */}
            {videolarVar && (
              <section
                id="vin-videolar"
                className="vin-bolum vin-video-bolumu"
                aria-label={metin.videolarBaslik}
              >
                <div className="vin-arsiv-ust">
                  <div>
                    <span className="vin-kucuk-etiket">
                      {vinMetin.videoBolumBaslik}
                    </span>
                    <h2 className="vin-bolum-baslik">{metin.videolarBaslik}</h2>
                  </div>
                  <span className="vin-arsiv-tarih">
                    {String(gecerliVideolar.length).padStart(2, '0')}
                  </span>
                </div>

                <div
                  className={`vin-video-izgara ${
                    gecerliVideolar.length === 1 ? 'tek-video' : ''
                  }`}
                >
                  {gecerliVideolar.map((video, idx) => {
                    const videoAnahtar = video.id || `vin-video-${idx}`;
                    const videoHataliMi = Boolean(hataliVideolar[videoAnahtar]);
                    return (
                      <div key={videoAnahtar} className="vin-video-kart">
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
                            onYuklemeHatasi={() => onVideoHatasi(videoAnahtar)}
                          />
                        )}
                        <span className="vin-kucuk-etiket vin-video-no">
                          {vinMetin.arsivKartNoOnEki}{' '}
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {/* I. Footer — Sade, nostaljik dergi kapanışı */}
        {!hicIcerikYokMu && (
          <footer id="vin-footer" className="vin-footer">
            <div className="vin-footer-ic">
              <div className="vin-footer-sol">
                <span className="vin-kucuk-etiket">
                  {vinMetin.kapanisEtiketi}
                </span>
                {kisaAciklama ? (
                  <p className="vin-footer-not">{kisaAciklama}</p>
                ) : siteBasligi ? (
                  <p className="vin-footer-not">{siteBasligi}</p>
                ) : null}
              </div>

              <div className="vin-footer-sag">
                {hazirlayanAdi && (
                  <p className="vin-footer-imza">
                    <span>{metin.hazirlayanPrefix}</span>{' '}
                    <span className="vin-script-vurgu">{hazirlayanAdi}</span>
                  </p>
                )}
                <p className="vin-footer-kunye">
                  {gunMetni.ad}
                  {bicimliTarih ? ` · ${bicimliTarih}` : ''} · {temaMetni.ad}
                </p>
              </div>
            </div>
          </footer>
        )}
      </div>
    </article>
  );
}
