import { useMemo } from 'react';
import {
  ANNELER_SURELERI_MS,
  ANNELER_TOPLAM_MS,
  girisTorenTemasiGetir,
} from '../../veri/girisTorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './AnnelereGunuCicekToreni.css';

const ASAMA_GONCA = 'kapali_gonca';
const ASAMA_DIS_YAPRAK = 'dis_yaprak';
const ASAMA_IC_TAC = 'ic_tac';
const ASAMA_GECIS = 'gecis';

const ANNELER_ADIMLARI = Object.freeze([
  { gecikmeMs: ANNELER_SURELERI_MS.goncaMs, asama: ASAMA_DIS_YAPRAK },
  {
    gecikmeMs: ANNELER_SURELERI_MS.goncaMs + ANNELER_SURELERI_MS.disYaprakMs,
    asama: ASAMA_IC_TAC,
  },
  {
    gecikmeMs:
      ANNELER_SURELERI_MS.goncaMs +
      ANNELER_SURELERI_MS.disYaprakMs +
      ANNELER_SURELERI_MS.tamAcilisMs,
    asama: ASAMA_GECIS,
  },
]);

const SUZULEN_TAC_YAPRAKLARI = Object.freeze([
  { id: 'ty1', x: 11, y: 20, dx: 42, dy: 110, aci: -24, gecikme: 0 },
  { id: 'ty2', x: 89, y: 24, dx: -44, dy: 116, aci: 26, gecikme: 240 },
  { id: 'ty3', x: 16, y: 76, dx: 34, dy: 68, aci: 14, gecikme: 420 },
  { id: 'ty4', x: 85, y: 74, dx: -36, dy: 72, aci: -18, gecikme: 180 },
]);

// Her taçyaprak ekseni açısı için (0..4) kapalı gonca açısı -> açık açısı
const DIS_YAPRAK_ACILARI = Object.freeze([
  { id: 0, kapali: -10, acik: -64, gecikme: '0ms' },
  { id: 1, kapali: -5, acik: -32, gecikme: '70ms' },
  { id: 2, kapali: 0, acik: 0, gecikme: '130ms' },
  { id: 3, kapali: 5, acik: 32, gecikme: '70ms' },
  { id: 4, kapali: 10, acik: 64, gecikme: '0ms' },
]);

const IC_YAPRAK_ACILARI = Object.freeze([
  { id: 0, kapali: -4, acik: -42, gecikme: '0ms' },
  { id: 1, kapali: 0, acik: -18, gecikme: '80ms' },
  { id: 2, kapali: 0, acik: 18, gecikme: '80ms' },
  { id: 3, kapali: 4, acik: 42, gecikme: '0ms' },
]);

