import { useMemo } from 'react';
import {
  SANA_OZEL_SURELERI_MS,
  SANA_OZEL_TOPLAM_MS,
  faz35TorenTemasiGetir,
} from '../../veri/faz35TorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './SanaOzelEvrenToreni.css';

const ASAMA_YILDIZLAR = 'orion_yildiz';
const ASAMA_CIZGILER = 'orion_cizgi';
const ASAMA_PORTAL = 'evren_portal';
const ASAMA_GECIS = 'gecis';

const SANA_OZEL_ADIMLARI = Object.freeze([
  { gecikmeMs: SANA_OZEL_SURELERI_MS.orionYildizMs, asama: ASAMA_CIZGILER },
  {
    gecikmeMs:
      SANA_OZEL_SURELERI_MS.orionYildizMs +
      SANA_OZEL_SURELERI_MS.orionCizgiMs,
    asama: ASAMA_PORTAL,
  },
  {
    gecikmeMs:
      SANA_OZEL_SURELERI_MS.orionYildizMs +
      SANA_OZEL_SURELERI_MS.orionCizgiMs +
      SANA_OZEL_SURELERI_MS.evrenPortalMs,
    asama: ASAMA_GECIS,
  },
]);

// Gerçek Orion (Avcı) Takımyıldızı astronomik konumları (viewBox 640x400)
const ORION_YILDIZLARI = Object.freeze([
  { id: 'meissa', x: 318, y: 74, r: 3.3, g: 120, kirpis: 0.1 }, // Baş
  { id: 'betelgeuse', x: 224, y: 128, r: 5.2, g: 0, kirpis: 0.4, kehribar: true }, // Üst sol omuz (Betelgeuse)
  { id: 'bellatrix', x: 396, y: 142, r: 4.3, g: 240, kirpis: 0.8 }, // Üst sağ omuz (Bellatrix)
  { id: 'alnitak', x: 288, y: 226, r: 3.9, g: 310, kirpis: 0.25 }, // Kemer sol
  { id: 'alnilam', x: 318, y: 217, r: 4.1, g: 420, kirpis: 0.65 }, // Kemer orta
  { id: 'mintaka', x: 348, y: 208, r: 3.9, g: 520, kirpis: 1.05 }, // Kemer sağ
  { id: 'saiph', x: 252, y: 332, r: 4.0, g: 640, kirpis: 0.5 }, // Alt sol ayak (Saiph)
  { id: 'rigel', x: 422, y: 320, r: 5.3, g: 180, kirpis: 0.9 }, // Alt sağ ayak (Rigel)
  // Sağdaki yay / kalkan yayı (Pi Orionis)
  { id: 'kalkan1', x: 468, y: 112, r: 2.6, g: 720, kirpis: 0.3 },
  { id: 'kalkan2', x: 482, y: 148, r: 2.8, g: 820, kirpis: 0.7 },
  { id: 'kalkan3', x: 480, y: 188, r: 2.7, g: 900, kirpis: 1.1 },
  { id: 'kalkan4', x: 458, y: 228, r: 2.5, g: 980, kirpis: 0.45 },
  // Yukarı sol kol (Chi / Nu Orionis)
  { id: 'kol1', x: 206, y: 78, r: 2.7, g: 560, kirpis: 0.2 },
  { id: 'kol2', x: 226, y: 42, r: 2.6, g: 760, kirpis: 0.85 },
  // Kemer altı Orion Bulutsusu / kılıç (M42)
  { id: 'kilic1', x: 312, y: 252, r: 2.7, g: 480, kirpis: 0.55 },
  { id: 'kilic2', x: 315, y: 274, r: 3.1, g: 680, kirpis: 0.95 },
]);

// 1-2 saniye yıldızların tek başına yanıp sönmesinin ardından çizilen ince Orion takımyıldız çizgileri
const ORION_BAGLANTILARI = Object.freeze([
  'M224 128 L318 74 L396 142', // Omuzlar ve baş (Meissa)
  'M224 128 L288 226', // Sol gövde -> Kemer sol (Alnitak)
  'M396 142 L348 208', // Sağ gövde -> Kemer sağ (Mintaka)
  'M288 226 L318 217 L348 208', // Orion Kemeri (3 yıldız)
  'M288 226 L252 332 L422 320 L348 208', // Kemerden ayaklara (Saiph & Rigel)
  'M318 217 L312 252 L315 274', // Kılıç / M42
  'M224 128 L206 78 L226 42', // Yukarı sol kol
  'M396 142 L482 148', // Sağ kalkan kolu
  'M468 112 L482 148 L480 188 L458 228', // Sağ yay / kalkan yayı
]);

const UZAK_EVREN_YILDIZLARI = Object.freeze([
  { x: 6, y: 12, d: 2.4, g: 0 },
  { x: 14, y: 38, d: 2.0, g: 310 },
  { x: 18, y: 78, d: 2.6, g: 580 },
  { x: 84, y: 20, d: 2.3, g: 410 },
  { x: 92, y: 54, d: 2.7, g: 190 },
  { x: 88, y: 82, d: 2.1, g: 690 },
  { x: 9, y: 60, d: 2.2, g: 460 },
  { x: 66, y: 12, d: 1.9, g: 260 },
]);

