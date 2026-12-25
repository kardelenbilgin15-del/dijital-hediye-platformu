import { useMemo } from 'react';
import {
  MEZUNIYET_SURELERI_MS,
  MEZUNIYET_TOPLAM_MS,
  faz35TorenTemasiGetir,
} from '../../veri/faz35TorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './MezuniyetAgacToreni.css';

const ASAMA_GOVDE = 'govde_dallar';
const ASAMA_CICEK = 'cicek_acilis';
const ASAMA_DOKULUS = 'yaprak_dokulme';
const ASAMA_GECIS = 'gecis';

const MEZUNIYET_ADIMLARI = Object.freeze([
  { gecikmeMs: MEZUNIYET_SURELERI_MS.govdeDalMs, asama: ASAMA_CICEK },
  {
    gecikmeMs:
      MEZUNIYET_SURELERI_MS.govdeDalMs + MEZUNIYET_SURELERI_MS.cicekAcilisMs,
    asama: ASAMA_DOKULUS,
  },
  {
    gecikmeMs:
      MEZUNIYET_SURELERI_MS.govdeDalMs +
      MEZUNIYET_SURELERI_MS.cicekAcilisMs +
      MEZUNIYET_SURELERI_MS.yaprakDokulmeMs,
    asama: ASAMA_GECIS,
  },
]);

// Ekrandan taşan ana ve ikincil kiraz çiçeği dalları (viewBox 1200x840)
const KIRAZ_DALLARI = Object.freeze([
  { d: 'M320 620 C240 490, 120 420, -40 310', k: 18, g: 80 },
  { d: 'M390 480 C260 350, 140 240, 20 90', k: 15, g: 140 },
  { d: 'M460 440 C380 280, 310 150, 240 -20', k: 14, g: 200 },
  { d: 'M535 420 C510 260, 480 120, 510 -30', k: 15, g: 240 },
  { d: 'M595 430 C690 280, 770 150, 880 -20', k: 16, g: 160 },
  { d: 'M625 495 C790 380, 960 280, 1230 160', k: 17, g: 120 },
  { d: 'M645 555 C830 490, 1020 450, 1240 410', k: 14, g: 260 },
  { d: 'M210 380 C160 320, 110 290, 50 260', k: 9, g: 310 },
  { d: 'M300 280 C270 190, 240 140, 170 80', k: 8.5, g: 360 },
  { d: 'M745 340 C790 260, 850 210, 960 150', k: 9.5, g: 340 },
  { d: 'M860 365 C940 320, 1040 310, 1140 290', k: 9, g: 390 },
  { d: 'M420 220 C445 140, 435 80, 415 20', k: 8, g: 410 },
  { d: 'M680 260 C665 180, 680 110, 725 35', k: 8.5, g: 430 },
  { d: 'M140 460 C110 495, 75 515, 25 535', k: 7.5, g: 460 },
  { d: 'M980 480 C1050 510, 1110 545, 1185 570', k: 8, g: 490 },
]);

// Yoğun ve organik kiraz çiçeği taç kümeleri
const SAKURA_KUMELERI = Object.freeze([
  // Sol uzanan dallar
  [45, 295, 1.35], [105, 345, 1.1], [160, 275, 1.25], [85, 215, 1.4],
  [205, 355, 1.15], [135, 165, 1.3], [55, 145, 1.15], [225, 235, 1.35],
  [185, 115, 1.2], [285, 195, 1.4], [250, 85, 1.25], [335, 140, 1.3],
  [120, 455, 1.05], [40, 515, 1.0],
  // Üst & merkez yoğun tepe kümeleri
  [380, 95, 1.35], [435, 55, 1.25], [475, 155, 1.45], [535, 85, 1.35],
  [575, 35, 1.2], [610, 145, 1.4], [665, 85, 1.3], [735, 125, 1.35],
  [795, 55, 1.25], [700, 195, 1.3], [520, 225, 1.35], [410, 265, 1.25],
  // Sağ genişleyen dallar
  [845, 175, 1.4], [895, 105, 1.25], [965, 150, 1.35], [1025, 220, 1.4],
  [1095, 175, 1.25], [1155, 235, 1.3], [925, 285, 1.35], [815, 315, 1.25],
  [995, 335, 1.3], [1085, 305, 1.25], [1145, 385, 1.2], [895, 425, 1.15],
  [1045, 445, 1.25], [1135, 520, 1.1], [775, 415, 1.1],
  // Orta yoğun taç dolgunluk kümeleri
  [330, 320, 1.35], [385, 200, 1.3], [465, 310, 1.25], [565, 275, 1.35],
  [645, 285, 1.3], [755, 235, 1.35], [840, 240, 1.25], [600, 370, 1.2],
  [490, 115, 1.35], [640, 45, 1.3], [315, 420, 1.2], [690, 365, 1.25],
  [255, 385, 1.2], [935, 195, 1.3], [155, 380, 1.25], [85, 425, 1.2],
]);

