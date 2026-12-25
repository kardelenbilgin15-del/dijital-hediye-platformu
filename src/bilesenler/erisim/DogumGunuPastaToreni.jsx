import { useEffect, useMemo, useRef, useState } from 'react';
import {
  TOREN_ASAMALARI,
  TOREN_SURELERI_MS,
  torenTemasiGetir,
} from '../../veri/dogumGunuToreniVerisi';
import './DogumGunuPastaToreni.css';

const MUM_VERILERI = Object.freeze([
  { id: 1, x: 128, ustY: 70, boy: 42, gecikme: '0s', sonmeGecikme: '0ms' },
  { id: 2, x: 154, ustY: 64, boy: 48, gecikme: '0.18s', sonmeGecikme: '55ms' },
  { id: 3, x: 180, ustY: 59, boy: 53, gecikme: '0.32s', sonmeGecikme: '110ms' },
  { id: 4, x: 206, ustY: 64, boy: 48, gecikme: '0.12s', sonmeGecikme: '165ms' },
  { id: 5, x: 232, ustY: 70, boy: 42, gecikme: '0.26s', sonmeGecikme: '220ms' },
]);

const KONFETI_PARCALARI = Object.freeze([
  { id: 'k1', x: 12, y: 18, dx: -44, dy: -68, aci: -28, gecikme: 0, varyant: 0 },
  { id: 'k2', x: 22, y: 14, dx: -26, dy: -92, aci: 18, gecikme: 40, varyant: 1 },
  { id: 'k3', x: 34, y: 12, dx: -14, dy: -74, aci: -14, gecikme: 90, varyant: 2 },
  { id: 'k4', x: 66, y: 12, dx: 18, dy: -78, aci: 22, gecikme: 30, varyant: 1 },
  { id: 'k5', x: 78, y: 15, dx: 34, dy: -88, aci: -24, gecikme: 70, varyant: 0 },
  { id: 'k6', x: 88, y: 19, dx: 48, dy: -62, aci: 32, gecikme: 10, varyant: 2 },
  { id: 'k7', x: 8, y: 42, dx: -52, dy: 24, aci: -36, gecikme: 60, varyant: 2 },
  { id: 'k8', x: 16, y: 68, dx: -38, dy: 58, aci: 16, gecikme: 110, varyant: 0 },
  { id: 'k9', x: 84, y: 68, dx: 38, dy: 54, aci: -18, gecikme: 80, varyant: 1 },
  { id: 'k10', x: 92, y: 42, dx: 50, dy: 22, aci: 28, gecikme: 50, varyant: 0 },
  { id: 'k11', x: 24, y: 82, dx: -28, dy: 72, aci: -12, gecikme: 120, varyant: 1 },
  { id: 'k12', x: 76, y: 82, dx: 26, dy: 68, aci: 20, gecikme: 100, varyant: 2 },
]);

