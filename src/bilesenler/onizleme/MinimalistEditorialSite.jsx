import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { fotografKadrajStiliAl } from '../../veri/fotografKadraj';
import { SLOT_TURLERI } from '../../veri/sablonTanimlari';
import { ozelTarihSlotunuBicimle } from '../../veri/tarihBicimleme';
import {
  SLOT_GORUNUM_DURUMLARI,
  sablonSlotGorunumleriniHazirla,
} from '../../veri/slotGosterimYardimcilari';
import { OtomatikVideoOynatici } from './OtomatikVideoOynatici';
import { OrtamAnimasyonKatmani } from './OrtamAnimasyonMotoru';
import {
  SablonMedyaSlotu,
  SablonMetinSlotu,
  SablonSlotYerTutucu,
} from './SablonSlotAlanlari';
import './MinimalistEditorialSite.css';

function baslikSatirlarinaAyir(hamBaslik) {
  const kelimeler = (hamBaslik || '').trim().split(/\s+/).filter(Boolean);
  if (kelimeler.length === 0) {
    return { ilkKelime: '', ilkSatirDevami: '', ikinciSatir: '' };
  }
  if (kelimeler.length === 1) {
    return { ilkKelime: kelimeler[0], ilkSatirDevami: '', ikinciSatir: '' };
  }
  if (kelimeler.length === 2) {
    return {
      ilkKelime: kelimeler[0],
      ilkSatirDevami: '',
      ikinciSatir: kelimeler[1],
    };
  }
  const bolumNoktasi = Math.max(1, Math.ceil(kelimeler.length / 2));
  return {
    ilkKelime: kelimeler[0],
    ilkSatirDevami: kelimeler.slice(1, bolumNoktasi).join(' '),
    ikinciSatir: kelimeler.slice(bolumNoktasi).join(' '),
  };
}

/**
 * Minimalist Editorial / High Fashion Dergi teması düzeni.
 * Yalnızca kullanıcının gerçek verilerini kullanır; boş bölümleri gizler.
 */
