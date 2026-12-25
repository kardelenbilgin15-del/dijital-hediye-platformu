import { useEffect, useRef, useState } from 'react';
import { useDil } from '../../baglam/DilBaglami';
import { sablonSlotGorunumleriniHazirla } from '../../veri/slotGosterimYardimcilari';
import { publicVarlikYolu } from '../../veri/varlikYolu';
import { OrtamAnimasyonKatmani } from './OrtamAnimasyonMotoru';
import { SablonMedyaSlotu, SablonMetinSlotu } from './SablonSlotAlanlari';
import './RomanticEditorialSite.css';

export const ROMANTIK_GORSEL_YOLLARI = Object.freeze({
  arkaplan: encodeURI(publicVarlikYolu('images/romantik/arkaplan 65 saydamlıkla kullandım.jpeg')),
  mektupZarf: encodeURI(publicVarlikYolu('images/romantik/giriş yazısı yazılacak mektup.png')),
  kartpostalVideo: encodeURI(publicVarlikYolu('images/romantik/kartpostal video konulacak.png')),
  cerceveSol: encodeURI(publicVarlikYolu('images/romantik/cercevesoldakullanılacak.png')),
  cerceveSag: encodeURI(publicVarlikYolu('images/romantik/cercevesagdakullanılacak.png')),
  yazi5Cerceve: encodeURI(publicVarlikYolu('images/romantik/yazı5 alanı kopyası.png')),
});

/**
 * 4 Polaroid kartı (Sol -> Sağ -> Sol -> Sağ) arasında dikey olarak akışkan,
 * sürekli S-dalgalı bordo zaman çizelgesini (#78263B) ve 4 bağlantı halkasını hesaplar.
 */
function zamanCizelgesiYoluHesapla(kutu, kartlar) {
  if (!kutu || kartlar.some((k) => !k) || kutu.width <= 0 || kutu.height <= 0) {
    return null;
  }

  const goreli = kartlar.map((k) => ({
    left: k.left - kutu.left,
    right: k.right - kutu.left,
    top: k.top - kutu.top,
    bottom: k.bottom - kutu.top,
    width: k.width,
    height: k.height,
  }));

  const [b1, b2, b3, b4] = goreli;
  const ortaKoridor1 = Math.max(40, b2.left - b1.right);
  const kenarBosluk = Math.min(24, Math.max(12, ortaKoridor1 * 0.08));

  // 4 fotoğraf bağlantı noktası (Sol -> Sağ -> Sol -> Sağ)
  const c1 = { x: b1.right + kenarBosluk, y: b1.top + b1.height * 0.34 };
  const c2 = { x: b2.left - kenarBosluk, y: b2.top + b2.height * 0.58 };
  const c3 = { x: b3.right + kenarBosluk, y: b3.top + b3.height * 0.32 };
  const c4 = { x: b4.left - kenarBosluk, y: b4.top + b4.height * 0.58 };

  // Başlangıç (Foto 1 arkası) ve bitiş (Foto 4 arkası) yumuşak kuyrukları
  const pBaslangic = {
    x: b1.right - Math.min(105, b1.width * 0.27),
    y: b1.top + b1.height * 0.14,
  };
  const pBitis = {
    x: b4.left + Math.min(105, b4.width * 0.27),
    y: b4.top + b4.height * 0.82,
  };

  const egimOrani = 0.54;
  const dy01 = c1.y - pBaslangic.y;
  const dy12 = c2.y - c1.y;
  const dy23 = c3.y - c2.y;
  const dy34 = c4.y - c3.y;
  const dy45 = pBitis.y - c4.y;

  const d = [
    `M ${pBaslangic.x.toFixed(1)} ${pBaslangic.y.toFixed(1)}`,
    `C ${(pBaslangic.x + (c1.x - pBaslangic.x) * 0.58).toFixed(1)} ${pBaslangic.y.toFixed(1)}, ${c1.x.toFixed(1)} ${(c1.y - dy01 * 0.55).toFixed(1)}, ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}`,
    `C ${c1.x.toFixed(1)} ${(c1.y + dy12 * egimOrani).toFixed(1)}, ${c2.x.toFixed(1)} ${(c2.y - dy12 * egimOrani).toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}`,
    `C ${c2.x.toFixed(1)} ${(c2.y + dy23 * egimOrani).toFixed(1)}, ${c3.x.toFixed(1)} ${(c3.y - dy23 * egimOrani).toFixed(1)}, ${c3.x.toFixed(1)} ${c3.y.toFixed(1)}`,
    `C ${c3.x.toFixed(1)} ${(c3.y + dy34 * egimOrani).toFixed(1)}, ${c4.x.toFixed(1)} ${(c4.y - dy34 * egimOrani).toFixed(1)}, ${c4.x.toFixed(1)} ${c4.y.toFixed(1)}`,
    `C ${c4.x.toFixed(1)} ${(c4.y + dy45 * 0.55).toFixed(1)}, ${(c4.x + (pBitis.x - c4.x) * 0.42).toFixed(1)} ${pBitis.y.toFixed(1)}, ${pBitis.x.toFixed(1)} ${pBitis.y.toFixed(1)}`,
  ].join(' ');

  return {
    genislik: Math.round(kutu.width),
    yukseklik: Math.round(kutu.height),
    d,
    noktalar: [c1, c2, c3, c4],
  };
}

