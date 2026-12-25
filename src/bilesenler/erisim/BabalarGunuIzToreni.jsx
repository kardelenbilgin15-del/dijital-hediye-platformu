import { useMemo } from 'react';
import {
  BABALAR_SURELERI_MS,
  BABALAR_TOPLAM_MS,
  faz35TorenTemasiGetir,
} from '../../veri/faz35TorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './BabalarGunuIzToreni.css';

const ASAMA_YILDIZLAR = 'yildizlar';
const ASAMA_METIN = 'harf_yildiz';
const ASAMA_ISILTI = 'isilti';
const ASAMA_GECIS = 'gecis';

const BABALAR_ADIMLARI = Object.freeze([
  { gecikmeMs: BABALAR_SURELERI_MS.yildizlarMs, asama: ASAMA_METIN },
  {
    gecikmeMs:
      BABALAR_SURELERI_MS.yildizlarMs + BABALAR_SURELERI_MS.harfYildizMs,
    asama: ASAMA_ISILTI,
  },
  {
    gecikmeMs:
      BABALAR_SURELERI_MS.yildizlarMs +
      BABALAR_SURELERI_MS.harfYildizMs +
      BABALAR_SURELERI_MS.isiltiMs,
    asama: ASAMA_GECIS,
  },
]);

// Ekrana asimetrik ve doğal dağılan yıldız noktaları (simetrik olmayan yerleşim)
const ASIMETRIK_YILDIZLAR = Object.freeze([
  { id: 'ay1', x: 7, y: 16, r: 2.4, g: 40 },
  { id: 'ay2', x: 14, y: 31, r: 1.7, g: 260 },
  { id: 'ay3', x: 19, y: 74, r: 2.8, g: 140 },
  { id: 'ay4', x: 27, y: 21, r: 1.9, g: 480 },
  { id: 'ay5', x: 33, y: 82, r: 2.1, g: 310 },
  { id: 'ay6', x: 42, y: 13, r: 2.6, g: 90 },
  { id: 'ay7', x: 51, y: 27, r: 1.8, g: 590 },
  { id: 'ay8', x: 64, y: 18, r: 2.9, g: 200 },
  { id: 'ay9', x: 73, y: 79, r: 2.3, g: 410 },
  { id: 'ay10', x: 81, y: 29, r: 1.9, g: 530 },
  { id: 'ay11', x: 89, y: 14, r: 2.5, g: 120 },
  { id: 'ay12', x: 92, y: 66, r: 2.7, g: 350 },
  { id: 'ay13', x: 8, y: 56, r: 1.6, g: 640 },
  { id: 'ay14', x: 58, y: 84, r: 2.2, g: 450 },
  { id: 'ay15', x: 77, y: 42, r: 1.8, g: 280 },
  { id: 'ay16', x: 23, y: 46, r: 2.0, g: 510 },
  { id: 'ay17', x: 86, y: 85, r: 2.4, g: 190 },
  { id: 'ay18', x: 47, y: 72, r: 1.7, g: 620 },
]);

/**
 * Faz 35 — Babalar Günü: Asimetrik yıldızlı karanlık zeminde
 * ekranın ortasında beliren ve "her şey" vurgusu parlayan giriş töreni.
 */
export function BabalarGunuIzToreni({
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
    adimPlan: BABALAR_ADIMLARI,
    toplamSureMs: BABALAR_TOPLAM_MS,
    onTamamla,
  });

  const metinGorunurMu =
    asama === ASAMA_METIN ||
    asama === ASAMA_ISILTI ||
    asama === ASAMA_GECIS;
  const pariltiMi = asama === ASAMA_ISILTI || asama === ASAMA_GECIS;
  const cikisMi = asama === ASAMA_GECIS;

  const stilDegiskenleri = {
    '--gt-zemin': temaStili.geceZemin,
    '--gt-zemin-ikincil': temaStili.geceZeminIkincil,
    '--gt-yazi-renk': temaStili.geceYazi,
    '--gt-atla-zemin': 'rgba(255, 255, 255, 0.08)',
    '--gt-atla-kenar': 'rgba(246, 226, 173, 0.34)',
    '--f35-altin': temaStili.altinAna,
    '--f35-altin-parlak': temaStili.altinParlak,
  };

  const baslangic = ceviriTorenMetni.baslangic || 'Bize kattığın';
  const vurgu = ceviriTorenMetni.vurgu || 'her şey';
  const son = ceviriTorenMetni.son || 'için...';

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} babalar-toren ${
        cikisMi ? 'gt-cikis' : ''
      }`.trim()}
      style={stilDegiskenleri}
      role="dialog"
      aria-modal="true"
      aria-label={ceviriTorenMetni.ariaEtiketi || 'Babalar Günü yıldız töreni'}
      data-testid="babalar-toren"
    >
      <button
        type="button"
        className="giris-toren-atla-dugme"
        onClick={atla}
        data-testid="toren-atla-dugme"
      >
        {atlaMetni}
      </button>

      {/* Asimetrik Gece Gökyüzü Yıldızları */}
      <div className="giris-toren-cevre-katman" aria-hidden="true">
        {ASIMETRIK_YILDIZLAR.map((y) => (
          <span
            key={y.id}
            className="babalar-asimetrik-yildiz"
            style={{
              left: `${y.x}%`,
              top: `${y.y}%`,
              width: `${y.r * 2}px`,
              height: `${y.r * 2}px`,
              animationDelay: `${y.g}ms`,
              backgroundColor: temaStili.altinParlak,
            }}
          />
        ))}
      </div>

      {/* Ekranın Ortasında Konumlanan Mesaj ve Işıldayan "her şey" Vurgusu */}
      <div className="giris-toren-merkez babalar-merkez-duzen">
        <p
          className={`babalar-ana-cumle ${
            metinGorunurMu ? 'babalar-cumle-gorunur' : ''
          } ${pariltiMi ? 'babalar-her-sey-parlak' : ''}`.trim()}
          data-testid="babalar-toren-mesaj"
        >
          <span className="babalar-duz-kelime">{baslangic} </span>
          <span className="babalar-vurgu-kelime" data-testid="babalar-amblem">
            {vurgu}
          </span>
          <span className="babalar-duz-kelime"> {son}</span>
        </p>
      </div>
    </section>
  );
}