function KonfetiSilueti({ varyant, renk, temaAnahtar }) {
  if (temaAnahtar === 'minimalist') {
    return (
      <svg viewBox="0 0 28 28" className="toren-konfeti-svg" aria-hidden="true">
        {varyant === 0 && (
          <path
            d="M6 21 C8 13, 15 14, 18 6"
            fill="none"
            stroke={renk}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        )}
        {varyant === 1 && (
          <path
            d="M14 5 L20 14 L14 23 L8 14 Z"
            fill="none"
            stroke={renk}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        )}
        {varyant === 2 && (
          <path
            d="M7 10 C12 6, 19 8, 22 17"
            fill="none"
            stroke={renk}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 30 30" className="toren-konfeti-svg" aria-hidden="true">
      {varyant === 0 && (
        <path
          d="M7 23 C9 15, 16 15, 18 6 C22 8, 24 13, 20 18 C17 21, 11 21, 7 23 Z"
          fill={renk}
          fillOpacity="0.88"
        />
      )}
      {varyant === 1 && (
        <path
          d="M10 6 L22 10 L19 17 L21 24 L14 20 L8 23 L11 15 Z"
          fill={renk}
          fillOpacity="0.9"
        />
      )}
      {varyant === 2 && (
        <path
          d="M15 5 C21 8, 23 16, 17 24 C11 20, 9 12, 15 5 Z"
          fill={renk}
          fillOpacity="0.84"
        />
      )}
    </svg>
  );
}

function TorenKonfetiPatlamasi({ temaStili, tur }) {
  return (
    <div
      className={`toren-konfeti-katman toren-konfeti-${tur}`}
      aria-hidden="true"
    >
      {KONFETI_PARCALARI.map((parca, idx) => {
        const renk =
          temaStili.konfetiPalet[idx % temaStili.konfetiPalet.length];
        return (
          <span
            key={`${tur}-${parca.id}`}
            className="toren-konfeti-parca"
            style={{
              '--kx': `${parca.x}%`,
              '--ky': `${parca.y}%`,
              '--kdx': `${parca.dx}px`,
              '--kdy': `${parca.dy}px`,
              '--kaci': `${parca.aci}deg`,
              '--kgecikme': `${parca.gecikme}ms`,
            }}
          >
            <KonfetiSilueti
              varyant={parca.varyant}
              renk={renk}
              temaAnahtar={temaStili.anahtar}
            />
          </span>
        );
      })}
    </div>
  );
}

function TorenTemaPastaDetaylari({ temaStili }) {
  const { anahtar, pastaCizgi, mumDetay, konfetiPalet } = temaStili;

  if (anahtar === 'minimalist') {
    return (
      <g className="toren-pasta-sus-minimalist" fill="none">
        {/* İnce dikey pastane kabartma çizgileri ve mimari kenarlık */}
        {[114, 134, 154, 180, 206, 226, 246].map((x) => (
          <line
            key={x}
            x1={x}
            y1="196"
            x2={x}
            y2="254"
            stroke={pastaCizgi}
            strokeWidth="0.95"
            strokeOpacity="0.28"
          />
        ))}
        <path
          d="M114 134 Q180 144 246 134"
          stroke={pastaCizgi}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        <circle cx="180" cy="147" r="2.2" fill={pastaCizgi} fillOpacity="0.65" />
      </g>
    );
  }

  if (anahtar === 'vintage') {
    return (
      <g className="toren-pasta-sus-vintage">
        {/* Rokoko taraklı altın varak çelenk ve inci şeritleri */}
        <path
          d="M108 136 Q132 152 156 136 Q180 152 204 136 Q228 152 252 136"
          fill="none"
          stroke={mumDetay}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M84 196 Q116 218 148 196 Q180 218 212 196 Q244 218 276 196"
          fill="none"
          stroke={mumDetay}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {[132, 180, 228].map((cx) => (
          <circle key={`u-${cx}`} cx={cx} cy="150" r="2.4" fill="#FAF0DC" />
        ))}
        {[116, 180, 244].map((cx) => (
          <circle key={`a-${cx}`} cx={cx} cy="214" r="2.8" fill="#FAF0DC" />
        ))}
        {/* Üst katman merkez Barok madalyon */}
        <path
          d="M180 155 C184 162, 188 164, 193 166 C188 168, 184 170, 180 177 C176 170, 172 168, 167 166 C172 164, 176 162, 180 155 Z"
          fill={mumDetay}
          fillOpacity="0.9"
          stroke={pastaCizgi}
          strokeWidth="0.9"
        />
      </g>
    );
  }

  if (anahtar === 'romantik') {
    return (
      <g className="toren-pasta-sus-romantik">
        {/* Bordo kadife kurdele fiyongu ve organik gül tomurcukları */}
        <path
          d="M82 238 Q180 248 278 238 L278 247 Q180 257 82 247 Z"
          fill={mumDetay}
          fillOpacity="0.9"
        />
        {/* Fiyonk kurdele ucu */}
        <path
          d="M180 245 C168 234, 152 238, 158 248 C164 254, 175 249, 180 245 Z M180 245 C192 234, 208 238, 202 248 C196 254, 185 249, 180 245 Z"
          fill="#78263B"
        />
        {/* Katmanlı botanik gül ve yapraklar */}
        {[
          { cx: 122, cy: 181, r: 9 },
          { cx: 142, cy: 184, r: 7 },
          { cx: 236, cy: 182, r: 8 },
        ].map((gul, i) => (
          <g key={i}>
            <path
              d={`M${gul.cx - gul.r - 4} ${gul.cy + 4} C${gul.cx - gul.r - 9} ${gul.cy - 3}, ${gul.cx - 4} ${gul.cy - 6}, ${gul.cx} ${gul.cy}`}
              fill="#7A9278"
              fillOpacity="0.82"
            />
            <circle
              cx={gul.cx}
              cy={gul.cy}
              r={gul.r}
              fill="#DF95A2"
              stroke="#78263B"
              strokeWidth="0.9"
            />
            <path
              d={`M${gul.cx - 4} ${gul.cy} C${gul.cx - 2} ${gul.cy - 4}, ${gul.cx + 4} ${gul.cy - 3}, ${gul.cx + 3} ${gul.cy + 2}`}
              fill="none"
              stroke="#78263B"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
    );
  }

  // eglenceli — Canlı grafik krema dalgaları ve renkli konfeti çikolata parçacıkları
  return (
    <g className="toren-pasta-sus-eglenceli">
      <path
        d="M108 134 Q126 154 144 134 Q162 154 180 134 Q198 154 216 134 Q234 154 252 134"
        fill="none"
        stroke={konfetiPalet[1]}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {[
        { x: 118, y: 212, c: konfetiPalet[2], r: 22 },
        { x: 152, y: 226, c: konfetiPalet[3], r: -18 },
        { x: 186, y: 208, c: konfetiPalet[1], r: 12 },
        { x: 220, y: 224, c: konfetiPalet[4], r: -26 },
        { x: 248, y: 209, c: konfetiPalet[2], r: 30 },
        { x: 138, y: 158, c: konfetiPalet[0], r: -14 },
        { x: 218, y: 160, c: konfetiPalet[2], r: 20 },
      ].map((serpme, idx) => (
        <path
          key={idx}
          d={`M${serpme.x - 5} ${serpme.y} L${serpme.x + 5} ${serpme.y}`}
          stroke={serpme.c}
          strokeWidth="3.6"
          strokeLinecap="round"
          transform={`rotate(${serpme.r} ${serpme.x} ${serpme.y})`}
        />
      ))}
    </g>
  );
}

/**
 * Faz 33: Doğum Günü Hediyesi Şifre Doğrulaması Sonrası Tam Ekran Dilek & Mum Üfleme Töreni.
 * Yalnızca `ozelGun === 'dogumGunu'` hediyelerinde yetkili erişim açıldıktan hemen sonra
 * çalışır; gerçek siteyi tören tamamlanmadan DOM'da görünür kılmaz.
 */
export function DogumGunuPastaToreni({
  tasarimTemasi = 'minimalist',
  ceviriTorenMetni = {},
  onTamamla,
}) {
  const [asama, setAsama] = useState(TOREN_ASAMALARI.PASTA_GIRIS);
  const [kalanSaniye, setKalanSaniye] = useState(
    TOREN_SURELERI_MS.geriSayimSaniye
  );
  const onTamamlaRef = useRef(onTamamla);
  onTamamlaRef.current = onTamamla;

  const temaStili = useMemo(
    () => torenTemasiGetir(tasarimTemasi),
    [tasarimTemasi]
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const oncekiOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = oncekiOverflow;
    };
  }, []);

  useEffect(() => {
    let iptal = false;
    const zamanlayicilar = [];

    const ekleZamanlayici = (fn, ms) => {
      const id = window.setTimeout(() => {
        if (!iptal) fn();
      }, ms);
      zamanlayicilar.push(id);
    };

    setAsama(TOREN_ASAMALARI.PASTA_GIRIS);
    setKalanSaniye(TOREN_SURELERI_MS.geriSayimSaniye);

    const baslangicGeriSayimMs = TOREN_SURELERI_MS.dilekMs;
    ekleZamanlayici(() => {
      setAsama(TOREN_ASAMALARI.GERI_SAYIM);
      setKalanSaniye(TOREN_SURELERI_MS.geriSayimSaniye);
    }, baslangicGeriSayimMs);

    for (let s = TOREN_SURELERI_MS.geriSayimSaniye - 1; s >= 1; s -= 1) {
      const gecikme =
        baslangicGeriSayimMs +
        (TOREN_SURELERI_MS.geriSayimSaniye - s) * TOREN_SURELERI_MS.saniyeAdimMs;
      ekleZamanlayici(() => {
        setKalanSaniye(s);
      }, gecikme);
    }

    const uflemeBaslangicMs =
      baslangicGeriSayimMs +
      TOREN_SURELERI_MS.geriSayimSaniye * TOREN_SURELERI_MS.saniyeAdimMs;
    ekleZamanlayici(() => {
      setAsama(TOREN_ASAMALARI.MUM_SONME);
    }, uflemeBaslangicMs);

    const kapanisBaslangicMs = uflemeBaslangicMs + TOREN_SURELERI_MS.uflemeMs;
    ekleZamanlayici(() => {
      setAsama(TOREN_ASAMALARI.SAYFA_ACILIS);
    }, kapanisBaslangicMs);

    const tamamlanmaMs = kapanisBaslangicMs + TOREN_SURELERI_MS.kapanisGecisMs;
    ekleZamanlayici(() => {
      onTamamlaRef.current?.();
    }, tamamlanmaMs);

    return () => {
      iptal = true;
      zamanlayicilar.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const dilekMetni = ceviriTorenMetni.dilekMesaji || 'Bir dilek tut...';
  const geriSayimSablonu =
    ceviriTorenMetni.geriSayimSablonu || '{saniye} saniye sonra üfle...';
  const kutlamaMetni =
    ceviriTorenMetni.kutlamaMesaji || 'Dileğin gerçek olsun...';
  const ariaEtiketi =
    ceviriTorenMetni.ariaEtiketi || 'Doğum günü dilek töreni';

  let aktifYazi = dilekMetni;
  if (asama === TOREN_ASAMALARI.GERI_SAYIM) {
    aktifYazi = geriSayimSablonu.replace('{saniye}', String(kalanSaniye));
  } else if (
    asama === TOREN_ASAMALARI.MUM_SONME ||
    asama === TOREN_ASAMALARI.SAYFA_ACILIS
  ) {
    aktifYazi = kutlamaMetni;
  }

  const mumlarSonduMu =
    asama === TOREN_ASAMALARI.MUM_SONME ||
    asama === TOREN_ASAMALARI.SAYFA_ACILIS;

  return (
    <section
      className={`dogum-gunu-toren toren-tema-${temaStili.anahtar} ${
        asama === TOREN_ASAMALARI.SAYFA_ACILIS ? 'toren-cikis' : ''
      }`.trim()}
      data-testid="dogum-gunu-toren"
      data-toren-asama={asama}
      data-toren-tema={temaStili.anahtar}
      data-kalan-saniye={asama === TOREN_ASAMALARI.GERI_SAYIM ? kalanSaniye : ''}
      role="status"
      aria-live="polite"
      aria-label={ariaEtiketi}
      style={{
        '--toren-zemin': temaStili.zemin,
        '--toren-zemin-vurgu': temaStili.zeminVurgu,
        '--toren-baslik-renk': temaStili.baslikRenk,
        '--toren-ikincil-renk': temaStili.ikincilYaziRenk,
      }}
    >
      {/* Aşama A ilk kutlama konfetisi ve Aşama C kapanış konfetisi */}
      {asama === TOREN_ASAMALARI.PASTA_GIRIS && (
        <TorenKonfetiPatlamasi temaStili={temaStili} tur="acilis" />
      )}
      {mumlarSonduMu && (
        <TorenKonfetiPatlamasi temaStili={temaStili} tur="final" />
      )}

      <div className="toren-sahne">
        <div className="toren-pasta-kapsam">
          <svg
            viewBox="0 0 360 320"
            className="toren-pasta-svg"
            aria-hidden="true"
          >
            {/* Ayaklı pasta standı ve zarif taban gölgesi */}
            <ellipse
              cx="180"
              cy="296"
              rx="106"
              ry="10"
              fill={temaStili.pastaCizgi}
              fillOpacity="0.14"
            />
            <path
              d="M150 288 C154 274, 166 268, 168 258 L192 258 C194 268, 206 274, 210 288 Z"
              fill={temaStili.standRenk}
            />
            <path
              d="M66 254 Q180 264 294 254 L286 263 Q180 272 74 263 Z"
              fill={temaStili.standRenk}
              stroke={temaStili.pastaCizgi}
              strokeWidth="1.2"
            />

            {/* Alt Pasta Katmanı */}
            <path
              d="M80 184 Q180 176 280 184 L282 252 Q180 260 78 252 Z"
              fill={temaStili.pastaTaban}
              stroke={temaStili.pastaCizgi}
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            {/* Alt katman krema bandı ve dalgalı üst kaplama */}
            <path
              d="M79 184 Q180 175 281 184 L281 196 Q256 206 232 195 Q206 207 180 195 Q154 207 128 195 Q104 206 79 196 Z"
              fill={temaStili.pastaAra}
              stroke={temaStili.pastaCizgi}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />

            {/* Üst Pasta Katmanı */}
            <path
              d="M108 116 Q180 108 252 116 L254 182 Q180 189 106 182 Z"
              fill={temaStili.pastaKrema}
              stroke={temaStili.pastaCizgi}
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            {/* Üst yüzey krema elipsi ve yumuşak damlama kenarı */}
            <path
              d="M108 116 Q180 104 252 116 Q230 129 204 123 Q180 133 156 123 Q130 129 108 116 Z"
              fill={temaStili.pastaAra}
              stroke={temaStili.pastaCizgi}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />

            {/* Tema bazlı pastacılık detayları */}
            <TorenTemaPastaDetaylari temaStili={temaStili} />

            {/* 5 Mum + Bireysel Alev + Sönme Anı Dumanı */}
            {MUM_VERILERI.map((mum) => {
              const fitilY = mum.ustY - 7;
              return (
                <g
                  key={mum.id}
                  className="toren-mum-grup"
                  data-mum-durumu={mumlarSonduMu ? 'sonuk' : 'yanik'}
                  style={{
                    '--mum-gecikme': mum.gecikme,
                    '--sonme-gecikme': mum.sonmeGecikme,
                  }}
                >
                  {/* Mum gövdesi */}
                  <path
                    d={`M${mum.x - 4.2} ${mum.ustY} L${mum.x + 4.2} ${mum.ustY} L${
                      mum.x + 4.5
                    } ${mum.ustY + mum.boy} Q${mum.x} ${
                      mum.ustY + mum.boy + 2
                    } ${mum.x - 4.5} ${mum.ustY + mum.boy} Z`}
                    fill={temaStili.mumRenk}
                    stroke={temaStili.pastaCizgi}
                    strokeWidth="1.15"
                    strokeLinejoin="round"
                  />
                  {/* Mum üzerinde çapraz süs şeridi */}
                  <path
                    d={`M${mum.x - 3.8} ${mum.ustY + 11} L${mum.x + 3.8} ${
                      mum.ustY + 16
                    } M${mum.x - 3.8} ${mum.ustY + 24} L${mum.x + 3.8} ${
                      mum.ustY + 29
                    }`}
                    stroke={temaStili.mumDetay}
                    strokeWidth="1.65"
                    strokeLinecap="round"
                  />
                  {/* Fitil */}
                  <path
                    d={`M${mum.x} ${mum.ustY} Q${mum.x + 0.6} ${
                      mum.ustY - 4
                    } ${mum.x} ${fitilY}`}
                    fill="none"
                    stroke={temaStili.pastaCizgi}
                    strokeWidth="1.35"
                    strokeLinecap="round"
                  />

                  {/* Alev (yakılı iken canlı, üfleme anında koordine söner) */}
                  <g
                    className={`toren-alev-grup ${
                      mumlarSonduMu ? 'toren-alev-sondu' : 'toren-alev-yanik'
                    }`}
                    style={{ transformOrigin: `${mum.x}px ${fitilY}px` }}
                  >
                    <path
                      d={`M${mum.x} ${fitilY - 19} C${mum.x + 6.5} ${
                        fitilY - 10
                      }, ${mum.x + 5.8} ${fitilY - 1}, ${mum.x} ${
                        fitilY - 1
                      } C${mum.x - 5.8} ${fitilY - 1}, ${mum.x - 6.5} ${
                        fitilY - 10
                      }, ${mum.x} ${fitilY - 19} Z`}
                      fill={temaStili.alevDis}
                    />
                    <path
                      d={`M${mum.x} ${fitilY - 12} C${mum.x + 3} ${
                        fitilY - 7
                      }, ${mum.x + 2.6} ${fitilY - 2}, ${mum.x} ${
                        fitilY - 2
                      } C${mum.x - 2.6} ${fitilY - 2}, ${mum.x - 3} ${
                        fitilY - 7
                      }, ${mum.x} ${fitilY - 12} Z`}
                      fill={temaStili.alevIc}
                    />
                  </g>

                  {/* Üfleme sonrası fitilden yükselen ince duman kıvrımı */}
                  {mumlarSonduMu && (
                    <path
                      className="toren-duman-iz"
                      d={`M${mum.x} ${fitilY - 2} C${mum.x - 4} ${
                        fitilY - 12
                      }, ${mum.x + 5} ${fitilY - 22}, ${mum.x - 2} ${
                        fitilY - 34
                      } C${mum.x - 6} ${fitilY - 40}, ${mum.x + 3} ${
                        fitilY - 46
                      }, ${mum.x} ${fitilY - 52}`}
                      fill="none"
                      stroke={temaStili.dumanRenk}
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <p
          key={`${asama}-${kalanSaniye}`}
          className="toren-mesaj"
          data-testid="dogum-gunu-toren-mesaj"
        >
          {aktifYazi}
        </p>
      </div>
    </section>
  );
}