/**
 * Polaroid 1 (Sol) -> Polaroid 2 (Sağ) -> Polaroid 3 (Sol) -> Polaroid 4 (Sağ)
 * dikey S-dalgalı kesintisiz zaman çizelgesi.
 */
function RomantikZamanCizgisi({ kapsayiciRef, kartRefleri }) {
  const [geometri, setGeometri] = useState(null);

  useEffect(() => {
    const kapsayici = kapsayiciRef.current;
    if (!kapsayici) return undefined;

    const olcVeGuncelle = () => {
      const kRect = kapsayici.getBoundingClientRect();
      const kRectler = kartRefleri.map((r) => r.current?.getBoundingClientRect() || null);
      const yeni = zamanCizelgesiYoluHesapla(kRect, kRectler);
      if (yeni) {
        setGeometri(yeni);
      }
    };

    const raf = requestAnimationFrame(olcVeGuncelle);
    let gozlemci = null;
    if (typeof ResizeObserver !== 'undefined') {
      gozlemci = new ResizeObserver(olcVeGuncelle);
      gozlemci.observe(kapsayici);
      kartRefleri.forEach((r) => r.current && gozlemci.observe(r.current));
    }
    window.addEventListener('resize', olcVeGuncelle);

    return () => {
      cancelAnimationFrame(raf);
      gozlemci?.disconnect();
      window.removeEventListener('resize', olcVeGuncelle);
    };
  }, [kapsayiciRef, kartRefleri]);

  const g = geometri || {
    genislik: 1440,
    yukseklik: 1342,
    d: 'M 472 161 C 540 161, 600 202, 600 254 C 600 338, 840 324, 840 408 C 840 682, 600 642, 600 916 C 600 1000, 840 986, 840 1070 C 840 1130, 895 1190, 967 1190',
    noktalar: [
      { x: 600, y: 254 },
      { x: 840, y: 408 },
      { x: 600, y: 916 },
      { x: 840, y: 1070 },
    ],
  };

  return (
    <svg
      viewBox={`0 0 ${g.genislik} ${g.yukseklik}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="romantik-svg-ayirici romantik-svg-cizgi romantik-svg-zaman-cizgisi"
      data-testid="romantik-zaman-cizgisi"
      aria-hidden="true"
    >
      <defs>
        <mask id="romantik-halka-bosluk-maske" maskUnits="userSpaceOnUse">
          <rect x="0" y="0" width={g.genislik} height={g.yukseklik} fill="white" />
          {g.noktalar.map((n, idx) => (
            <circle
              key={idx}
              cx={n.x.toFixed(1)}
              cy={n.y.toFixed(1)}
              r="7.2"
              fill="black"
            />
          ))}
        </mask>
      </defs>
      <path
        d={g.d}
        stroke="#78263B"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        mask="url(#romantik-halka-bosluk-maske)"
      />
      {g.noktalar.map((n, idx) => (
        <circle
          key={idx}
          cx={n.x.toFixed(1)}
          cy={n.y.toFixed(1)}
          r="7.2"
          fill="none"
          stroke="#78263B"
          strokeWidth="3.8"
        />
      ))}
    </svg>
  );
}

/**
 * Opak siyah açıklıklı Polaroid görseli (z-index: 1) üzerine fotoğraf katmanını (z-index: 2)
 * ve alt beyaz şerit yazısını (z-index: 3) aynı eğim açısıyla hizalar.
 */
function RomantikPolaroidKart({
  yon = 'sol',
  kartRef,
  fotoSlot,
  yaziSlot,
  dil,
  eksikSlotlariGoster,
  metin,
  onGorselHatasi,
  onSlotSec,
}) {
  const cerceveYolu =
    yon === 'sag'
      ? ROMANTIK_GORSEL_YOLLARI.cerceveSag
      : ROMANTIK_GORSEL_YOLLARI.cerceveSol;

  return (
    <div ref={kartRef} className={`romantik-polaroid-kapsayici ${yon}`}>
      <div className="romantik-polaroid-sahne">
        <img
          src={cerceveYolu}
          alt=""
          aria-hidden="true"
          className="romantik-polaroid-cerceve"
          draggable={false}
          decoding="async"
        />

        <div className={`romantik-polaroid-foto-katman ${yon}`}>
          {fotoSlot?.gosterilsinMi && (
            <SablonMedyaSlotu
              slot={fotoSlot.slot}
              medya={fotoSlot.medya}
              dil={dil}
              eksikSlotlariGoster={eksikSlotlariGoster}
              metin={metin}
              className="romantik-polaroid-medya-kutu"
              gorselSinifi="romantik-foto-img"
              onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
              onSlotSec={onSlotSec}
            />
          )}
        </div>

        <div className={`romantik-polaroid-yazi-alan ${yon}`}>
          {yaziSlot?.gosterilsinMi && (
            <SablonMetinSlotu
              slot={yaziSlot.slot}
              deger={yaziSlot.metinDegeri}
              dil={dil}
              eksikSlotlariGoster={eksikSlotlariGoster}
              className="romantik-polaroid-yazi"
              onSlotSec={onSlotSec}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Romantik (5 Bölümlü Canva Mektup) Tasarım Oluşturucusu.
 * - Özel gün ana başlığı sistem tarafından zarftaki pembe karta otomatik yerleşir.
 * - Tam olarak 12 zorunlu kullanıcı içeriği alır; özel tarih veya alıcı/gönderen ekstra alanı içermez.
 */
export function RomanticEditorialSite({
  ozelGun,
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
  dil: disDil,
}) {
  const { dil: baglamDil, ceviri } = useDil();
  const dil = disDil || baglamDil || 'tr';
  const romantikMetin = ceviri?.sonOnizleme?.romantik?.mektup || {};

  const { slotHaritasi } = sablonSlotGorunumleriniHazirla({
    sablon,
    slotMetinleri: slotMetinleri || {},
    slotMedyalari: slotMedyalari || {},
    eksikSlotlariGoster,
    dil,
  });

  const ozelGunAnahtari =
    ozelGun && romantikMetin.ozelGunBasliklari?.[ozelGun]
      ? ozelGun
      : 'sanaOzel';
  const animasyonOzelGun = ozelGun || sablon?.ozelGun || null;
  const animasyonTema = sablon?.tasarimTemasi || 'romantik';
  const zarfBaslik =
    romantikMetin.ozelGunBasliklari?.[ozelGunAnahtari] || gunMetni?.ad || '';
  const kapanisSabitIfade = romantikMetin.kapanisIfadesi || 'Seni çok seven';

  const video1 = slotHaritasi.vertical_video_1 || null;
  const p1 = slotHaritasi.photo_1 || null;
  const y1 = slotHaritasi.yazi_1 || null;
  const p2 = slotHaritasi.photo_2 || null;
  const y2 = slotHaritasi.yazi_2 || null;
  const p3 = slotHaritasi.photo_3 || null;
  const y3 = slotHaritasi.yazi_3 || null;
  const p4 = slotHaritasi.photo_4 || null;
  const y4 = slotHaritasi.yazi_4 || null;
  const y5 = slotHaritasi.yazi_5 || null;
  const p5 = slotHaritasi.photo_5 || null;
  const y6 = slotHaritasi.yazi_6 || null;

  const anilarKapsayiciRef = useRef(null);
  const p1KartRef = useRef(null);
  const p2KartRef = useRef(null);
  const p3KartRef = useRef(null);
  const p4KartRef = useRef(null);
  const kartRefleri = useRef([p1KartRef, p2KartRef, p3KartRef, p4KartRef]).current;

  const foto5Medya = p5?.medya || null;
  const foto5ArkaPlanUrl = foto5Medya?.onizlemeUrl || '';

  return (
    <article
      className="kws-sayfa kws-tema-romantik romantik-mektup-kok"
      aria-label={zarfBaslik || gunMetni?.ad}
      style={{
        '--romantik-arkaplan-url': `url("${ROMANTIK_GORSEL_YOLLARI.arkaplan}")`,
        '--romantik-yazi5-url': `url("${ROMANTIK_GORSEL_YOLLARI.yazi5Cerceve}")`,
      }}
    >
      {/* BÖLÜM 1–3 KESİNTİSİZ SULUBOYA ÇİÇEKLİ ARKA PLAN ALANI */}
      <div className="romantik-ust-akisi">
        <div className="romantik-suluboya-arkaplan" aria-hidden="true" />

        {/* BÖLÜM 1 — Karşılama / Zarf & Kartpostal Video */}
        <section
          className="romantik-bolum romantik-bolum-1"
          aria-label={zarfBaslik}
        >
          <OrtamAnimasyonKatmani
            ozelGun={animasyonOzelGun}
            tasarimTemasi={animasyonTema}
            bolumKonumu="acilis"
            yogunluk="dusuk"
          />
          <div className="romantik-hero-izgara">
            <div className="romantik-zarf-sutun">
              <div className="romantik-zarf-kapsayici">
                <img
                  src={ROMANTIK_GORSEL_YOLLARI.mektupZarf}
                  alt=""
                  aria-hidden="true"
                  className="romantik-zarf-gorsel"
                  draggable={false}
                  decoding="async"
                  onError={(olay) => {
                    const gorsel = olay.currentTarget;
                    if (gorsel.dataset.nfdDene) return;
                    gorsel.dataset.nfdDene = '1';
                    gorsel.src = encodeURI(
                      publicVarlikYolu(
                        'images/romantik/giriş yazısı yazılacak mektup.png'.normalize(
                          'NFD'
                        )
                      )
                    );
                  }}
                />
                <div className="romantik-zarf-baslik-alan">
                  <h1 className="romantik-zarf-baslik">{zarfBaslik}</h1>
                </div>
              </div>
            </div>

            <div className="romantik-kartpostal-sutun">
              <div className="romantik-kartpostal-kapsayici">
                <img
                  src={ROMANTIK_GORSEL_YOLLARI.kartpostalVideo}
                  alt=""
                  aria-hidden="true"
                  className="romantik-kartpostal-gorsel"
                  draggable={false}
                  decoding="async"
                />
                <div className="romantik-kartpostal-video-alan">
                  {video1?.gosterilsinMi && (
                    <SablonMedyaSlotu
                      slot={video1.slot}
                      medya={video1.medya}
                      dil={dil}
                      eksikSlotlariGoster={eksikSlotlariGoster}
                      metin={metin}
                      hataliVideolar={hataliVideolar}
                      className="romantik-kartpostal-video-kutu"
                      onVideoHatasi={(_, m) => m?.id && onVideoHatasi(m.id)}
                      onSlotSec={onSlotSec}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BÖLÜM 2–3 POLAROİD ANI ZAMAN ÇİZELGESİ (1 Sol -> 2 Sağ -> 3 Sol -> 4 Sağ) */}
        <div className="romantik-anilar-akisi" ref={anilarKapsayiciRef}>
          <OrtamAnimasyonKatmani
            ozelGun={animasyonOzelGun}
            tasarimTemasi={animasyonTema}
            bolumKonumu="galeri"
          />
          <RomantikZamanCizgisi
            kapsayiciRef={anilarKapsayiciRef}
            kartRefleri={kartRefleri}
          />

          {/* BÖLÜM 2 — İlk Polaroid Anı Çifti (Fotoğraf 1 & 2) */}
          <section className="romantik-bolum romantik-bolum-2">
            <div className="romantik-polaroid-cift-izgara">
              <div className="romantik-polaroid-kolon sol">
                <RomantikPolaroidKart
                  yon="sol"
                  kartRef={p1KartRef}
                  fotoSlot={p1}
                  yaziSlot={y1}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
              </div>

              <div className="romantik-svg-bosluk" aria-hidden="true" />

              <div className="romantik-polaroid-kolon sag">
                <RomantikPolaroidKart
                  yon="sag"
                  kartRef={p2KartRef}
                  fotoSlot={p2}
                  yaziSlot={y2}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
              </div>
            </div>
          </section>

          {/* BÖLÜM 3 — İkinci Polaroid Anı Çifti (Fotoğraf 3 & 4) */}
          <section className="romantik-bolum romantik-bolum-3">
            <div className="romantik-polaroid-cift-izgara">
              <div className="romantik-polaroid-kolon sol">
                <RomantikPolaroidKart
                  yon="sol"
                  kartRef={p3KartRef}
                  fotoSlot={p3}
                  yaziSlot={y3}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
              </div>

              <div className="romantik-svg-bosluk" aria-hidden="true" />

              <div className="romantik-polaroid-kolon sag">
                <RomantikPolaroidKart
                  yon="sag"
                  kartRef={p4KartRef}
                  fotoSlot={p4}
                  yaziSlot={y4}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  metin={metin}
                  onGorselHatasi={onGorselHatasi}
                  onSlotSec={onSlotSec}
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* BÖLÜM 4 — Dantel Şeritli ve Bordo Kurdeleli Mektup (Yazı 5) */}
      <section className="romantik-bolum romantik-bolum-4">
        <OrtamAnimasyonKatmani
          ozelGun={animasyonOzelGun}
          tasarimTemasi={animasyonTema}
          bolumKonumu="mesaj"
        />
        <div className="romantik-mektup-bolum-ici">
          <div className="romantik-mektup-cerceve">
            {/* Üst sabit oranlı dantel + fiyonk + dalgalı üst kenar katmanı */}
            <div className="romantik-mektup-katman-ust" aria-hidden="true" />
            {/* Uzun mektuplarda fiyonk bozulmadan dikey uzayan yan dalgalı kenarlar */}
            <div className="romantik-mektup-katman-orta" aria-hidden="true" />
            {/* Alt sabit oranlı dalgalı alt kenar katmanı */}
            <div className="romantik-mektup-katman-alt" aria-hidden="true" />

            <div className="romantik-mektup-yazi-alan">
              {y5?.gosterilsinMi && (
                <SablonMetinSlotu
                  slot={y5.slot}
                  deger={y5.metinDegeri}
                  dil={dil}
                  eksikSlotlariGoster={eksikSlotlariGoster}
                  className="romantik-mektup-yazi"
                  onSlotSec={onSlotSec}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BÖLÜM 5 — Tam Ekran Kapanış Fotoğrafı & İmza */}
      <footer className="romantik-bolum romantik-bolum-5">
        {foto5ArkaPlanUrl ? (
          <div
            className="romantik-kapanis-arkaplan"
            style={{
              backgroundImage: `url("${foto5ArkaPlanUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: p5?.medya?.kadraj
                ? `${p5.medya.kadraj.odakX ?? 50}% ${p5.medya.kadraj.odakY ?? 50}%`
                : 'center',
              ...(p5?.medya?.kadraj?.yakinlastirma > 1
                ? {
                    transform: `scale(${p5.medya.kadraj.yakinlastirma})`,
                    transformOrigin: `${p5.medya.kadraj.odakX ?? 50}% ${p5.medya.kadraj.odakY ?? 50}%`,
                  }
                : {}),
            }}
            aria-hidden="true"
          />
        ) : null}

        {!foto5ArkaPlanUrl && p5?.gosterilsinMi && (
          <div className="romantik-kapanis-eksik-kutu">
            <SablonMedyaSlotu
              slot={p5.slot}
              medya={p5.medya}
              dil={dil}
              eksikSlotlariGoster={eksikSlotlariGoster}
              metin={metin}
              className="romantik-kapanis-medya-kutu"
              gorselSinifi="romantik-foto-img"
              onGorselHatasi={(_, m) => m?.id && onGorselHatasi(m.id)}
              onSlotSec={onSlotSec}
            />
          </div>
        )}

        <div className="romantik-kapanis-ortu" aria-hidden="true" />
        <div className="romantik-kapanis-isilti" aria-hidden="true" />
        <OrtamAnimasyonKatmani
          ozelGun={animasyonOzelGun}
          tasarimTemasi={animasyonTema}
          bolumKonumu="kapanis"
          arkaKatmanZ={1}
        />

        <div className="romantik-kapanis-icerik">
          <div className="romantik-imza-blok">
            <p className="romantik-kapanis-sabit">{kapanisSabitIfade}</p>
            {y6?.gosterilsinMi && (
              <SablonMetinSlotu
                slot={y6.slot}
                deger={y6.metinDegeri}
                dil={dil}
                eksikSlotlariGoster={eksikSlotlariGoster}
                className="romantik-imza-yazi"
                onSlotSec={onSlotSec}
              />
            )}
          </div>
        </div>
      </footer>
    </article>
  );
}