/**
 * Faz 35 — Sana Özel: Orion (Avcı) Takımyıldızı astronomik yıldız yerleşimi,
 * önce yanıp sönen yıldızlar ve ardından ince bağlantı çizgileri.
 */
export function SanaOzelEvrenToreni({
  tasarimTemasi = 'minimalist',
  ceviriTorenMetni = {},
  atlaMetni = 'Atla',
  onTamamla,
}) {
  const temaStili = useMemo(
    () => faz35TorenTemasiGetir(tasarimTemasi),
    [tasarimTemasi]
  );

  const { asama, atla } = useGirisToreniKontrolu({
    baslangicAsamasi: ASAMA_YILDIZLAR,
    adimPlan: SANA_OZEL_ADIMLARI,
    toplamSureMs: SANA_OZEL_TOPLAM_MS,
    onTamamla,
  });

  const cizgilerAcikMi =
    asama === ASAMA_CIZGILER ||
    asama === ASAMA_PORTAL ||
    asama === ASAMA_GECIS;
  const portalAcikMi = asama === ASAMA_PORTAL || asama === ASAMA_GECIS;
  const cikisMi = asama === ASAMA_GECIS;

  const stilDegiskenleri = {
    '--gt-zemin': temaStili.geceZemin,
    '--gt-zemin-ikincil': temaStili.geceZeminIkincil,
    '--gt-yazi-renk': temaStili.geceYazi,
    '--gt-atla-zemin': 'rgba(255, 255, 255, 0.08)',
    '--gt-atla-kenar': 'rgba(255, 240, 212, 0.34)',
    '--f35-altin': temaStili.altinAna,
    '--f35-altin-parlak': temaStili.altinParlak,
  };

  const mesaj =
    ceviriTorenMetni.mesaj || 'Sana ayırdığım küçük dünyam...';

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} sana-ozel-toren ${
        portalAcikMi ? 'evren-portal-acik' : ''
      } ${cikisMi ? 'gt-cikis' : ''}`.trim()}
      style={stilDegiskenleri}
      role="dialog"
      aria-modal="true"
      aria-label={
        ceviriTorenMetni.ariaEtiketi || 'Sana Özel Orion takımyıldızı töreni'
      }
      data-testid="sana-ozel-toren"
    >
      <button
        type="button"
        className="giris-toren-atla-dugme"
        onClick={atla}
        data-testid="toren-atla-dugme"
      >
        {atlaMetni}
      </button>

      {/* Geniş Kozmik Nebula ve Uzak Arka Plan Yıldızları */}
      <div className="giris-toren-cevre-katman evren-nebula-katman" aria-hidden="true">
        {UZAK_EVREN_YILDIZLARI.map((y, idx) => (
          <span
            key={idx}
            className="evren-uzak-yildiz"
            style={{
              left: `${y.x}%`,
              top: `${y.y}%`,
              width: `${y.d}px`,
              height: `${y.d}px`,
              animationDelay: `${y.g}ms`,
              backgroundColor: temaStili.altinParlak,
            }}
          />
        ))}
      </div>

      {/* Orion (Avcı) Takımyıldızı & Genişleyen Kozmik Portal */}
      <div className="evren-sahne-merkez">
        <div
          className={`evren-kozmik-alan ${cizgilerAcikMi ? 'orion-cizgi-aktif' : ''} ${
            portalAcikMi ? 'evren-portal-parla' : ''
          }`.trim()}
          data-testid="sana-ozel-evren"
        >
          <div className="evren-portal-cekirdek" aria-hidden="true">
            <span className="portal-halka portal-halka-1" />
            <span className="portal-halka portal-halka-2" />
            <span className="portal-halka portal-halka-3" />
          </div>

          <svg
            viewBox="0 0 640 380"
            className="evren-takimyildiz-svg"
            aria-hidden="true"
          >
            {/* Aşama 2: Orion Takımyıldızı İnce Çizgileri */}
            <g fill="none">
              {ORION_BAGLANTILARI.map((d, index) => (
                <path
                  key={d}
                  d={d}
                  pathLength="1"
                  className="orion-bag-hat"
                  style={{ animationDelay: `${index * 160}ms` }}
                  stroke={temaStili.altinAna}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </g>

            {/* Aşama 1: Önce kendi aralarında yanıp sönen Orion Yıldızları */}
            <g>
              {ORION_YILDIZLARI.map((y) => (
                <g
                  key={y.id}
                  className="orion-yildiz-nokta"
                  style={{
                    animationDelay: `${y.g}ms, ${y.kirpis}s`,
                  }}
                >
                  <circle
                    cx={y.x}
                    cy={y.y}
                    r={y.r * 3.2}
                    fill={y.kehribar ? temaStili.altinAna : temaStili.altinParlak}
                    opacity="0.2"
                  />
                  <circle
                    cx={y.x}
                    cy={y.y}
                    r={y.r}
                    fill={y.kehribar ? temaStili.altinAna : temaStili.altinParlak}
                  />
                </g>
              ))}
            </g>
          </svg>
        </div>

        <p
          className={`giris-toren-mesaj evren-mesaj ${
            cizgilerAcikMi ? 'gt-mesaj-gorunur' : ''
          }`.trim()}
          data-testid="sana-ozel-toren-mesaj"
        >
          {mesaj}
        </p>
      </div>
    </section>
  );
}
