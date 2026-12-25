import { useMemo } from 'react';
import {
  SEVGILILER_SURELERI_MS,
  SEVGILILER_TOPLAM_MS,
  girisTorenTemasiGetir,
} from '../../veri/girisTorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './SevgililerGunuKalpToreni.css';

const ASAMA_GIRIS = 'giris';
const ASAMA_ATIS = 'kalp_atisi';
const ASAMA_GENISLEME = 'kalp_genisleme';
const ASAMA_GECIS = 'gecis';

const SEVGILILER_ADIMLARI = Object.freeze([
  { gecikmeMs: SEVGILILER_SURELERI_MS.girisMs, asama: ASAMA_ATIS },
  {
    gecikmeMs: SEVGILILER_SURELERI_MS.girisMs + SEVGILILER_SURELERI_MS.atisiMs,
    asama: ASAMA_GENISLEME,
  },
  {
    gecikmeMs:
      SEVGILILER_SURELERI_MS.girisMs +
      SEVGILILER_SURELERI_MS.atisiMs +
      SEVGILILER_SURELERI_MS.genislemeMs,
    asama: ASAMA_GECIS,
  },
]);

const KUCUK_KALPLER = Object.freeze([
  { id: 'kh1', x: 9, y: 78, sure: 3.1, gecikme: 0, olcek: 0.9 },
  { id: 'kh2', x: 17, y: 84, sure: 3.6, gecikme: 280, olcek: 1.1 },
  { id: 'kh3', x: 24, y: 72, sure: 2.9, gecikme: 640, olcek: 0.78 },
  { id: 'kh4', x: 12, y: 60, sure: 3.4, gecikme: 960, olcek: 0.85 },
  { id: 'kh5', x: 76, y: 74, sure: 3.0, gecikme: 180, olcek: 0.82 },
  { id: 'kh6', x: 83, y: 82, sure: 3.7, gecikme: 420, olcek: 1.08 },
  { id: 'kh7', x: 91, y: 76, sure: 3.2, gecikme: 760, olcek: 0.88 },
  { id: 'kh8', x: 86, y: 60, sure: 3.5, gecikme: 1120, olcek: 0.76 },
]);

const ANA_KALP_YOLU =
  'M120 198 C72 158, 30 118, 36 74 C40 44, 74 32, 102 52 C110 58, 116 65, 120 73 C124 65, 130 58, 138 52 C166 32, 200 44, 204 74 C210 118, 168 158, 120 198 Z';

