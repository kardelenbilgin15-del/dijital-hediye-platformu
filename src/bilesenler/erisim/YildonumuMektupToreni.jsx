import { useMemo } from 'react';
import {
  YILDONUMU_SURELERI_MS,
  YILDONUMU_TOPLAM_MS,
  girisTorenTemasiGetir,
} from '../../veri/girisTorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './YildonumuMektupToreni.css';

const ASAMA_KAPALI = 'kapali_giris';
const ASAMA_MUHUR = 'muhur_kirilis';
const ASAMA_ACILIS = 'mektup_acilis';
const ASAMA_GECIS = 'gecis';

const YILDONUMU_ADIMLARI = Object.freeze([
  { gecikmeMs: YILDONUMU_SURELERI_MS.kapaliGirisMs, asama: ASAMA_MUHUR },
  {
    gecikmeMs:
      YILDONUMU_SURELERI_MS.kapaliGirisMs +
      YILDONUMU_SURELERI_MS.muhurKirilmaMs,
    asama: ASAMA_ACILIS,
  },
  {
    gecikmeMs:
      YILDONUMU_SURELERI_MS.kapaliGirisMs +
      YILDONUMU_SURELERI_MS.muhurKirilmaMs +
      YILDONUMU_SURELERI_MS.mektupAcilmaMs,
    asama: ASAMA_GECIS,
  },
]);

const GUL_YAPRAKLARI = Object.freeze([
  { id: 'y1', x: 8, y: 14, dx: 26, dy: 96, aci: -24, gecikme: 0 },
  { id: 'y2', x: 90, y: 18, dx: -30, dy: 104, aci: 26, gecikme: 220 },
  { id: 'y3', x: 14, y: 74, dx: 24, dy: 72, aci: 14, gecikme: 420 },
  { id: 'y4', x: 86, y: 72, dx: -22, dy: 78, aci: -18, gecikme: 180 },
  { id: 'y5', x: 24, y: 10, dx: 18, dy: 82, aci: 32, gecikme: 560 },
  { id: 'y6', x: 76, y: 11, dx: -16, dy: 88, aci: -30, gecikme: 360 },
]);

