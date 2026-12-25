import { useEffect, useMemo, useRef } from 'react';
import {
  YENI_IS_SURELERI_MS,
  YENI_IS_TOPLAM_MS,
  faz35TorenTemasiGetir,
} from '../../veri/faz35TorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './YeniIsBasariYildizToreni.css';

const ASAMA_BASLANGIC = 'kivilcim_baslangic';
const ASAMA_HIZLI_AKIS = 'hizli_akis';
const ASAMA_APAYDINLIK = 'apaydinlik';
const ASAMA_GECIS = 'gecis';

const YENI_IS_ADIMLARI = Object.freeze([
  { gecikmeMs: YENI_IS_SURELERI_MS.kivilcimBaslangicMs, asama: ASAMA_HIZLI_AKIS },
  {
    gecikmeMs:
      YENI_IS_SURELERI_MS.kivilcimBaslangicMs + YENI_IS_SURELERI_MS.hizliAkisMs,
    asama: ASAMA_APAYDINLIK,
  },
  {
    gecikmeMs:
      YENI_IS_SURELERI_MS.kivilcimBaslangicMs +
      YENI_IS_SURELERI_MS.hizliAkisMs +
      YENI_IS_SURELERI_MS.apaydinlikMs,
    asama: ASAMA_GECIS,
  },
]);

/**
 * Faz 35 — Yeni İş / Başarı: Merkezden izleyiciye doğru hızlanarak ve çoğalarak
 * akan kaynak kıvılcımı akışı ve apaydınlık ekran finali.
 */