export function MinimalistEditorialSite({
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
  const [menuAcikMi, setMenuAcikMi] = useState(false);
  const menuPanelId = useId();
  const minMetin = metin.minimalist;

  useEffect(() => {
    if (!menuAcikMi) return undefined;
    const tusDinle = (olay) => {
      if (olay.key === 'Escape') {
        setMenuAcikMi(false);
      }
    };
    window.addEventListener('keydown', tusDinle);
    return () => window.removeEventListener('keydown', tusDinle);
  }, [menuAcikMi]);

  const gosterilenBaslik =
    siteBasligi ||
    (aliciAdi ? `${metin.aliciPrefix} ${aliciAdi}` : gunMetni.ad);
  const ustMarkaBasligi = siteBasligi || aliciAdi || gunMetni.ad;

  const { ilkKelime, ilkSatirDevami, ikinciSatir } =
    baslikSatirlarinaAyir(gosterilenBaslik);
  const yedekIkinciSatir =
    !ikinciSatir && gosterilenBaslik !== gunMetni.ad ? gunMetni.ad : ikinciSatir;

  const bannerFotografi =
    gecerliFotograflar.length >= 2 ? gecerliFotograflar[0] : null;
  const galeriFotograflari =
    gecerliFotograflar.length >= 2
      ? gecerliFotograflar.slice(1)
      : gecerliFotograflar;

  const medyaOzetParcalari = [];
  if (gecerliFotograflar.length > 0) {
    medyaOzetParcalari.push(
      `${String(gecerliFotograflar.length).padStart(2, '0')} ${
        gecerliFotograflar.length === 1
          ? minMetin.fotoTekil
          : minMetin.fotoCogul
      }`
    );
  }
  if (gecerliVideolar.length > 0) {
    medyaOzetParcalari.push(
      `${String(gecerliVideolar.length).padStart(2, '0')} ${
        gecerliVideolar.length === 1
          ? minMetin.videoTekil
          : minMetin.videoCogul
      }`
    );
  }

  const bilgiOgeleri = [
    { etiket: minMetin.bilgiEtiketleri.gun, deger: gunMetni.ad },
    bicimliTarih
      ? { etiket: minMetin.bilgiEtiketleri.tarih, deger: bicimliTarih }
      : null,
    aliciAdi
      ? { etiket: minMetin.bilgiEtiketleri.alici, deger: aliciAdi }
      : null,
    hazirlayanAdi
      ? { etiket: minMetin.bilgiEtiketleri.hazirlayan, deger: hazirlayanAdi }
      : null,
    medyaOzetParcalari.length > 0
      ? {
          etiket: minMetin.bilgiEtiketleri.medya,
          deger: medyaOzetParcalari.join(' · '),
        }
      : null,
  ].filter(Boolean);

  const menuBolumleri = [
    !hicIcerikYokMu ? { id: 'min-ed-hero', etiket: gosterilenBaslik } : null,
    mesaj ? { id: 'min-ed-hikaye', etiket: minMetin.hikayeBaslik } : null,
    kisaAciklama ? { id: 'min-ed-alinti', etiket: minMetin.alintiBaslik } : null,
    gecerliFotograflar.length > 0
      ? { id: 'min-ed-galeri', etiket: metin.fotograflarBaslik }
      : null,
    gecerliVideolar.length > 0
      ? { id: 'min-ed-videolar', etiket: metin.videolarBaslik }
      : null,
    doluEkBolumler.length > 0
      ? { id: 'min-ed-bolumler', etiket: minMetin.bolumlerBaslik }
      : null,
  ].filter(Boolean);

  const bolumeKaydir = (hedefId) => {
    setMenuAcikMi(false);
    const hedef = document.getElementById(hedefId);
    if (hedef) {
      hedef.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (sablon && sablon.duzen === 'minimalist_kanva') {
    const { slotHaritasi } = sablonSlotGorunumleriniHazirla({
      sablon,
      slotMetinleri: slotMetinleri || {},
      slotMedyalari: slotMedyalari || {},
      eksikSlotlariGoster,
      dil,
    });

    const kanvaMetin = minMetin.kanva;
    const aktifOzelGun = sablon.ozelGun || ozelGun || 'sanaOzel';
    const animasyonOzelGun = ozelGun || sablon?.ozelGun || null;
    const animasyonTema = sablon?.tasarimTemasi || tema?.anahtar || 'minimalist';
    const acilisBasligi =
      kanvaMetin.ozelGunBasliklari?.[aktifOzelGun] || gunMetni.ad;

    const hazirlayanSlot = slotHaritasi.sender_name || null;
    const foto1Slot = slotHaritasi.photo_1 || null;
    const foto2Slot = slotHaritasi.photo_2 || null;
    const foto3Slot = slotHaritasi.photo_3 || null;
    const girisParagrafSlot = slotHaritasi.personal_paragraph || null;
    const foto4Slot = slotHaritasi.photo_4 || null;
    const bannerAltiMetinSlot = slotHaritasi.personal_paragraph_2 || null;
    const video1Slot = slotHaritasi.vertical_video_1 || null;
    const video2Slot = slotHaritasi.vertical_video_2 || null;
    const foto5Slot = slotHaritasi.photo_5 || null;
    const siirSlot = slotHaritasi.poem || null;
    const foto6Slot = slotHaritasi.photo_6 || null;
    const video3Slot = slotHaritasi.vertical_video_3 || null;
    const foto7Slot = slotHaritasi.photo_7 || null;

    const anilarBolumuGorunurMu =
      Boolean(video1Slot?.gosterilsinMi) ||
      Boolean(video2Slot?.gosterilsinMi) ||
      Boolean(foto5Slot?.gosterilsinMi);

    const kapanisBolumuGorunurMu =
      Boolean(video3Slot?.gosterilsinMi) || Boolean(foto7Slot?.gosterilsinMi);

    return (
      <article
        className="kws-sayfa kws-tema-minimalist min-ed-sayfa min-ed-kanva"
        style={{
          '--kws-zemin': tema.zeminRengi,
          '--kws-ikincil-zemin': tema.ikincilZemin,
          '--kws-cerceve': tema.cerceveRengi,
          '--kws-metin': tema.metinRengi,
          '--kws-ikincil-metin': tema.ikincilMetinRengi,
          '--kws-vurgu': tema.vurguRengi,
          '--kws-baslik-font': tema.baslikYaziTipi,
          '--kws-govde-font': tema.govdeYaziTipi,
        }}
        aria-label={acilisBasligi}
      >
        <div className="min-ed-kanva-konteyner">
          {/* BÖLÜM A (Ekran 1) — Üst İmza Çizgisi ve Açılış Kompozisyonu */}
          <section
            className="min-ed-kanva-ekran min-ed-kanva-acilis"
            aria-label={acilisBasligi}
          >
            <OrtamAnimasyonKatmani
              ozelGun={animasyonOzelGun}
              tasarimTemasi={animasyonTema}
              bolumKonumu="acilis"
              yogunluk="dusuk"
            />
            <header className="min-ed-kanva-ust">
              {hazirlayanSlot && (
                <SablonMetinSlotu
                  slot={hazirlayanSlot.slot}
                  deger={hazirlayanSlot.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  as="span"
                  className="min-ed-kanva-ust-yazar"
                  onSlotSec={onSlotSec}
                />
              )}
              <span className="min-ed-kanva-cizgi" aria-hidden="true" />
            </header>

            <div className="min-ed-kanva-hero-izgara">
              <div className="min-ed-kanva-hero-sol">
                <h1 className="min-ed-kanva-ana-baslik">{acilisBasligi}</h1>
              </div>

              <div className="min-ed-kanva-hero-sag">
                <div className="min-ed-kanva-kapak-ikili">
                  {foto1Slot && foto1Slot.gosterilsinMi && (
                    <figure className="min-ed-kanva-kapak-kart">
                      <SablonMedyaSlotu
                        slot={foto1Slot.slot}
                        medya={foto1Slot.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        className="min-ed-kanva-medya-cerceve min-ed-kanva-foto-cerceve"
                        gorselSinifi="min-ed-kanva-foto-img"
                        onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                        onSlotSec={onSlotSec}
                      />
                    </figure>
                  )}

                  {foto2Slot && foto2Slot.gosterilsinMi && (
                    <figure className="min-ed-kanva-kapak-kart">
                      <SablonMedyaSlotu
                        slot={foto2Slot.slot}
                        medya={foto2Slot.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        className="min-ed-kanva-medya-cerceve min-ed-kanva-foto-cerceve"
                        gorselSinifi="min-ed-kanva-foto-img"
                        onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                        onSlotSec={onSlotSec}
                      />
                    </figure>
                  )}
                </div>

                <p className="min-ed-kanva-kaydir">{kanvaMetin.asagiKaydir}</p>
              </div>
            </div>
          </section>

          {/* BÖLÜM B (Ekran 2) — SEN BENİM İÇİN: Fotoğraf 3 solda, Giriş Paragrafı sağda */}
          {(foto3Slot?.gosterilsinMi || girisParagrafSlot?.gosterilsinMi) && (
            <section
              className="min-ed-kanva-ekran min-ed-kanva-tanitim-bolum"
              aria-label={kanvaMetin.senBenimIcinBaslik}
            >
              <OrtamAnimasyonKatmani
                ozelGun={animasyonOzelGun}
                tasarimTemasi={animasyonTema}
                bolumKonumu="baslikCevresi"
              />
              <div className="min-ed-kanva-baslik-satir">
                <h2 className="min-ed-kanva-bolum-baslik">
                  {kanvaMetin.senBenimIcinBaslik}
                </h2>
                <span className="min-ed-kanva-cizgi" aria-hidden="true" />
              </div>

              <div className="min-ed-kanva-tanitim">
                <div className="min-ed-kanva-tanitim-sol">
                  {foto3Slot && foto3Slot.gosterilsinMi && (
                    <SablonMedyaSlotu
                      slot={foto3Slot.slot}
                      medya={foto3Slot.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      className="min-ed-kanva-medya-cerceve min-ed-kanva-foto-cerceve"
                      gorselSinifi="min-ed-kanva-foto-img"
                      onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  )}
                </div>

                <div className="min-ed-kanva-tanitim-sag">
                  {girisParagrafSlot && girisParagrafSlot.gosterilsinMi && (
                    <SablonMetinSlotu
                      slot={girisParagrafSlot.slot}
                      deger={girisParagrafSlot.metinDegeri}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      as="p"
                      className="min-ed-kanva-paragraf"
                      onSlotSec={onSlotSec}
                    />
                  )}
                </div>
              </div>
            </section>
          )}

          {/* BÖLÜM C (Ekran 3) — GÜNÜN ANLAMI: Tam Genişlik Fotoğraf 4 ve Altında Kişisel Metin */}
          {(foto4Slot?.gosterilsinMi || bannerAltiMetinSlot?.gosterilsinMi) && (
            <section
              className="min-ed-kanva-ekran min-ed-kanva-panoramik"
              aria-label={kanvaMetin.gununAnlamiBaslik}
            >
              <OrtamAnimasyonKatmani
                ozelGun={animasyonOzelGun}
                tasarimTemasi={animasyonTema}
                bolumKonumu="baslikCevresi"
                yogunluk="dusuk"
              />
              <div className="min-ed-kanva-baslik-satir">
                <h2 className="min-ed-kanva-bolum-baslik">
                  {kanvaMetin.gununAnlamiBaslik}
                </h2>
                <span className="min-ed-kanva-cizgi" aria-hidden="true" />
              </div>

              {foto4Slot && foto4Slot.gosterilsinMi && (
                <SablonMedyaSlotu
                  slot={foto4Slot.slot}
                  medya={foto4Slot.medya}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  className="min-ed-kanva-medya-cerceve min-ed-kanva-foto-cerceve min-ed-kanva-panoramik-foto"
                  gorselSinifi="min-ed-kanva-foto-img"
                  onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                  onSlotSec={onSlotSec}
                />
              )}

              {bannerAltiMetinSlot && bannerAltiMetinSlot.gosterilsinMi && (
                <SablonMetinSlotu
                  slot={bannerAltiMetinSlot.slot}
                  deger={bannerAltiMetinSlot.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  as="p"
                  className="min-ed-kanva-panoramik-metin"
                  onSlotSec={onSlotSec}
                />
              )}
            </section>
          )}

          {/* BÖLÜM D (Ekran 4) — ANILARIMIZ (Video 1, Video 2, Fotoğraf 5) */}
          {anilarBolumuGorunurMu && (
            <section
              className="min-ed-kanva-ekran min-ed-kanva-anilar"
              aria-label={kanvaMetin.anilarimizBaslik}
            >
              <OrtamAnimasyonKatmani
                ozelGun={animasyonOzelGun}
                tasarimTemasi={animasyonTema}
                bolumKonumu="galeri"
              />
              <div className="min-ed-kanva-baslik-satir">
                <h2 className="min-ed-kanva-bolum-baslik">
                  {kanvaMetin.anilarimizBaslik}
                </h2>
                <span className="min-ed-kanva-cizgi" aria-hidden="true" />
              </div>

              <div className="min-ed-kanva-anilar-serit">
                {video1Slot && video1Slot.gosterilsinMi && (
                  <div className="min-ed-kanva-anilar-oge min-ed-kanva-anilar-video">
                    <SablonMedyaSlotu
                      slot={video1Slot.slot}
                      medya={video1Slot.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      className="min-ed-kanva-medya-cerceve min-ed-kanva-video-cerceve"
                      onVideoHatasi={(_, m) => m?.id && onVideoHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  </div>
                )}

                {video2Slot && video2Slot.gosterilsinMi && (
                  <div className="min-ed-kanva-anilar-oge min-ed-kanva-anilar-video">
                    <SablonMedyaSlotu
                      slot={video2Slot.slot}
                      medya={video2Slot.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      className="min-ed-kanva-medya-cerceve min-ed-kanva-video-cerceve"
                      onVideoHatasi={(_, m) => m?.id && onVideoHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  </div>
                )}

                {foto5Slot && foto5Slot.gosterilsinMi && (
                  <div className="min-ed-kanva-anilar-oge min-ed-kanva-anilar-foto">
                    <SablonMedyaSlotu
                      slot={foto5Slot.slot}
                      medya={foto5Slot.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      className="min-ed-kanva-medya-cerceve min-ed-kanva-foto-cerceve"
                      gorselSinifi="min-ed-kanva-foto-img"
                      onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* BÖLÜM E (Ekran 5) — Tek Kıtalık Şiir (solda) ve Fotoğraf 6 (sağda) */}
          {(siirSlot?.gosterilsinMi || foto6Slot?.gosterilsinMi) && (
            <section className="min-ed-kanva-ekran min-ed-kanva-siir">
              <OrtamAnimasyonKatmani
                ozelGun={animasyonOzelGun}
                tasarimTemasi={animasyonTema}
                bolumKonumu="mesaj"
              />
              <div className="min-ed-kanva-siir-sol">
                {siirSlot && siirSlot.gosterilsinMi && (
                  <SablonMetinSlotu
                    slot={siirSlot.slot}
                    deger={siirSlot.metinDegeri}
                    dil={dil}
                    eksikSlotlariGoster={eksikSlotlariGoster}
                    as="p"
                    className="min-ed-kanva-siir-metin"
                    onSlotSec={onSlotSec}
                  />
                )}
              </div>

              <div className="min-ed-kanva-siir-sag">
                {foto6Slot && foto6Slot.gosterilsinMi && (
                  <SablonMedyaSlotu
                    slot={foto6Slot.slot}
                    medya={foto6Slot.medya}
                    dil={dil}
                    eksikSlotlariGoster={eksikSlotlariGoster}
                    metin={metin}
                    className="min-ed-kanva-medya-cerceve min-ed-kanva-foto-cerceve"
                    gorselSinifi="min-ed-kanva-foto-img"
                    onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                    onSlotSec={onSlotSec}
                  />
                )}
              </div>
            </section>
          )}

          {/* BÖLÜM F + G (Ekran 6) — İYİ Kİ VARSIN (Video 3 solda, Fotoğraf 7 sağda) ve Alt İmza */}
          <div className="min-ed-kanva-ekran min-ed-kanva-kapanis-ekran">
            <OrtamAnimasyonKatmani
              ozelGun={animasyonOzelGun}
              tasarimTemasi={animasyonTema}
              bolumKonumu="kapanis"
            />
            {kapanisBolumuGorunurMu && (
              <section
                className="min-ed-kanva-kapanis"
                aria-label={kanvaMetin.iyiKiVarsinBaslik}
              >
                <div className="min-ed-kanva-baslik-satir">
                  <h2 className="min-ed-kanva-bolum-baslik">
                    {kanvaMetin.iyiKiVarsinBaslik}
                  </h2>
                  <span className="min-ed-kanva-cizgi" aria-hidden="true" />
                </div>

                <div className="min-ed-kanva-kapanis-serit">
                  {video3Slot && video3Slot.gosterilsinMi && (
                    <div className="min-ed-kanva-kapanis-video">
                      <SablonMedyaSlotu
                        slot={video3Slot.slot}
                        medya={video3Slot.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        className="min-ed-kanva-medya-cerceve min-ed-kanva-video-cerceve"
                        onVideoHatasi={(_, m) => m?.id && onVideoHatasi(m.id)}
                        onSlotSec={onSlotSec}
                      />
                    </div>
                  )}

                  {foto7Slot && foto7Slot.gosterilsinMi && (
                    <div className="min-ed-kanva-kapanis-foto">
                      <SablonMedyaSlotu
                        slot={foto7Slot.slot}
                        medya={foto7Slot.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        className="min-ed-kanva-medya-cerceve min-ed-kanva-foto-cerceve"
                        gorselSinifi="min-ed-kanva-foto-img"
                        onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                        onSlotSec={onSlotSec}
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* BÖLÜM G — Alt İmza (SENİ SEVEN + Hazırlayan Adı) */}
            <footer className="min-ed-kanva-footer">
              <span className="min-ed-kanva-seni-seven">
                {kanvaMetin.seniSeven}
              </span>
              {hazirlayanSlot && (
                <SablonMetinSlotu
                  slot={hazirlayanSlot.slot}
                  deger={hazirlayanSlot.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  as="span"
                  className="min-ed-kanva-footer-yazar"
                  onSlotSec={onSlotSec}
                />
              )}
            </footer>
          </div>
        </div>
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
    const anaMetinSlot =
      slotHaritasi.personal_paragraph || slotHaritasi.short_message || null;
    const siirSlot = slotHaritasi.poem || null;
    const fotoSlotlari = siraliSlotlar.filter(
      (s) => s.tur === SLOT_TURLERI.FOTOGRAF
    );
    const kapakFotoSlot = fotoSlotlari[0] || null;
    const galeriFotoSlotlari = fotoSlotlari.slice(1);
    const videoSlotlari = siraliSlotlar.filter(
      (s) => s.tur === SLOT_TURLERI.VIDEO
    );

    const sablonBaslik =
      aliciSlot?.durum === SLOT_GORUNUM_DURUMLARI.DOLU
        ? aliciSlot.metinDegeri.trim()
        : gunMetni.ad;
    const {
      ilkKelime: sablonIlkKelime,
      ilkSatirDevami: sablonIlkDevam,
      ikinciSatir: sablonIkinciSatir,
    } = baslikSatirlarinaAyir(sablonBaslik);

    const bicimliOzelTarih =
      tarihSlot?.durum === SLOT_GORUNUM_DURUMLARI.DOLU
        ? ozelTarihSlotunuBicimle(tarihSlot.metinDegeri, dil)
        : '';

    const sablonBilgileri = [
      { etiket: minMetin.bilgiEtiketleri.gun, deger: gunMetni.ad },
      bicimliOzelTarih
        ? {
            etiket: minMetin.bilgiEtiketleri.tarih,
            deger: bicimliOzelTarih,
          }
        : null,
      aliciSlot?.durum === SLOT_GORUNUM_DURUMLARI.DOLU
        ? {
            etiket: minMetin.bilgiEtiketleri.alici,
            deger: aliciSlot.metinDegeri,
          }
        : null,
      hazirlayanSlot?.durum === SLOT_GORUNUM_DURUMLARI.DOLU
        ? {
            etiket: minMetin.bilgiEtiketleri.hazirlayan,
            deger: hazirlayanSlot.metinDegeri,
          }
        : null,
    ].filter(Boolean);

    return (
      <article
        className="kws-sayfa kws-tema-minimalist min-ed-sayfa"
        style={{
          '--kws-zemin': tema.zeminRengi,
          '--kws-ikincil-zemin': tema.ikincilZemin,
          '--kws-cerceve': tema.cerceveRengi,
          '--kws-metin': tema.metinRengi,
          '--kws-ikincil-metin': tema.ikincilMetinRengi,
          '--kws-vurgu': tema.vurguRengi,
          '--kws-baslik-font': tema.baslikYaziTipi,
          '--kws-govde-font': tema.govdeYaziTipi,
        }}
        aria-label={sablonBaslik}
      >
        <header className="min-ed-header">
          <div className="min-ed-header-ic">
            <span className="min-ed-header-ad">{sablonBaslik}</span>
          </div>
        </header>

        <div className="min-ed-konteyner">
          <section id="min-ed-hero" className="min-ed-hero">
            <div className="min-ed-hero-sol">
              <span className="min-ed-etiket">{gunMetni.ad}</span>
              {aliciSlot?.durum === SLOT_GORUNUM_DURUMLARI.DOLU ? (
                <h1 className="min-ed-hero-baslik">
                  <span className="min-ed-hero-satir">
                    <span className="min-ed-oval-kapsam">
                      <span className="min-ed-oval-kelime">
                        {sablonIlkKelime}
                      </span>
                      <svg
                        className="min-ed-oval-svg"
                        viewBox="0 0 220 96"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M19 52 C14 23, 62 9, 118 11 C174 13, 211 31, 206 54 C201 79, 148 88, 92 85 C39 82, 13 69, 23 43"
                          fill="none"
                          stroke="#111111"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    {sablonIlkDevam ? ` ${sablonIlkDevam}` : ''}
                  </span>
                  {sablonIkinciSatir && (
                    <span className="min-ed-hero-satir">
                      {sablonIkinciSatir}
                    </span>
                  )}
                </h1>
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

            <div className="min-ed-hero-sag">
              <div className="min-ed-hero-meta">
                {hazirlayanSlot && (
                  <SablonMetinSlotu
                    slot={hazirlayanSlot.slot}
                    deger={hazirlayanSlot.metinDegeri}
                    dil={dil}
                    eksikSlotlariGoster={eksikSlotlariGoster}
                    className="min-ed-hero-hazirlayan"
                    onSlotSec={onSlotSec}
                  />
                )}
              </div>
            </div>
          </section>

          {kapakFotoSlot && kapakFotoSlot.gosterilsinMi && (
            <figure className="min-ed-genis-banner">
              <SablonMedyaSlotu
                slot={kapakFotoSlot.slot}
                medya={kapakFotoSlot.medya}
                dil={dil}
                eksikSlotlariGoster={eksikSlotlariGoster}
                metin={metin}
                className="min-ed-banner-gorsel-kutu"
                gorselSinifi="min-ed-foto-img min-ed-banner-img"
                onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                onSlotSec={onSlotSec}
              />
              <figcaption className="min-ed-banner-alt">
                <span>01</span>
                <span>{gunMetni.ad}</span>
              </figcaption>
            </figure>
          )}

          {sablonBilgileri.length > 0 && (
            <section className="min-ed-bilgi-seridi" aria-label={gunMetni.ad}>
              {sablonBilgileri.map((oge) => (
                <div key={oge.etiket} className="min-ed-bilgi-hucre">
                  <span className="min-ed-bilgi-etiket">{oge.etiket}</span>
                  <span className="min-ed-bilgi-deger">{oge.deger}</span>
                </div>
              ))}
            </section>
          )}

          {anaMetinSlot && anaMetinSlot.gosterilsinMi && (
            <section
              id="min-ed-hikaye"
              className="min-ed-hikaye"
              aria-label={minMetin.hikayeBaslik}
            >
              <div className="min-ed-hikaye-sol">
                <span className="min-ed-bolum-no">01</span>
                <h2 className="min-ed-bolum-baslik">
                  {minMetin.hikayeBaslik}
                </h2>
              </div>
              <div className="min-ed-hikaye-sag">
                <SablonMetinSlotu
                  slot={anaMetinSlot.slot}
                  deger={anaMetinSlot.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  className="min-ed-hikaye-metin"
                  onSlotSec={onSlotSec}
                />
              </div>
            </section>
          )}

          {siirSlot && siirSlot.gosterilsinMi && (
            <section
              id="min-ed-alinti"
              className="min-ed-alinti"
              aria-label={siirSlot.baslik}
            >
              <span className="min-ed-etiket">{siirSlot.baslik}</span>
              <SablonMetinSlotu
                slot={siirSlot.slot}
                deger={siirSlot.metinDegeri}
                dil={dil}
                eksikSlotlariGoster={eksikSlotlariGoster}
                className="min-ed-alinti-metin"
                onSlotSec={onSlotSec}
              />
            </section>
          )}

          {galeriFotoSlotlari.some((s) => s.gosterilsinMi) && (
            <section
              id="min-ed-galeri"
              className="min-ed-galeri"
              aria-label={metin.fotograflarBaslik}
            >
              <div className="min-ed-bolum-ust">
                <h2 className="min-ed-bolum-baslik">
                  {metin.fotograflarBaslik}
                </h2>
              </div>
              <div className="min-ed-galeri-izgara">
                {galeriFotoSlotlari.map((cozulen, indeks) =>
                  cozulen.gosterilsinMi ? (
                    <figure
                      key={cozulen.slotId}
                      className={`min-ed-foto-kart ${
                        indeks === 0 ? 'one-cikan' : ''
                      }`}
                    >
                      <SablonMedyaSlotu
                        slot={cozulen.slot}
                        medya={cozulen.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        className="min-ed-foto-kutu"
                        gorselSinifi="min-ed-foto-img"
                        onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
                        onSlotSec={onSlotSec}
                      />
                      <figcaption className="min-ed-foto-no">
                        No. {String(indeks + 2).padStart(2, '0')}
                      </figcaption>
                    </figure>
                  ) : null
                )}
              </div>
            </section>
          )}

          {videoSlotlari.some((s) => s.gosterilsinMi) && (
            <section
              id="min-ed-videolar"
              className="min-ed-videolar"
              aria-label={metin.videolarBaslik}
            >
              <div className="min-ed-bolum-ust">
                <h2 className="min-ed-bolum-baslik">
                  {metin.videolarBaslik}
                </h2>
              </div>
              <div className="min-ed-video-izgara">
                {videoSlotlari.map((cozulen, indeks) =>
                  cozulen.gosterilsinMi ? (
                    <div key={cozulen.slotId} className="min-ed-video-kart">
                      <SablonMedyaSlotu
                        slot={cozulen.slot}
                        medya={cozulen.medya}
                        dil={dil}
                        eksikSlotlariGoster={eksikSlotlariGoster}
                        metin={metin}
                        className="min-ed-video-oynatici"
                        onVideoHatasi={(_, m) => m?.id && onVideoHatasi(m.id)}
                        onSlotSec={onSlotSec}
                      />
                      <span className="min-ed-video-no">
                        {String(indeks + 1).padStart(2, '0')}
                      </span>
                    </div>
                  ) : null
                )}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className="kws-sayfa kws-tema-minimalist min-ed-sayfa"
      style={{
        '--kws-zemin': tema.zeminRengi,
        '--kws-ikincil-zemin': tema.ikincilZemin,
        '--kws-cerceve': tema.cerceveRengi,
        '--kws-metin': tema.metinRengi,
        '--kws-ikincil-metin': tema.ikincilMetinRengi,
        '--kws-vurgu': tema.vurguRengi,
        '--kws-baslik-font': tema.baslikYaziTipi,
        '--kws-govde-font': tema.govdeYaziTipi,
      }}
      aria-label={gosterilenBaslik}
    >
      {/* A. Minimalist Header */}
      <header className="min-ed-header">
        <div className="min-ed-header-ic">
          <span className="min-ed-header-ad">{ustMarkaBasligi}</span>

          {menuBolumleri.length > 0 && (
            <button
              type="button"
              className={`min-ed-hamburger ${menuAcikMi ? 'acik' : ''}`}
              aria-expanded={menuAcikMi}
              aria-controls={menuPanelId}
              aria-label={
                menuAcikMi ? minMetin.menuKapatAria : minMetin.menuAcAria
              }
              onClick={() => setMenuAcikMi((onceki) => !onceki)}
            >
              <span className="min-ed-hamburger-cizgi" aria-hidden="true" />
              <span className="min-ed-hamburger-cizgi" aria-hidden="true" />
            </button>
          )}
        </div>

        {menuAcikMi && menuBolumleri.length > 0 && (
          <nav
            id={menuPanelId}
            className="min-ed-menu-cekmecesi"
            aria-label={minMetin.menuNavAria}
          >
            <ul className="min-ed-menu-liste">
              {menuBolumleri.map((oge, indeks) => (
                <li key={oge.id} className="min-ed-menu-oge">
                  <button
                    type="button"
                    className="min-ed-menu-baglanti"
                    onClick={() => bolumeKaydir(oge.id)}
                  >
                    <span className="min-ed-menu-no">
                      {String(indeks + 1).padStart(2, '0')}
                    </span>
                    <span className="min-ed-menu-metin">{oge.etiket}</span>
                    <span className="min-ed-menu-ok" aria-hidden="true">
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <div className="min-ed-konteyner">
        {hicIcerikYokMu ? (
          <section className="min-ed-bos-durum">
            <h2 className="min-ed-bos-baslik">{metin.bosIcerikBaslik}</h2>
            <p className="min-ed-bos-aciklama">
              {aliciGorunumu
                ? metin.bosIcerikAliciAciklama
                : metin.bosIcerikAciklama}
            </p>
            {!aliciGorunumu && (
              <Link to="/olustur/icerik" className="min-ed-bos-dugme">
                ← {metin.icerikEklemeyeGit}
              </Link>
            )}
          </section>
        ) : (
          <>
            {/* B. Hero — İki sütunlu asimetrik düzen ve ilk kelime SVG oval */}
            <section id="min-ed-hero" className="min-ed-hero">
              <div className="min-ed-hero-sol">
                <span className="min-ed-etiket">{gunMetni.ad}</span>

                <h1 className="min-ed-hero-baslik">
                  <span className="min-ed-hero-satir">
                    <span className="min-ed-oval-kapsam">
                      <span className="min-ed-oval-kelime">{ilkKelime}</span>
                      <svg
                        className="min-ed-oval-svg"
                        viewBox="0 0 220 96"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M19 52 C14 23, 62 9, 118 11 C174 13, 211 31, 206 54 C201 79, 148 88, 92 85 C39 82, 13 69, 23 43"
                          fill="none"
                          stroke="#111111"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    {ilkSatirDevami ? ` ${ilkSatirDevami}` : ''}
                  </span>

                  {yedekIkinciSatir && (
                    <span className="min-ed-hero-satir">{yedekIkinciSatir}</span>
                  )}
                </h1>
              </div>

              <div className="min-ed-hero-sag">
                <div className="min-ed-hero-meta">
                  {bicimliTarih && (
                    <time
                      className="min-ed-hero-tarih"
                      dateTime={bicimliTarih}
                    >
                      {bicimliTarih}
                    </time>
                  )}

                  {aliciAdi && (
                    <p className="min-ed-hero-alici">
                      <span>{metin.aliciPrefix}:</span>{' '}
                      <strong>{aliciAdi}</strong>
                    </p>
                  )}

                  {hazirlayanAdi && (
                    <p className="min-ed-hero-hazirlayan">
                      {metin.hazirlayanPrefix} {hazirlayanAdi}
                    </p>
                  )}
                </div>

                {(mesaj ||
                  gecerliFotograflar.length > 0 ||
                  doluEkBolumler.length > 0) && (
                  <div className="min-ed-hero-eylemler">
                    {mesaj && (
                      <button
                        type="button"
                        className="min-ed-aksiyon-dugme"
                        onClick={() => bolumeKaydir('min-ed-hikaye')}
                      >
                        <span>{minMetin.mektubaGit}</span>
                        <span aria-hidden="true">↓</span>
                      </button>
                    )}
                    {gecerliFotograflar.length > 0 && (
                      <button
                        type="button"
                        className="min-ed-aksiyon-dugme"
                        onClick={() => bolumeKaydir('min-ed-galeri')}
                      >
                        <span>{minMetin.galeriyeGit}</span>
                        <span aria-hidden="true">↓</span>
                      </button>
                    )}
                    {doluEkBolumler.length > 0 && (
                      <button
                        type="button"
                        className="min-ed-aksiyon-dugme"
                        onClick={() => bolumeKaydir('min-ed-bolumler')}
                      >
                        <span>{minMetin.notlaraGit}</span>
                        <span aria-hidden="true">↓</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* C. Geniş Banner */}
            {bannerFotografi ? (() => {
              const { kutuStili, gorselStili } = fotografKadrajStiliAl(
                bannerFotografi.kadraj
              );
              return (
                <figure className="min-ed-genis-banner">
                  <div className="min-ed-banner-gorsel-kutu" style={kutuStili}>
                    <img
                      src={bannerFotografi.onizlemeUrl}
                      alt={bannerFotografi.ad || gosterilenBaslik}
                      className="min-ed-foto-img min-ed-banner-img"
                      style={gorselStili}
                      decoding="async"
                      onError={() => onGorselHatasi(bannerFotografi.id)}
                    />
                  </div>
                  <figcaption className="min-ed-banner-alt">
                    <span>01</span>
                    <span>
                      {gunMetni.ad}
                      {bicimliTarih ? ` · ${bicimliTarih}` : ''}
                    </span>
                  </figcaption>
                </figure>
              );
            })() : (siteBasligi || kisaAciklama || bicimliTarih) ? (
              <div className="min-ed-banner-tipografik">
                <span className="min-ed-banner-tipografik-etiket">
                  {gunMetni.ad}
                  {bicimliTarih ? ` — ${bicimliTarih}` : ''}
                </span>
                <span className="min-ed-banner-tipografik-baslik">
                  {gosterilenBaslik}
                </span>
              </div>
            ) : null}

            {/* D. Bilgi Şeridi */}
            {bilgiOgeleri.length > 0 && (
              <section
                className="min-ed-bilgi-seridi"
                aria-label={gunMetni.ad}
              >
                {bilgiOgeleri.map((oge) => (
                  <div key={oge.etiket} className="min-ed-bilgi-hucre">
                    <span className="min-ed-bilgi-etiket">{oge.etiket}</span>
                    <span className="min-ed-bilgi-deger">{oge.deger}</span>
                  </div>
                ))}
              </section>
            )}

            {/* E. Hikâye & Kişisel Mektup */}
            {mesaj && (
              <section
                id="min-ed-hikaye"
                className="min-ed-hikaye"
                aria-label={minMetin.hikayeBaslik}
              >
                <div className="min-ed-hikaye-sol">
                  <span className="min-ed-bolum-no">01</span>
                  <h2 className="min-ed-bolum-baslik">
                    {minMetin.hikayeBaslik}
                  </h2>
                  {hazirlayanAdi && (
                    <p className="min-ed-hikaye-yazar">{hazirlayanAdi}</p>
                  )}
                </div>

                <div className="min-ed-hikaye-sag">
                  <p className="min-ed-hikaye-metin">{mesaj}</p>
                </div>
              </section>
            )}

            {/* F. Alıntı (Kısa açıklama varsa görünür) */}
            {kisaAciklama && (
              <section
                id="min-ed-alinti"
                className="min-ed-alinti"
                aria-label={minMetin.alintiBaslik}
              >
                <span className="min-ed-etiket">{minMetin.alintiBaslik}</span>
                <blockquote className="min-ed-alinti-metin">
                  “{kisaAciklama}”
                </blockquote>
                {(hazirlayanAdi || aliciAdi) && (
                  <p className="min-ed-alinti-imza">
                    {hazirlayanAdi
                      ? `— ${hazirlayanAdi}`
                      : `— ${metin.aliciPrefix}: ${aliciAdi}`}
                  </p>
                )}
              </section>
            )}

            {/* G. Fotoğraf Galerisi */}
            {galeriFotograflari.length > 0 && (
              <section
                id="min-ed-galeri"
                className="min-ed-galeri"
                aria-label={metin.fotograflarBaslik}
              >
                <div className="min-ed-bolum-ust">
                  <h2 className="min-ed-bolum-baslik">
                    {metin.fotograflarBaslik}
                  </h2>
                  <span className="min-ed-bolum-sayac">
                    {String(gecerliFotograflar.length).padStart(2, '0')}
                  </span>
                </div>

                <div
                  className={`min-ed-galeri-izgara ${
                    galeriFotograflari.length === 1 ? 'tek-foto' : ''
                  }`}
                >
                  {galeriFotograflari.map((foto, indeks) => {
                    const siraNo = bannerFotografi ? indeks + 2 : indeks + 1;
                    const { kutuStili, gorselStili } = fotografKadrajStiliAl(
                      foto.kadraj
                    );
                    return (
                      <figure
                        key={foto.id}
                        className={`min-ed-foto-kart ${
                          indeks === 0 && galeriFotograflari.length > 1
                            ? 'one-cikan'
                            : ''
                        }`}
                      >
                        <div className="min-ed-foto-kutu" style={kutuStili}>
                          <img
                            src={foto.onizlemeUrl}
                            alt={foto.ad}
                            className="min-ed-foto-img"
                            style={gorselStili}
                            decoding="async"
                            onError={() => onGorselHatasi(foto.id)}
                          />
                        </div>
                        <figcaption className="min-ed-foto-no">
                          No. {String(siraNo).padStart(2, '0')}
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              </section>
            )}

            {/* H. Videolar */}
            {gecerliVideolar.length > 0 && (
              <section
                id="min-ed-videolar"
                className="min-ed-videolar"
                aria-label={metin.videolarBaslik}
              >
                <div className="min-ed-bolum-ust">
                  <h2 className="min-ed-bolum-baslik">
                    {metin.videolarBaslik}
                  </h2>
                  <span className="min-ed-bolum-sayac">
                    {String(gecerliVideolar.length).padStart(2, '0')}
                  </span>
                </div>

                <div
                  className={`min-ed-video-izgara ${
                    gecerliVideolar.length === 1 ? 'tek-video' : ''
                  }`}
                >
                  {gecerliVideolar.map((video, indeks) => {
                    const videoAnahtar = video.id || `video-${indeks}`;
                    const videoHataliMi = Boolean(hataliVideolar[videoAnahtar]);
                    return (
                      <div key={videoAnahtar} className="min-ed-video-kart">
                        {videoHataliMi ? (
                          <div className="kws-video-hata" role="alert">
                            <p className="kws-video-hata-metin">
                              {metin.videoYuklenemedi}
                            </p>
                          </div>
                        ) : (
                          <OtomatikVideoOynatici
                            className="min-ed-video-oynatici"
                            src={video.onizlemeUrl}
                            kadraj={video.kadraj}
                            metin={metin}
                            onYuklemeHatasi={() => onVideoHatasi(videoAnahtar)}
                          />
                        )}
                        <span className="min-ed-video-no">
                          {String(indeks + 1).padStart(2, '0')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* I. Ek Bölümler / Notlar */}
            {doluEkBolumler.length > 0 && (
              <section
                id="min-ed-bolumler"
                className="min-ed-bolumler"
                aria-label={minMetin.bolumlerBaslik}
              >
                <div className="min-ed-bolum-ust">
                  <h2 className="min-ed-bolum-baslik">
                    {minMetin.bolumlerBaslik}
                  </h2>
                  <span className="min-ed-bolum-sayac">
                    {String(doluEkBolumler.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="min-ed-bolum-izgara">
                  {doluEkBolumler.map((bolum, indeks) => (
                    <article key={bolum.id} className="min-ed-bolum-kart">
                      <span className="min-ed-bolum-kart-no">
                        {String(indeks + 1).padStart(2, '0')}
                      </span>
                      {bolum.baslik?.trim() && (
                        <h3 className="min-ed-bolum-kart-baslik">
                          {bolum.baslik.trim()}
                        </h3>
                      )}
                      {bolum.icerik?.trim() && (
                        <p className="min-ed-bolum-kart-icerik">
                          {bolum.icerik.trim()}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* J. Alt İmza */}
        {(hazirlayanAdi || bicimliTarih) && !hicIcerikYokMu && (
          <footer id="min-ed-imza" className="min-ed-footer">
            <span>
              {hazirlayanAdi
                ? `${metin.hazirlayanPrefix} ${hazirlayanAdi}`
                : `${gunMetni.ad}${bicimliTarih ? ` · ${bicimliTarih}` : ''}`}
            </span>
            <span className="min-ed-footer-tema">{temaMetni.ad}</span>
          </footer>
        )}
      </div>
    </article>
  );
}