// Yere dökülen kiraz çiçekleri ve yaprakçıklar
const YERE_DOKULENLER = Object.freeze([
  { x: 140, y: 782, olcek: 0.9, rot: -18, tip: 'cicek' },
  { x: 245, y: 804, olcek: 0.78, rot: 22, tip: 'yaprak' },
  { x: 330, y: 790, olcek: 0.85, rot: -12, tip: 'cicek' },
  { x: 410, y: 815, olcek: 0.74, rot: 34, tip: 'yaprak' },
  { x: 470, y: 796, olcek: 0.92, rot: 10, tip: 'cicek' },
  { x: 590, y: 808, olcek: 0.8, rot: -26, tip: 'yaprak' },
  { x: 675, y: 794, olcek: 0.88, rot: 16, tip: 'cicek' },
  { x: 760, y: 812, olcek: 0.76, rot: -15, tip: 'yaprak' },
  { x: 855, y: 788, olcek: 0.9, rot: 24, tip: 'cicek' },
  { x: 960, y: 805, olcek: 0.82, rot: -20, tip: 'yaprak' },
  { x: 1055, y: 792, olcek: 0.86, rot: 12, tip: 'cicek' },
]);

const SUZULEN_YAPRAKLAR = Object.freeze([
  { x: 12, y: 18, dx: 95, dy: 340, g: 0 },
  { x: 28, y: 10, dx: 120, dy: 390, g: 280 },
  { x: 44, y: 14, dx: 85, dy: 370, g: 560 },
  { x: 62, y: 12, dx: 110, dy: 410, g: 180 },
  { x: 78, y: 20, dx: 75, dy: 350, g: 440 },
  { x: 90, y: 26, dx: -70, dy: 360, g: 700 },
  { x: 20, y: 36, dx: 130, dy: 300, g: 820 },
  { x: 70, y: 34, dx: 90, dy: 310, g: 960 },
]);