export function YeniIsBasariYildizToreni({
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
    baslangicAsamasi: ASAMA_BASLANGIC,
    adimPlan: YENI_IS_ADIMLARI,
    toplamSureMs: YENI_IS_TOPLAM_MS,
    onTamamla,
  });

  const canvasRef = useRef(null);
  const asamaRef = useRef(asama);
  asamaRef.current = asama;

  const hizliAkisMi =
    asama === ASAMA_HIZLI_AKIS ||
    asama === ASAMA_APAYDINLIK ||
    asama === ASAMA_GECIS;
  const apaydinlikMi = asama === ASAMA_APAYDINLIK || asama === ASAMA_GECIS;
  const cikisMi = asama === ASAMA_GECIS;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const azaltilmisHareket =
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (azaltilmisHareket) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const olcek = Math.min(window.devicePixelRatio || 1, 2);
    const boyutla = () => {
      canvas.width = Math.floor(window.innerWidth * olcek);
      canvas.height = Math.floor(window.innerHeight * olcek);
    };
    boyutla();
    window.addEventListener('resize', boyutla);

    const kivilcimlar = [];
    const renkler = temaStili.kivilcimRenkleri || ['#FFF6D6', '#F5D06B', '#D8A33A'];
    let rafId = 0;
    let sonZaman = performance.now();

    const kivilcimUret = (adet, hizCarpani) => {
      for (let i = 0; i < adet; i += 1) {
        const aci = Math.random() * Math.PI * 2;
        const tabanHiz = (1.6 + Math.random() * 4.4) * hizCarpani;
        kivilcimlar.push({
          aci,
          mesafe: 2 + Math.random() * 14,
          hiz: tabanHiz,
          ivme: 1.045 + Math.random() * 0.055,
          kalinlik: 1.1 + Math.random() * 2.2,
          uzunluk: 12 + Math.random() * 34,
          renk: renkler[i % renkler.length],
          parlaklik: 0.72 + Math.random() * 0.28,
        });
      }
    };

    // İlk kıvılcım demeti
    kivilcimUret(45, 1.0);

    const ciz = (simdi) => {
      const dt = Math.min((simdi - sonZaman) / 16.67, 2.5);
      sonZaman = simdi;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const maksYaricap = Math.hypot(cx, cy) * 1.12;

      ctx.clearRect(0, 0, w, h);

      const aktifAsama = asamaRef.current;
      const hedefSayi =
        aktifAsama === ASAMA_BASLANGIC
          ? 70
          : aktifAsama === ASAMA_HIZLI_AKIS
            ? 230
            : 290;
      const hizCarpani =
        aktifAsama === ASAMA_BASLANGIC
          ? 1.0
          : aktifAsama === ASAMA_HIZLI_AKIS
            ? 2.25
            : 3.1;

      if (kivilcimlar.length < hedefSayi) {
        kivilcimUret(Math.min(12, hedefSayi - kivilcimlar.length), hizCarpani);
      }

      // Merkez kaynak ışığı çekirdeği
      const cekirdekBoy =
        (aktifAsama === ASAMA_BASLANGIC ? 34 : 68) * olcek;
      const cekirdekGrad = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        cekirdekBoy
      );
      cekirdekGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      cekirdekGrad.addColorStop(0.42, `${renkler[1]}AA`);
      cekirdekGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = cekirdekGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, cekirdekBoy, 0, Math.PI * 2);
      ctx.fill();

      // İzleyiciye doğru çoğalarak ve uzayarak akan kaynak kıvılcım çizgileri
      ctx.lineCap = 'round';
      for (let i = kivilcimlar.length - 1; i >= 0; i -= 1) {
        const k = kivilcimlar[i];
        k.mesafe += k.hiz * dt * olcek;
        k.hiz *= Math.pow(k.ivme, dt);

        if (k.mesafe > maksYaricap) {
          if (kivilcimlar.length <= hedefSayi) {
            k.mesafe = 1 + Math.random() * 10;
            k.hiz = (1.8 + Math.random() * 4.2) * hizCarpani;
            k.aci = Math.random() * Math.PI * 2;
          } else {
            kivilcimlar.splice(i, 1);
            continue;
          }
        }

        const izMesafesi = Math.max(
          0,
          k.mesafe - (k.uzunluk + k.hiz * 2.4) * olcek
        );
        const x1 = cx + Math.cos(k.aci) * izMesafesi;
        const y1 = cy + Math.sin(k.aci) * izMesafesi;
        const x2 = cx + Math.cos(k.aci) * k.mesafe;
        const y2 = cy + Math.sin(k.aci) * k.mesafe;

        // Perspektif derinliği: kıvılcım ekrana yaklaştıkça kalınlık ve parlaklık artar
        const yakinlik = Math.min(1.6, 0.45 + k.mesafe / (maksYaricap * 0.55));

        ctx.strokeStyle = k.renk;
        ctx.globalAlpha = Math.min(1, k.parlaklik * (0.45 + yakinlik * 0.45));
        ctx.lineWidth = k.kalinlik * olcek * yakinlik;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Kıvılcımın uç sıcak beyaz noktası
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = Math.min(1, k.parlaklik);
        ctx.beginPath();
        ctx.arc(x2, y2, k.kalinlik * 0.65 * olcek * yakinlik, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(ciz);
    };

    rafId = window.requestAnimationFrame(ciz);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', boyutla);
    };
  }, [temaStili]);

  const stilDegiskenleri = {
    '--gt-zemin': temaStili.geceZemin,
    '--gt-zemin-ikincil': temaStili.geceZeminIkincil,
    '--gt-yazi-renk': temaStili.geceYazi,
    '--gt-atla-zemin': 'rgba(255, 255, 255, 0.08)',
    '--gt-atla-kenar': 'rgba(255, 244, 184, 0.34)',
    '--f35-altin': temaStili.altinAna,
    '--f35-altin-parlak': temaStili.altinParlak,
  };

  const mesaj = ceviriTorenMetni.mesaj || 'Işığın daha da parlasın.';

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} yeni-is-toren ${
        hizliAkisMi ? 'yeni-is-akis-aktif' : ''
      } ${apaydinlikMi ? 'yeni-is-apaydinlik' : ''} ${
        cikisMi ? 'gt-cikis' : ''
      }`.trim()}
      style={stilDegiskenleri}
      role="dialog"
      aria-modal="true"
      aria-label={
        ceviriTorenMetni.ariaEtiketi ||
        'Yeni iş ve başarı kıvılcım akışı töreni'
      }
      data-testid="yeni-is-toren"
    >
      <button
        type="button"
        className="giris-toren-atla-dugme"
        onClick={atla}
        data-testid="toren-atla-dugme"
      >
        {atlaMetni}
      </button>

      {/* Kaynak Kıvılcımı Akış Kanvası */}
      <canvas
        ref={canvasRef}
        className="kivilcim-kanvas"
        data-testid="yeni-is-yildiz"
        aria-hidden="true"
      />

      {/* Final Apaydınlık Işık Patlaması Ekranı */}
      <div
        className={`basari-apaydinlik-ekran ${
          apaydinlikMi ? 'ekran-aydinlan' : ''
        }`.trim()}
        aria-hidden="true"
      />

      {/* Ekranın Ortasında Konumlanan Mesaj */}
      <div className="giris-toren-merkez yeni-is-merkez">
        <p
          className={`giris-toren-mesaj yeni-is-orta-mesaj gt-mesaj-gorunur ${
            apaydinlikMi ? 'yeni-is-aydinlik-yazi' : ''
          }`.trim()}
          data-testid="yeni-is-toren-mesaj"
        >
          {mesaj}
        </p>
      </div>
    </section>
  );
}