function MektupTemaSusleri({ temaStili }) {
  const { anahtar, zarfCizgi, muhurIc } = temaStili;

  if (anahtar === 'vintage') {
    return (
      <g className="mektup-tema-sus" fill="none">
        <path
          d="M16 32 Q16 16 32 16 M304 16 Q320 16 320 32 M16 204 Q16 220 32 220 M304 220 Q320 220 320 204"
          stroke={zarfCizgi}
          strokeWidth="1.35"
        />
        <path
          d="M28 24 C38 22, 42 28, 36 34 M308 24 C298 22, 294 28, 300 34"
          stroke={muhurIc}
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (anahtar === 'romantik') {
    return (
      <g className="mektup-tema-sus" fill="none">
        {/* Sağ alt köşeye iliştirilmiş zarif gül dalı */}
        <path
          d="M276 204 C284 188, 296 176, 308 164"
          stroke="#6E8870"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M294 178 C290 168, 298 162, 306 168 C302 175, 298 178, 294 178 Z"
          fill="#E5A2AE"
          stroke={zarfCizgi}
          strokeWidth="0.85"
        />
      </g>
    );
  }

  if (anahtar === 'eglenceli') {
    return (
      <g className="mektup-tema-sus" fill="none">
        <path
          d="M28 206 L52 206 M28 212 L44 212"
          stroke="#2D8CFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M296 196 Q300 204 308 206 Q300 208 296 216 Q292 208 284 206 Q292 204 296 196 Z"
          fill="#E8B838"
        />
      </g>
    );
  }

  // minimalist — Çift kör kabartma çerçeve izleri
  return (
    <g className="mektup-tema-sus" fill="none">
      <path
        d="M20 20 H316 V216 H20 Z"
        stroke={zarfCizgi}
        strokeWidth="0.7"
        strokeOpacity="0.28"
      />
    </g>
  );
}

/**
 * Faz 34 — Yıldönümü ("Mühürlü Aşk Mektubu") Giriş Töreni
 */
export function YildonumuMektupToreni({
  tasarimTemasi = 'romantik',
  ceviriTorenMetni = {},
  atlaMetni = 'Atla',
  onTamamla,
}) {
  const { asama, atla } = useGirisToreniKontrolu({
    baslangicAsamasi: ASAMA_KAPALI,
    adimPlan: YILDONUMU_ADIMLARI,
    toplamSureMs: YILDONUMU_TOPLAM_MS,
    onTamamla,
  });

  const temaStili = useMemo(
    () => girisTorenTemasiGetir(tasarimTemasi),
    [tasarimTemasi]
  );

  const mesaj =
    ceviriTorenMetni.mesaj ||
    'Birlikte yazdığımız hikâyenin yeni bir sayfası...';
  const ariaEtiketi =
    ceviriTorenMetni.ariaEtiketi || 'Yıldönümü mühürlü mektup töreni';

  const muhurKirildiMi =
    asama === ASAMA_MUHUR || asama === ASAMA_ACILIS || asama === ASAMA_GECIS;
  const mektupAcikMi = asama === ASAMA_ACILIS || asama === ASAMA_GECIS;

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} yildonumu-toren ${
        asama === ASAMA_GECIS ? 'gt-cikis' : ''
      }`.trim()}
      data-testid="yildonumu-toren"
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

      {/* Çevre gül yaprakları ve sıcak ışık tanecikleri */}
      {muhurKirildiMi && (
        <div className="giris-toren-cevre-katman" aria-hidden="true">
          {GUL_YAPRAKLARI.map((yaprak, i) => {
            const renk = temaStili.parcaPalet[i % temaStili.parcaPalet.length];
            return (
              <span
                key={yaprak.id}
                className="mektup-yaprak-parca"
                style={{
                  '--yx': `${yaprak.x}%`,
                  '--yy': `${yaprak.y}%`,
                  '--ydx': `${yaprak.dx}px`,
                  '--ydy': `${yaprak.dy}px`,
                  '--yaci': `${yaprak.aci}deg`,
                  '--ygecikme': `${yaprak.gecikme}ms`,
                }}
              >
                <svg viewBox="0 0 32 32" className="mektup-yaprak-svg">
                  <path
                    d="M16 4 C23 8, 26 18, 19 27 C13 24, 9 14, 16 4 Z"
                    fill={renk}
                    fillOpacity="0.82"
                  />
                </svg>
              </span>
            );
          })}
        </div>
      )}

      <div className="giris-toren-merkez">
        <div
          className={`mektup-sahne ${muhurKirildiMi ? 'muhur-kirildi' : ''} ${
            mektupAcikMi ? 'mektup-acik' : ''
          }`.trim()}
        >
          {/* Zarfın dış arka gövdesi */}
          <div
            className="mektup-arka-duvar"
            style={{
              backgroundColor: temaStili.zarfKagit,
              borderColor: temaStili.zarfCizgi,
            }}
          />

          {/* Mektup iç katmanı — açılışta yukarı çıkar ve açılır */}
          <div
            className="mektup-ic-kagit"
            data-testid="yildonumu-ic-mektup"
            style={{
              backgroundColor: temaStili.zarfIcKagit,
              borderColor: temaStili.zarfCizgi,
              color: temaStili.mektupMetinVurgu,
            }}
          >
            <div className="mektup-ic-kat-cizgisi" aria-hidden="true" />
            <svg viewBox="0 0 220 96" className="mektup-ic-hat-svg" aria-hidden="true">
              <path
                d="M28 24 H192 M46 42 H174 M64 60 H156"
                stroke={temaStili.zarfCizgi}
                strokeWidth="1.2"
                strokeOpacity="0.28"
                strokeLinecap="round"
              />
              <path
                d="M110 71 C106 66, 98 66, 98 72 C98 78, 110 86, 110 86 C110 86, 122 78, 122 72 C122 66, 114 66, 110 71 Z"
                fill={temaStili.muhurRenk}
                fillOpacity="0.72"
              />
            </svg>
          </div>

          {/* Ön cep katları ve tema kırtasiye dokusu */}
          <svg
            viewBox="0 0 336 236"
            className="mektup-on-yuzey-svg"
            aria-hidden="true"
          >
            <path
              d="M2 2 L168 128 L2 234 Z"
              fill={temaStili.zarfKagit}
              stroke={temaStili.zarfCizgi}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M334 2 L168 128 L334 234 Z"
              fill={temaStili.zarfKagit}
              stroke={temaStili.zarfCizgi}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M2 234 L168 108 L334 234 Z"
              fill={temaStili.zarfKapak}
              stroke={temaStili.zarfCizgi}
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <MektupTemaSusleri temaStili={temaStili} />
          </svg>

          {/* 3B Açılan Üst Zarf Kapağı */}
          <div className="mektup-ust-kapak-mentese" aria-hidden="true">
            <svg viewBox="0 0 336 138" className="mektup-ust-kapak-svg">
              <path
                d="M2 2 L334 2 L168 134 Z"
                fill={temaStili.zarfKapak}
                stroke={temaStili.zarfCizgi}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <path
                d="M26 10 L168 122 L310 10"
                fill="none"
                stroke={temaStili.zarfCizgi}
                strokeWidth="0.7"
                strokeOpacity="0.28"
              />
            </svg>
          </div>

          {/* Kırılan Balmumu Mühür (Sol & Sağ İkiye Bölünen Parça) */}
          <div
            className="mektup-muhur-kapsam"
            data-testid="yildonumu-muhur"
            aria-hidden="true"
          >
            <svg viewBox="0 0 68 68" className="mektup-muhur-svg">
              <g className="mektup-muhur-parca mektup-muhur-sol">
                <path
                  d="M34 6 C22 7, 14 11, 10 19 C6 28, 7 38, 12 48 C18 57, 25 61, 34 62 L32 45 L36 31 L31 18 Z"
                  fill={temaStili.muhurRenk}
                  stroke={temaStili.muhurIc}
                  strokeWidth="1.1"
                />
                <path
                  d="M33 21 C24 21, 19 28, 20 36 C21 43, 27 48, 33 48"
                  fill="none"
                  stroke={temaStili.muhurIc}
                  strokeWidth="1.1"
                  strokeOpacity="0.75"
                />
              </g>
              <g className="mektup-muhur-parca mektup-muhur-sag">
                <path
                  d="M34 6 L31 18 L36 31 L32 45 L34 62 C44 61, 52 56, 57 47 C62 38, 62 27, 56 18 C50 10, 42 7, 34 6 Z"
                  fill={temaStili.muhurRenk}
                  stroke={temaStili.muhurIc}
                  strokeWidth="1.1"
                />
                <path
                  d="M35 21 C43 21, 48 28, 47 36 C46 43, 41 48, 35 48"
                  fill="none"
                  stroke={temaStili.muhurIc}
                  strokeWidth="1.1"
                  strokeOpacity="0.75"
                />
              </g>
              {/* Kapalı durumda mühür parıltı çizgisi */}
              <path
                className="mektup-muhur-parilti"
                d="M21 17 L47 51"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeOpacity="0.28"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <p
          className={`giris-toren-mesaj ${
            mektupAcikMi ? 'gt-mesaj-gorunur' : ''
          }`.trim()}
          data-testid="yildonumu-toren-mesaj"
        >
          {mesaj}
        </p>
      </div>
    </section>
  );
}