function SakuraCicegi({ x, y, olcek, gecikme, temaStili }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${olcek})`}>
      <g className="sakura-cicek" style={{ animationDelay: `${gecikme}ms` }}>
        {[0, 72, 144, 216, 288].map((aci) => (
          <path
            key={aci}
            transform={`rotate(${aci})`}
            d="M0 0 C-7 -8, -9 -19, -2 -22 L0 -19 L2 -22 C9 -19, 7 -8, 0 0 Z"
            fill={temaStili.cicekAna}
            stroke={temaStili.cicekKenar}
            strokeWidth="0.9"
          />
        ))}
        <circle cx="0" cy="0" r="4" fill={temaStili.cicekMerkez} />
      </g>
    </g>
  );
}

/**
 * Faz 35 — Mezuniyet: Ekranı dolduran kalın gövdeli, gür çiçekli ve dökülen kiraz çiçeği ağacı.
 */
export function MezuniyetAgacToreni({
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
    baslangicAsamasi: ASAMA_GOVDE,
    adimPlan: MEZUNIYET_ADIMLARI,
    toplamSureMs: MEZUNIYET_TOPLAM_MS,
    onTamamla,
  });

  const cicekAcikMi =
    asama === ASAMA_CICEK ||
    asama === ASAMA_DOKULUS ||
    asama === ASAMA_GECIS;
  const dokuluyorMu = asama === ASAMA_DOKULUS || asama === ASAMA_GECIS;
  const cikisMi = asama === ASAMA_GECIS;

  const stilDegiskenleri = {
    '--gt-zemin': temaStili.zemin,
    '--gt-zemin-ikincil': temaStili.zeminIkincil,
    '--gt-yazi-renk': temaStili.yaziRenk,
    '--gt-atla-zemin': temaStili.atlaZemin,
    '--gt-atla-kenar': temaStili.atlaKenar,
    '--f35-govde': temaStili.govdeRenk,
    '--f35-cicek': temaStili.cicekAna,
    '--f35-cicek-kenar': temaStili.cicekKenar,
  };

  const mesaj = ceviriTorenMetni.mesaj || 'Benim gözümde emeklerin...';

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} mezuniyet-toren ${
        cikisMi ? 'gt-cikis' : ''
      }`.trim()}
      style={stilDegiskenleri}
      role="dialog"
      aria-modal="true"
      aria-label={
        ceviriTorenMetni.ariaEtiketi ||
        'Mezuniyet kiraz çiçeği başarı ağacı töreni'
      }
      data-testid="mezuniyet-toren"
    >
      <button
        type="button"
        className="giris-toren-atla-dugme"
        onClick={atla}
        data-testid="toren-atla-dugme"
      >
        {atlaMetni}
      </button>

      {/* Ekranı Dolduran Tam Sahne Kiraz Çiçeği Ağacı */}
      <div
        className={`sakura-tam-sahne ${cicekAcikMi ? 'sakura-cicek-acik' : ''} ${
          dokuluyorMu ? 'sakura-dokulme-acik' : ''
        }`.trim()}
        data-testid="mezuniyet-agac"
      >
        <svg
          viewBox="0 0 1200 840"
          preserveAspectRatio="xMidYMax slice"
          className="sakura-tam-svg"
          aria-hidden="true"
        >
          {/* Yumuşak Zemin Örtüsü */}
          <ellipse
            cx="600"
            cy="832"
            rx="620"
            ry="62"
            fill={temaStili.cicekAna}
            opacity="0.28"
          />

          {/* Kalın ve Güçlü Organik Kiraz Ağacı Gövdesi */}
          <g className="sakura-govde-grup">
            <path
              d="M415 840 C475 760, 495 660, 470 555 C445 450, 395 405, 325 360 C350 355, 385 375, 435 390 C490 406, 525 395, 565 395 C605 395, 628 425, 650 480 C675 545, 655 680, 745 840 Z"
              fill={temaStili.govdeRenk}
            />
            <path
              d="M500 790 C520 695, 520 595, 505 495 M585 785 C572 675, 588 575, 610 495"
              fill="none"
              stroke={temaStili.govdeVurgu}
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.65"
            />
          </g>

          {/* Ekrandan Neredeyse Taşacak Yayvan Dallar */}
          <g fill="none">
            {KIRAZ_DALLARI.map((dal) => (
              <path
                key={dal.d}
                d={dal.d}
                pathLength="1"
                className="sakura-dal-hat"
                style={{ animationDelay: `${dal.g}ms` }}
                stroke={temaStili.govdeRenk}
                strokeWidth={dal.k}
                strokeLinecap="round"
              />
            ))}
          </g>

          {/* Sık ve Katmanlı Kiraz Çiçeği Kümeleri */}
          <g>
            {SAKURA_KUMELERI.map(([x, y, olcek], idx) => (
              <SakuraCicegi
                key={`${x}-${y}-${idx}`}
                x={x}
                y={y}
                olcek={olcek}
                gecikme={(idx % 14) * 115}
                temaStili={temaStili}
              />
            ))}
          </g>

          {/* Yere Dökülen Çiçekler */}
          <g className="sakura-yer-cicekleri">
            {YERE_DOKULENLER.map((d, idx) =>
              d.tip === 'cicek' ? (
                <g
                  key={idx}
                  transform={`translate(${d.x}, ${d.y}) rotate(${d.rot}) scale(${d.olcek})`}
                >
                  {[0, 72, 144, 216, 288].map((aci) => (
                    <path
                      key={aci}
                      transform={`rotate(${aci})`}
                      d="M0 0 C-5 -6, -6 -13, 0 -15 C6 -13, 5 -6, 0 0 Z"
                      fill={temaStili.cicekAna}
                      stroke={temaStili.cicekKenar}
                      strokeWidth="0.7"
                    />
                  ))}
                  <circle cx="0" cy="0" r="2.8" fill={temaStili.cicekMerkez} />
                </g>
              ) : (
                <path
                  key={idx}
                  transform={`translate(${d.x}, ${d.y}) rotate(${d.rot}) scale(${d.olcek})`}
                  d="M0 -7 C5 -2, 5 5, 0 8 C-5 5, -5 -2, 0 -7 Z"
                  fill={temaStili.cicekKenar}
                  opacity="0.82"
                />
              )
            )}
          </g>
        </svg>
      </div>

      {/* Havada Süzülen Yaprakçıklar */}
      {dokuluyorMu ? (
        <div className="giris-toren-cevre-katman" aria-hidden="true">
          {SUZULEN_YAPRAKLAR.map((s, idx) => (
            <span
              key={idx}
              className="sakura-suzulen-petal"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                '--sdx': `${s.dx}px`,
                '--sdy': `${s.dy}px`,
                animationDelay: `${s.g}ms`,
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="sakura-mesaj-cerceve">
        <p
          className={`giris-toren-mesaj sakura-alt-mesaj ${
            cicekAcikMi ? 'gt-mesaj-gorunur' : ''
          }`.trim()}
          data-testid="mezuniyet-toren-mesaj"
        >
          {mesaj}
        </p>
      </div>
    </section>
  );
}