function CicekKelebekSvg({ renk, icRenk, cizgiRenk }) {
  return (
    <svg viewBox="0 0 56 48" className="cicek-kelebek-svg" aria-hidden="true">
      <g className="cicek-kelebek-kanat-sol">
        <path
          d="M28 24 C22 10, 8 6, 7 17 C6 25, 16 27, 26 25 C17 28, 12 36, 17 40 C22 43, 27 34, 28 25 Z"
          fill={renk}
          fillOpacity="0.82"
          stroke={cizgiRenk}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M23 20 C19 15, 13 14, 12 18"
          fill="none"
          stroke={icRenk}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
      <g className="cicek-kelebek-kanat-sag">
        <path
          d="M28 24 C34 10, 48 6, 49 17 C50 25, 40 27, 30 25 C39 28, 44 36, 39 40 C34 43, 29 34, 28 25 Z"
          fill={renk}
          fillOpacity="0.82"
          stroke={cizgiRenk}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M33 20 C37 15, 43 14, 44 18"
          fill="none"
          stroke={icRenk}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M28 17 C29 22, 29 30, 28 37 C27 30, 27 22, 28 17 Z M28 17 C26 12, 22 9, 20 10 M28 17 C30 12, 34 9, 36 10"
        fill={cizgiRenk}
        stroke={cizgiRenk}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Faz 34 — Anneler Günü ("Açan Çiçek") Giriş Töreni
 */
export function AnnelereGunuCicekToreni({
  tasarimTemasi = 'romantik',
  ceviriTorenMetni = {},
  atlaMetni = 'Atla',
  onTamamla,
}) {
  const { asama, atla } = useGirisToreniKontrolu({
    baslangicAsamasi: ASAMA_GONCA,
    adimPlan: ANNELER_ADIMLARI,
    toplamSureMs: ANNELER_TOPLAM_MS,
    onTamamla,
  });

  const temaStili = useMemo(
    () => girisTorenTemasiGetir(tasarimTemasi),
    [tasarimTemasi]
  );

  const mesaj =
    ceviriTorenMetni.mesaj || 'Sevginle büyüyen her şey için teşekkürler.';
  const ariaEtiketi =
    ceviriTorenMetni.ariaEtiketi || 'Anneler Günü açan çiçek töreni';

  const disAcikMi =
    asama === ASAMA_DIS_YAPRAK ||
    asama === ASAMA_IC_TAC ||
    asama === ASAMA_GECIS;
  const icAcikMi = asama === ASAMA_IC_TAC || asama === ASAMA_GECIS;
  const minimalistMi = temaStili.anahtar === 'minimalist';
  const kontur = temaStili.anahtar === 'vintage' ? '#D4A44A' : temaStili.zarfCizgi;

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} anneler-toren ${
        asama === ASAMA_GECIS ? 'gt-cikis' : ''
      }`.trim()}
      data-testid="anneler-toren"
      data-toren-asama={asama}
      data-toren-tema={temaStili.anahtar}
      role="status"
      aria-live="polite"
      aria-label={ariaEtiketi}
      style={{
        '--gt-zemin': temaStili.zemin,
        '--gt-zemin-ikincil': temaStili.zeminIkincil,
        '--gt-yazi-renk': temaStili.yaziRenk,
        '--gt-atla-zemin': temaStili.atlaZemin,
        '--gt-atla-kenar': temaStili.atlaKenar,
      }}
    >
      <button
        type="button"
        className="giris-toren-atla-dugme"
        data-testid="toren-atla-dugme"
        onClick={atla}
      >
        {atlaMetni}
      </button>

      {/* Çiçek açtıkça çevrede süzülen taç yapraklar */}
      {icAcikMi && (
        <div className="giris-toren-cevre-katman" aria-hidden="true">
          {SUZULEN_TAC_YAPRAKLARI.map((p, idx) => {
            const renk = temaStili.parcaPalet[idx % temaStili.parcaPalet.length];
            return (
              <span
                key={p.id}
                className="cicek-suzul-parca"
                style={{
                  '--px': `${p.x}%`,
                  '--py': `${p.y}%`,
                  '--pdx': `${p.dx}px`,
                  '--pdy': `${p.dy}px`,
                  '--paci': `${p.aci}deg`,
                  '--pgecikme': `${p.gecikme}ms`,
                }}
              >
                <svg viewBox="0 0 32 32" className="cicek-suzul-svg">
                  <path
                    d="M16 4 C24 9, 25 21, 16 28 C8 22, 8 11, 16 4 Z"
                    fill={minimalistMi ? 'none' : renk}
                    fillOpacity="0.82"
                    stroke={renk}
                    strokeWidth="1.25"
                  />
                </svg>
              </span>
            );
          })}
        </div>
      )}

      <div className="giris-toren-merkez">
        <div
          className={`cicek-sahne ${disAcikMi ? 'cicek-dis-acik' : ''} ${
            icAcikMi ? 'cicek-tam-acik' : ''
          }`.trim()}
          data-testid="anneler-ana-cicek"
        >
          {/* Çiçek etrafında zarif çırpınan ikiz kelebek */}
          {icAcikMi && (
            <>
              <span className="cicek-kelebek cicek-kelebek-1" aria-hidden="true">
                <CicekKelebekSvg
                  renk={temaStili.kelebekRenk}
                  icRenk={temaStili.kelebekIc}
                  cizgiRenk={kontur}
                />
              </span>
              <span className="cicek-kelebek cicek-kelebek-2" aria-hidden="true">
                <CicekKelebekSvg
                  renk={temaStili.kelebekIc}
                  icRenk={temaStili.kelebekRenk}
                  cizgiRenk={kontur}
                />
              </span>
            </>
          )}

          <svg
            viewBox="0 0 320 300"
            className="cicek-merkez-svg"
            aria-hidden="true"
          >
            {/* Botanik sap ve iki kıvrımlı taban yaprağı */}
            <path
              d="M160 176 C158 214, 159 248, 160 282"
              fill="none"
              stroke={temaStili.cicekSap}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M159 244 C132 238, 108 218, 114 202 C132 204, 150 222, 159 244 Z"
              fill={minimalistMi ? 'none' : temaStili.cicekYaprak}
              fillOpacity="0.86"
              stroke={temaStili.cicekSap}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M160 224 C188 216, 210 198, 204 182 C186 184, 168 202, 160 224 Z"
              fill={minimalistMi ? 'none' : temaStili.cicekYaprak}
              fillOpacity="0.86"
              stroke={temaStili.cicekSap}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Dış Taç Yapraklar — Kapalı goncadan koordine açılım */}
            <g className="cicek-dis-grup">
              {DIS_YAPRAK_ACILARI.map((y) => (
                <g
                  key={y.id}
                  className="cicek-tac-sarmal"
                  style={{
                    '--aci-kapali': `${y.kapali}deg`,
                    '--aci-acik': `${y.acik}deg`,
                    '--tac-gecikme': y.gecikme,
                  }}
                >
                  <path
                    d="M160 166 C132 138, 128 90, 149 62 C155 56, 165 56, 171 62 C192 90, 188 138, 160 166 Z"
                    fill={minimalistMi ? temaStili.cicekDis : temaStili.cicekDis}
                    fillOpacity={minimalistMi ? 0.5 : 0.9}
                    stroke={kontur}
                    strokeWidth="1.45"
                    strokeLinejoin="round"
                  />
                  {/* Taç yaprak içi botanik damar çizgisi */}
                  <path
                    d="M160 156 C158 128, 159 98, 160 74"
                    fill="none"
                    stroke={kontur}
                    strokeWidth="0.9"
                    strokeOpacity="0.48"
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </g>

            {/* İç Taç Yapraklar — Dış yaprakları takip eden iç katman */}
            <g className="cicek-ic-grup">
              {IC_YAPRAK_ACILARI.map((y) => (
                <g
                  key={y.id}
                  className="cicek-ic-tac-sarmal"
                  style={{
                    '--aci-kapali': `${y.kapali}deg`,
                    '--aci-acik': `${y.acik}deg`,
                    '--tac-gecikme': y.gecikme,
                  }}
                >
                  <path
                    d="M160 166 C140 142, 138 106, 152 84 C157 78, 163 78, 168 84 C182 106, 180 142, 160 166 Z"
                    fill={temaStili.cicekIc}
                    fillOpacity={minimalistMi ? 0.55 : 0.92}
                    stroke={kontur}
                    strokeWidth="1.25"
                    strokeLinejoin="round"
                  />
                </g>
              ))}
            </g>

            {/* Botanik stamen filamentleri (tam açılışta görünür) */}
            <g className="cicek-stamen-grup">
              {[
                'M160 156 L146 122',
                'M160 156 L154 114',
                'M160 156 L166 114',
                'M160 156 L174 122',
              ].map((d, i) => (
                <path
                  key={i}
                  d={d}
                  stroke={temaStili.cicekMerkez}
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              ))}
              {[
                [146, 121],
                [154, 113],
                [166, 113],
                [174, 121],
              ].map(([cx, cy], i) => (
                <path
                  key={i}
                  d={`M${cx} ${cy - 3} Q${cx + 3} ${cy} ${cx} ${cy + 3} Q${cx - 3} ${cy} ${cx} ${cy - 3} Z`}
                  fill={temaStili.cicekMerkez}
                />
              ))}
            </g>

            {/* Gonca Çanak Yaprakları (Açılışta yana kıvrılır) */}
            <path
              className="cicek-canak-sol"
              d="M160 176 C138 168, 128 144, 136 126 C148 140, 156 158, 160 176 Z"
              fill={minimalistMi ? 'none' : temaStili.cicekYaprak}
              stroke={temaStili.cicekSap}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              className="cicek-canak-sag"
              d="M160 176 C182 168, 192 144, 184 126 C172 140, 164 158, 160 176 Z"
              fill={minimalistMi ? 'none' : temaStili.cicekYaprak}
              stroke={temaStili.cicekSap}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p
          className={`giris-toren-mesaj ${
            icAcikMi ? 'gt-mesaj-gorunur' : ''
          }`.trim()}
          data-testid="anneler-toren-mesaj"
        >
          {mesaj}
        </p>
      </div>
    </section>
  );
}