function AnaKalpIllustrasyonu({ temaStili }) {
  const { anahtar, kalpAna, kalpIc, kalpDolguOpaklik } = temaStili;

  if (anahtar === 'minimalist') {
    return (
      <svg viewBox="0 0 240 220" className="kalp-merkez-svg" aria-hidden="true">
        <path
          d={ANA_KALP_YOLU}
          fill={kalpIc}
          fillOpacity={kalpDolguOpaklik}
          stroke={kalpAna}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M120 182 C82 148, 48 114, 52 79 C55 56, 80 48, 102 64 C110 70, 116 76, 120 84"
          fill="none"
          stroke={kalpAna}
          strokeWidth="1.15"
          strokeOpacity="0.55"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (anahtar === 'vintage') {
    return (
      <svg viewBox="0 0 240 220" className="kalp-merkez-svg" aria-hidden="true">
        <path
          d={ANA_KALP_YOLU}
          fill={kalpAna}
          fillOpacity={kalpDolguOpaklik}
          stroke={kalpIc}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M120 180 C82 146, 48 114, 52 78 C55 55, 81 48, 103 64 C110 69, 116 75, 120 82 C124 75, 130 69, 137 64 C159 48, 185 55, 188 78 C192 114, 158 146, 120 180 Z"
          fill="none"
          stroke={kalpIc}
          strokeWidth="1.15"
          strokeOpacity="0.72"
        />
        {/* Barok üst kıvrım volütleri */}
        <path
          d="M120 73 C106 46, 76 48, 72 64 M120 73 C134 46, 164 48, 168 64"
          fill="none"
          stroke={kalpIc}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (anahtar === 'romantik') {
    return (
      <svg viewBox="0 0 240 220" className="kalp-merkez-svg" aria-hidden="true">
        <path
          d={ANA_KALP_YOLU}
          fill={kalpIc}
          fillOpacity="0.48"
          transform="translate(7 -5) rotate(3 120 116)"
        />
        <path
          d={ANA_KALP_YOLU}
          fill={kalpAna}
          fillOpacity={kalpDolguOpaklik}
          stroke="#6A1B2E"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M62 72 C68 58, 84 55, 96 63"
          fill="none"
          stroke="#FFF3F5"
          strokeWidth="2.4"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // eglenceli — Heykelsi ofset kağıt kesim kalp
  return (
    <svg viewBox="0 0 240 220" className="kalp-merkez-svg" aria-hidden="true">
      <path
        d={ANA_KALP_YOLU}
        fill={kalpIc}
        fillOpacity="0.58"
        transform="translate(9 7)"
      />
      <path
        d={ANA_KALP_YOLU}
        fill={kalpAna}
        fillOpacity={kalpDolguOpaklik}
        stroke="#26101B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Faz 34 — Sevgililer Günü ("Kalp Atışı") Giriş Töreni
 */
export function SevgililerGunuKalpToreni({
  tasarimTemasi = 'romantik',
  ceviriTorenMetni = {},
  atlaMetni = 'Atla',
  onTamamla,
}) {
  const { asama, atla } = useGirisToreniKontrolu({
    baslangicAsamasi: ASAMA_GIRIS,
    adimPlan: SEVGILILER_ADIMLARI,
    toplamSureMs: SEVGILILER_TOPLAM_MS,
    onTamamla,
  });

  const temaStili = useMemo(
    () => girisTorenTemasiGetir(tasarimTemasi),
    [tasarimTemasi]
  );

  const mesaj =
    ceviriTorenMetni.mesaj || 'Sana söylemek istediğim küçük bir şey var...';
  const ariaEtiketi =
    ceviriTorenMetni.ariaEtiketi || 'Sevgililer Günü kalp töreni';

  const atiyorMu = asama === ASAMA_ATIS;
  const genisliyorMu = asama === ASAMA_GENISLEME || asama === ASAMA_GECIS;

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} sevgililer-toren ${
        asama === ASAMA_GECIS ? 'gt-cikis' : ''
      }`.trim()}
      data-testid="sevgililer-toren"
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
        '--gt-kalp-halka': temaStili.kalpHalka,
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

      {/* Dış yanlarda yükselen küçük kalpler */}
      {atiyorMu && (
        <div className="giris-toren-cevre-katman" aria-hidden="true">
          {KUCUK_KALPLER.map((k, idx) => {
            const renk = temaStili.parcaPalet[idx % temaStili.parcaPalet.length];
            return (
              <span
                key={k.id}
                className="kalp-yuksel-parca"
                style={{
                  '--kx': `${k.x}%`,
                  '--ky': `${k.y}%`,
                  '--ksure': `${k.sure}s`,
                  '--kgecikme': `${k.gecikme}ms`,
                  '--kolcek': k.olcek,
                }}
              >
                <svg viewBox="0 0 36 34" className="kalp-yuksel-svg">
                  <path
                    d="M18 30 C11 24, 5 18, 6 11 C6.8 6.5, 12.2 5.5, 16.2 8.5 C17 9.2, 17.6 10, 18 11 C18.4 10, 19 9.2, 19.8 8.5 C23.8 5.5, 29.2 6.5, 30 11 C31 18, 25 24, 18 30 Z"
                    fill={temaStili.anahtar === 'minimalist' ? 'none' : renk}
                    fillOpacity="0.82"
                    stroke={renk}
                    strokeWidth="1.4"
                  />
                </svg>
              </span>
            );
          })}
        </div>
      )}

      <div className="giris-toren-merkez">
        <div
          className={`kalp-sahne ${atiyorMu ? 'kalp-atiyor' : ''} ${
            genisliyorMu ? 'kalp-genisliyor' : ''
          }`.trim()}
          data-testid="sevgililer-ana-kalp"
        >
          {/* Her atışta genişleyen ince ışık halkaları */}
          {atiyorMu && (
            <>
              <span className="kalp-isik-halka kalp-halka-1" aria-hidden="true" />
              <span className="kalp-isik-halka kalp-halka-2" aria-hidden="true" />
            </>
          )}
          <AnaKalpIllustrasyonu temaStili={temaStili} />
        </div>

        <p
          className={`giris-toren-mesaj ${
            atiyorMu ? 'gt-mesaj-gorunur' : ''
          }`.trim()}
          data-testid="sevgililer-toren-mesaj"
        >
          {mesaj}
        </p>
      </div>
    </section>
  );
}
