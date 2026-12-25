import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ortamAnimasyonunuCoz } from '../../veri/ozelGunAnimasyonlari';
import './OrtamAnimasyonMotoru.css';

const MEDYA_KORUMA_SECICI =
  'video, img.sablon-foto-gorsel, .sablon-medya-kapsam, .min-ed-kanva-medya-cerceve, .vin-barok-parsomen-gorsel, .vin-barok-kapanis-manzara';
const METIN_KORUMA_SECICI =
  'h1, h2, h3, .romantik-imza-blok, .min-ed-kanva-bolum-baslik, .enerjik-ed-pill, .min-ed-kanva-kaydir';

// Boşluk öncelikli güvenli aday koordinatları (gerçek dış kenarlar ve üst/alt boşluk şeritleri)
const GUVENLI_BOSLUK_ADAYLARI = [
  [88, 6],
  [12, 6],
  [76, 5],
  [24, 5],
  [50, 5],
  [96, 14],
  [4, 14],
  [96, 30],
  [4, 30],
  [96, 50],
  [4, 50],
  [96, 70],
  [4, 70],
  [95, 92],
  [5, 92],
  [78, 95],
  [22, 95],
  [50, 95],
  [84, 11],
  [16, 11],
];

function hareketTasmaPayiniHesapla(oge) {
  const seritMi = oge.boyutSinifi === 'serit';
  const genislikYari = seritMi
    ? 80
    : oge.boyutSinifi === 'halka'
    ? 34
    : oge.boyutSinifi === 'odak'
    ? 32
    : 24;
  const sabitMi =
    !oge.surekliMi ||
    oge.animasyonSinifi === 'hareket-kalp-nabiz' ||
    oge.animasyonSinifi === 'hareket-isik-parlama' ||
    oge.animasyonSinifi === 'hareket-yumusak-isik' ||
    oge.animasyonSinifi === 'hareket-mini-patlama' ||
    oge.animasyonSinifi === 'hareket-isik-halka';

  return {
    yatayYari: genislikYari + (sabitMi ? 14 : 44),
    dikeyYari:
      (oge.boyutSinifi === 'iz'
        ? 40
        : oge.boyutSinifi === 'halka'
        ? 34
        : 28) + (sabitMi ? 20 : 108),
  };
}

function yerlesimEsitMi(onceki, sonraki) {
  if (!onceki || !sonraki) return false;
  const oncekiAnahtarlar = Object.keys(onceki);
  const sonrakiAnahtarlar = Object.keys(sonraki);
  if (oncekiAnahtarlar.length !== sonrakiAnahtarlar.length) return false;
  for (const k of sonrakiAnahtarlar) {
    const a = onceki[k];
    const b = sonraki[k];
    if (
      !a ||
      a.xYuzde !== b.xYuzde ||
      a.yYuzde !== b.yYuzde ||
      Boolean(a.gizli) !== Boolean(b.gizli)
    ) {
      return false;
    }
  }
  return true;
}

function kutuCakisiyorMu(a, b, tampon = 0) {
  return (
    a.left < b.right + tampon &&
    a.right > b.left - tampon &&
    a.top < b.bottom + tampon &&
    a.bottom > b.top - tampon
  );
}

function konumuDegerlendir(
  xYuzde,
  yYuzde,
  katmanKutu,
  pay,
  medyaKutulari,
  metinKutulari,
  yerlesenNoktalar
) {
  const merkezX = (xYuzde / 100) * katmanKutu.width;
  const merkezY = (yYuzde / 100) * katmanKutu.height;
  const adayKutu = {
    left: merkezX - pay.yatayYari,
    right: merkezX + pay.yatayYari,
    top: merkezY - pay.dikeyYari,
    bottom: merkezY + pay.dikeyYari,
  };

  if (medyaKutulari.some((m) => kutuCakisiyorMu(adayKutu, m, 10))) {
    return false;
  }
  if (metinKutulari.some((t) => kutuCakisiyorMu(adayKutu, t, 6))) {
    return false;
  }
  for (const nokta of yerlesenNoktalar) {
    const dx = merkezX - nokta.x;
    const dy = merkezY - nokta.y;
    if (Math.hypot(dx, dy) < 64) {
      return false;
    }
  }
  return { x: merkezX, y: merkezY };
}

/**
 * Gerçek DOM medya (img/video) ve başlık kutularını ölçerek tam kanat (full-bleed) medya
 * üzerine düşebilecek dekoratif öğeleri otomatik olarak güvenli boşluğa taşır veya yalnızca
 * etkilenen öğeyi gizler; çevre boşluktaki animasyonları korur.
 */
function useMedyaCakismaKorumasi(katmanRef, elementler, gorundu) {
  const [yerlesimHaritasi, setYerlesimHaritasi] = useState(null);

  useEffect(() => {
    const katman = katmanRef.current;
    if (
      !katman ||
      typeof window === 'undefined' ||
      !Array.isArray(elementler) ||
      elementler.length === 0
    ) {
      return undefined;
    }

    let zamanlayiciId = null;

    const konumGuncelle = () => {
      const katmanKutu = katman.getBoundingClientRect();
      if (katmanKutu.width < 40 || katmanKutu.height < 40) {
        return;
      }

      const sayfaKok =
        katman.closest('article, .kws-sayfa') ||
        katman.parentElement ||
        document.body;

      const siniraCevir = (el) => {
        const r = el.getBoundingClientRect();
        if (r.width <= 12 || r.height <= 12) return null;
        return {
          left: r.left - katmanKutu.left,
          right: r.right - katmanKutu.left,
          top: r.top - katmanKutu.top,
          bottom: r.bottom - katmanKutu.top,
        };
      };

      const katmanSiniri = {
        left: -96,
        right: katmanKutu.width + 96,
        top: -96,
        bottom: katmanKutu.height + 96,
      };

      const medyaKutulari = Array.from(
        sayfaKok.querySelectorAll(MEDYA_KORUMA_SECICI)
      )
        .map(siniraCevir)
        .filter((k) => k && kutuCakisiyorMu(k, katmanSiniri, 0));

      const ustAlan = katman.parentElement || katman;
      const metinKutulari = Array.from(
        ustAlan.querySelectorAll(METIN_KORUMA_SECICI)
      )
        .map(siniraCevir)
        .filter(Boolean);

      if (medyaKutulari.length === 0 && metinKutulari.length === 0) {
        setYerlesimHaritasi({});
        return;
      }

      const yeniHarita = {};
      const yerlesenNoktalar = [];

      for (const oge of elementler) {
        const pay = hareketTasmaPayiniHesapla(oge);
        const orijinalUygun = konumuDegerlendir(
          oge.xYuzde,
          oge.yYuzde,
          katmanKutu,
          pay,
          medyaKutulari,
          metinKutulari,
          yerlesenNoktalar
        );

        if (orijinalUygun) {
          yeniHarita[oge.id] = {
            xYuzde: oge.xYuzde,
            yYuzde: oge.yYuzde,
            gizli: false,
          };
          yerlesenNoktalar.push(orijinalUygun);
          continue;
        }

        let tasindi = false;
        for (const [adayX, adayY] of GUVENLI_BOSLUK_ADAYLARI) {
          const adayUygun = konumuDegerlendir(
            adayX,
            adayY,
            katmanKutu,
            pay,
            medyaKutulari,
            metinKutulari,
            yerlesenNoktalar
          );
          if (adayUygun) {
            yeniHarita[oge.id] = { xYuzde: adayX, yYuzde: adayY, gizli: false };
            yerlesenNoktalar.push(adayUygun);
            tasindi = true;
            break;
          }
        }

        if (!tasindi) {
          yeniHarita[oge.id] = {
            xYuzde: oge.xYuzde,
            yYuzde: oge.yYuzde,
            gizli: true,
          };
        }
      }

      setYerlesimHaritasi((onceki) =>
        yerlesimEsitMi(onceki, yeniHarita) ? onceki : yeniHarita
      );
    };

    const zamanliHesapla = () => {
      if (zamanlayiciId !== null) window.clearTimeout(zamanlayiciId);
      zamanlayiciId = window.setTimeout(konumGuncelle, 50);
    };

    konumGuncelle();
    const ilkYerlesimId = window.setTimeout(konumGuncelle, 260);
    const ikincilYerlesimId = window.setTimeout(konumGuncelle, 750);

    let gozlemci = null;
    const gozlenenMedyalar = new WeakSet();
    const ustAlan = katman.parentElement || katman;
    const medyalariGozle = () => {
      if (!gozlemci) return;
      const yeniMedyalar = ustAlan.querySelectorAll(MEDYA_KORUMA_SECICI);
      yeniMedyalar.forEach((m) => {
        if (!gozlenenMedyalar.has(m)) {
          gozlenenMedyalar.add(m);
          gozlemci.observe(m);
        }
      });
    };

    if (typeof ResizeObserver === 'function') {
      gozlemci = new ResizeObserver(zamanliHesapla);
      gozlemci.observe(katman);
      if (katman.parentElement) gozlemci.observe(katman.parentElement);
      medyalariGozle();
    }

    // Asenkron yüklenen fotoğraf/video düğümleri sabit yükseklikli bölümlerde
    // parent boyutunu değiştirmeyebileceğinden yalnızca medya eklemelerini izle
    let mutasyonGozlemci = null;
    if (typeof MutationObserver === 'function') {
      const sayfaKok = katman.closest('article, .kws-sayfa') || ustAlan;
      mutasyonGozlemci = new MutationObserver((kayitlar) => {
        let ilgiliDegisim = false;
        for (const k of kayitlar) {
          for (const node of [...k.addedNodes, ...k.removedNodes]) {
            if (node.nodeType !== 1) continue;
            if (node.classList?.contains('ortam-anim-oge')) continue;
            if (
              node.matches?.(MEDYA_KORUMA_SECICI) ||
              node.matches?.(METIN_KORUMA_SECICI) ||
              node.querySelector?.(MEDYA_KORUMA_SECICI)
            ) {
              ilgiliDegisim = true;
              break;
            }
          }
          if (ilgiliDegisim) break;
        }
        if (ilgiliDegisim) {
          medyalariGozle();
          konumGuncelle();
        }
      });
      mutasyonGozlemci.observe(sayfaKok, { childList: true, subtree: true });
    }

    ustAlan.addEventListener('load', konumGuncelle, true);
    ustAlan.addEventListener('loadeddata', konumGuncelle, true);
    ustAlan.addEventListener('loadedmetadata', konumGuncelle, true);
    window.addEventListener('resize', zamanliHesapla);

    return () => {
      if (zamanlayiciId !== null) window.clearTimeout(zamanlayiciId);
      window.clearTimeout(ilkYerlesimId);
      window.clearTimeout(ikincilYerlesimId);
      ustAlan.removeEventListener('load', konumGuncelle, true);
      ustAlan.removeEventListener('loadeddata', konumGuncelle, true);
      ustAlan.removeEventListener('loadedmetadata', konumGuncelle, true);
      window.removeEventListener('resize', zamanliHesapla);
      gozlemci?.disconnect();
      mutasyonGozlemci?.disconnect();
    };
  }, [katmanRef, elementler, gorundu]);

  return yerlesimHaritasi;
}

function azaltilmisHareketDurumunuOku() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function sayfaGorunurlugunuOku() {
  if (typeof document === 'undefined') return true;
  return document.visibilityState !== 'hidden';
}

function useGorunumVeHareketDurumu(kapsayiciRef, aktifMi) {
  const [gorundu, setGorundu] = useState(false);
  const [azaltilmisHareket, setAzaltilmisHareket] = useState(
    azaltilmisHareketDurumunuOku
  );
  const [sayfaGorunur, setSayfaGorunur] = useState(sayfaGorunurlugunuOku);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const medyaSorgu = window.matchMedia('(prefers-reduced-motion: reduce)');
    const guncelle = () => setAzaltilmisHareket(Boolean(medyaSorgu.matches));
    guncelle();

    if (typeof medyaSorgu.addEventListener === 'function') {
      medyaSorgu.addEventListener('change', guncelle);
      return () => medyaSorgu.removeEventListener('change', guncelle);
    }
    medyaSorgu.addListener?.(guncelle);
    return () => medyaSorgu.removeListener?.(guncelle);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const guncelle = () => setSayfaGorunur(sayfaGorunurlugunuOku());
    document.addEventListener('visibilitychange', guncelle);
    return () => document.removeEventListener('visibilitychange', guncelle);
  }, []);

  useEffect(() => {
    if (!aktifMi) return undefined;
    const hedef = kapsayiciRef.current;
    if (!hedef) return undefined;

    if (typeof IntersectionObserver !== 'function') {
      setGorundu(true);
      return undefined;
    }

    const gozlemci = new IntersectionObserver(
      (girdiler) => {
        for (const girdi of girdiler) {
          if (girdi.isIntersecting) {
            setGorundu(true);
            gozlemci.unobserve(girdi.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -2% 0px' }
    );

    gozlemci.observe(hedef);
    return () => gozlemci.disconnect();
  }, [kapsayiciRef, aktifMi]);

  return { gorundu, azaltilmisHareket, sayfaGorunur };
}

function boyutSinifiniCoz(boyutSinifi = 'orta') {
  if (boyutSinifi === 'odak') return 'ortam-anim-svg-odak';
  if (boyutSinifi === 'serit') return 'ortam-anim-svg-serit';
  if (boyutSinifi === 'iz') return 'ortam-anim-svg-iz';
  if (boyutSinifi === 'halka') return 'ortam-anim-svg-halka';
  return 'ortam-anim-svg-orta';
}

/**
 * Sanat yönetmenliği uygulanmış, her tema ve özel güne göre özelleşmiş
 * özgün bezier SVG illüstrasyon bileşeni.
 * İlkel dikdörtgen/elips/üçgen/beşgen clipart içermez.
 */
function TemaDuyarliSekil({ oge, yapi, onEkId }) {
  const { bicimAilesi, cizgiKalinligi, dolguOpakligi } = yapi;
  const { hareketTuru, renk, ikincilRenk, indeks, boyutSinifi, varyant = 0 } = oge;
  const izId = `ortam-iz-${onEkId}-${indeks}`;
  const svgBoyutSinifi = boyutSinifiniCoz(boyutSinifi);
  const v = varyant % 3;

  // 1) Doğum Günü & Mezuniyet — Kıvrık kurdele, kırlangıç kuyruklu kağıt kesim ve zarif serpantinler
  if (hareketTuru === 'confetiYagmur' || hareketTuru === 'kutlamaKonfetiHafif') {
    if (bicimAilesi === 'ince_cizgi') {
      return (
        <svg viewBox="0 0 44 44" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          {v === 0 && (
            <>
              <path
                d="M11 35 C12 23, 22 25, 23 14 C24 9, 30 7, 34 11"
                fill="none"
                stroke={renk}
                strokeWidth={cizgiKalinligi}
                strokeLinecap="round"
              />
              <path
                d="M14 35 C16 25, 24 26, 26 17"
                fill="none"
                stroke={ikincilRenk}
                strokeWidth={cizgiKalinligi * 0.72}
                strokeOpacity="0.6"
                strokeLinecap="round"
              />
            </>
          )}
          {v === 1 && (
            <path
              d="M22 6 L31 19 L22 38 L18 28 L13 19 Z"
              fill="none"
              stroke={renk}
              strokeWidth={cizgiKalinligi}
              strokeLinejoin="round"
            />
          )}
          {v === 2 && (
            <path
              d="M10 15 C18 8, 29 12, 34 25 C25 22, 16 26, 12 36"
              fill="none"
              stroke={renk}
              strokeWidth={cizgiKalinligi}
              strokeLinecap="round"
            />
          )}
        </svg>
      );
    }

    if (bicimAilesi === 'barok_altin') {
      return (
        <svg viewBox="0 0 44 44" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          {v === 0 && (
            <>
              <path
                d="M10 34 C14 21, 23 23, 26 11 C31 14, 34 20, 29 25 C24 29, 17 28, 13 37 Z"
                fill={renk}
                fillOpacity={dolguOpakligi * 0.85}
                stroke={ikincilRenk}
                strokeWidth="0.95"
              />
              <path
                d="M16 30 C19 23, 25 22, 27 16"
                fill="none"
                stroke={ikincilRenk}
                strokeWidth="0.85"
                strokeLinecap="round"
              />
            </>
          )}
          {v === 1 && (
            <>
              <path
                d="M22 5 C25 14, 30 19, 36 22 C30 25, 25 30, 22 39 C19 30, 14 25, 8 22 C14 19, 19 14, 22 5 Z"
                fill={renk}
                fillOpacity={dolguOpakligi * 0.82}
                stroke={ikincilRenk}
                strokeWidth="1"
              />
              <path
                d="M22 12 C24 18, 26 20, 30 22 C26 24, 24 26, 22 32 C20 26, 18 24, 14 22 C18 20, 20 18, 22 12 Z"
                fill="none"
                stroke={ikincilRenk}
                strokeWidth="0.85"
              />
            </>
          )}
          {v === 2 && (
            <path
              d="M13 10 L29 14 L24 24 L31 35 L19 30 L12 37 L16 23 Z"
              fill={renk}
              fillOpacity={dolguOpakligi * 0.86}
              stroke={ikincilRenk}
              strokeWidth="0.95"
              strokeLinejoin="round"
            />
          )}
        </svg>
      );
    }

    if (bicimAilesi === 'suluboya_organik') {
      return (
        <svg viewBox="0 0 44 44" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          {v === 0 && (
            <>
              <path
                d="M11 35 C15 24, 22 21, 25 9 C31 12, 34 19, 28 26 C22 32, 16 32, 11 35 Z"
                fill={renk}
                fillOpacity={dolguOpakligi * 0.72}
              />
              <path
                d="M14 33 C18 24, 24 20, 27 12"
                fill="none"
                stroke={ikincilRenk}
                strokeWidth="1"
                strokeOpacity="0.65"
                strokeLinecap="round"
              />
            </>
          )}
          {v === 1 && (
            <path
              d="M22 6 C30 11, 33 21, 27 32 C24 36, 20 38, 17 32 C12 24, 15 12, 22 6 Z"
              fill={renk}
              fillOpacity={dolguOpakligi * 0.68}
              stroke={ikincilRenk}
              strokeWidth="0.9"
              strokeOpacity="0.45"
            />
          )}
          {v === 2 && (
            <>
              <path
                d="M9 20 C16 10, 30 11, 35 21 C29 27, 20 26, 13 33 C10 29, 8 25, 9 20 Z"
                fill={renk}
                fillOpacity={dolguOpakligi * 0.66}
              />
              <path
                d="M12 18 C19 13, 27 14, 31 20"
                fill="none"
                stroke={renk}
                strokeWidth="1.05"
                strokeOpacity="0.62"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      );
    }

    // editoryal_pop — Heykelsi kağıt kesim kırlent, kıvrık şerit ve yelpaze kesit
    return (
      <svg viewBox="0 0 46 46" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        {v === 0 && (
          <>
            <path
              d="M11 37 C13 24, 24 24, 27 10 C33 13, 36 20, 31 27 C26 32, 18 32, 11 37 Z"
              fill={renk}
              fillOpacity={dolguOpakligi}
            />
            <path
              d="M18 31 C22 25, 27 22, 29 14"
              fill="none"
              stroke={ikincilRenk}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </>
        )}
        {v === 1 && (
          <>
            <path
              d="M15 9 L34 15 L29 26 L33 37 L21 31 L11 36 L16 24 Z"
              fill={renk}
              fillOpacity={dolguOpakligi}
            />
            <path
              d="M19 13 L30 17 L25 25"
              fill="none"
              stroke={ikincilRenk}
              strokeWidth="1.25"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />
          </>
        )}
        {v === 2 && (
          <>
            <path
              d="M8 26 C12 13, 27 9, 38 18 C32 23, 30 30, 34 36 C24 30, 15 31, 8 26 Z"
              fill={renk}
              fillOpacity={dolguOpakligi}
            />
            <path
              d="M14 23 C19 16, 28 15, 34 20"
              fill="none"
              stroke={ikincilRenk}
              strokeWidth="1.3"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    );
  }

  // 2) Yıldızlar, parıltılar ve arkadaşlık el çizimi karalama yıldızları (5-köşeli clipart YOK)
  if (
    hareketTuru === 'yildizParilti' ||
    hareketTuru === 'yildizBelirme' ||
    hareketTuru === 'surprizParilti' ||
    hareketTuru === 'karalamaSalinim'
  ) {
    if (hareketTuru === 'karalamaSalinim') {
      // Arkadaşlık: Akıcı tek kalem el yazısı / eskiz karalama yıldızı ve fiyonk kıvrımı
      return (
        <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          {v === 0 ? (
            <>
              <path
                d="M24 7 C26 17, 29 19, 39 20 C29 24, 27 27, 30 38 C24 31, 20 31, 14 38 C18 28, 17 24, 8 21 C18 19, 21 16, 24 7 Z"
                fill={bicimAilesi === 'editoryal_pop' ? renk : 'none'}
                fillOpacity={bicimAilesi === 'editoryal_pop' ? dolguOpakligi * 0.28 : 0}
                stroke={renk}
                strokeWidth={cizgiKalinligi + 0.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M36 9 C38 11, 39 13, 37 15"
                fill="none"
                stroke={ikincilRenk}
                strokeWidth={cizgiKalinligi}
                strokeLinecap="round"
              />
            </>
          ) : (
            <path
              d="M9 28 C14 14, 24 14, 22 25 C20 34, 30 34, 34 20 C36 12, 28 9, 26 17 C24 26, 35 31, 41 20"
              fill="none"
              stroke={renk}
              strokeWidth={cizgiKalinligi + 0.3}
              strokeLinecap="round"
            />
          )}
        </svg>
      );
    }

    if (bicimAilesi === 'ince_cizgi') {
      return (
        <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            d="M24 5 Q25.8 21 41 24 Q25.8 27 24 43 Q22.2 27 7 24 Q22.2 21 24 5 Z"
            fill="none"
            stroke={renk}
            strokeWidth={cizgiKalinligi}
            strokeLinejoin="round"
          />
          {v !== 2 && (
            <path
              d="M15 15 L19 19 M33 15 L29 19 M15 33 L19 29 M33 33 L29 29"
              stroke={ikincilRenk}
              strokeWidth={cizgiKalinligi * 0.8}
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
          )}
        </svg>
      );
    }

    if (bicimAilesi === 'barok_altin') {
      return (
        <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            d="M24 4 Q26 19 42 24 Q26 29 24 44 Q22 29 6 24 Q22 19 24 4 Z"
            fill={renk}
            fillOpacity={dolguOpakligi * 0.82}
            stroke={ikincilRenk}
            strokeWidth="0.95"
          />
          <path
            d="M14 14 Q21 21 24 24 Q27 21 34 14 M14 34 Q21 27 24 24 Q27 27 34 34"
            fill="none"
            stroke={ikincilRenk}
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          <path
            d="M24 19 L27.5 24 L24 29 L20.5 24 Z"
            fill={ikincilRenk}
          />
        </svg>
      );
    }

    if (bicimAilesi === 'suluboya_organik') {
      return (
        <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            d="M24 7 Q27 20 40 24 Q27 28 24 41 Q21 28 8 24 Q21 20 24 7 Z"
            fill={renk}
            fillOpacity={dolguOpakligi * 0.34}
          />
          <path
            d="M24 12 Q25.8 21.6 35 24 Q25.8 26.4 24 36 Q22.2 26.4 13 24 Q22.2 21.6 24 12 Z"
            fill={renk}
            fillOpacity={dolguOpakligi * 0.72}
          />
        </svg>
      );
    }

    // editoryal_pop — Asimetrik heykelsi 4 veya 6 ışınlı Matisse kesim yıldızı
    return (
      <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        {v % 2 === 0 ? (
          <>
            <path
              d="M26 7 Q27.5 21 41 25 Q27.5 28 24 42 Q21.5 28 9 23 Q22.5 20 26 7 Z"
              fill={ikincilRenk}
              fillOpacity={dolguOpakligi * 0.4}
              transform="translate(2 1.5)"
            />
            <path
              d="M24 6 Q26.2 20 41 24 Q26.2 27.5 23 42 Q20.8 27.5 7 23.5 Q21.2 20.5 24 6 Z"
              fill={renk}
              fillOpacity={dolguOpakligi}
            />
          </>
        ) : (
          <path
            d="M24 5 C26 17, 30 16, 38 11 C32 20, 33 24, 42 27 C32 28, 31 32, 35 40 C26 33, 22 33, 14 40 C18 32, 16 28, 7 26 C16 23, 16 19, 11 11 C19 16, 22 17, 24 5 Z"
            fill={renk}
            fillOpacity={dolguOpakligi * 0.92}
            stroke={ikincilRenk}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        )}
      </svg>
    );
  }

  // 3) Süzülen ve dönen gül / çiçek yaprakları (Asimetrik çentikli & damarlı)
  if (hareketTuru === 'yaprakSuzulme' || hareketTuru === 'yaprakDonus') {
    if (bicimAilesi === 'ince_cizgi') {
      return (
        <svg viewBox="0 0 46 46" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            d="M24 6 C33 10, 36 22, 28 33 C25 37, 20 39, 16 36 C12 29, 12 16, 21 9 C22 8, 23 7, 24 6 Z"
            fill="none"
            stroke={renk}
            strokeWidth={cizgiKalinligi}
            strokeLinejoin="round"
          />
          <path
            d="M23 11 C25 20, 22 28, 17 36 M23 21 L29 17"
            fill="none"
            stroke={ikincilRenk}
            strokeWidth={cizgiKalinligi * 0.72}
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    if (bicimAilesi === 'barok_altin') {
      return (
        <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            d="M24 6 C29 9, 36 14, 34 25 C32 33, 25 39, 18 40 C13 33, 12 22, 18 12 C20 9, 22 7, 24 6 Z"
            fill={renk}
            fillOpacity={dolguOpakligi * 0.74}
            stroke={ikincilRenk}
            strokeWidth="1.05"
          />
          <path
            d="M23 10 C25 20, 23 30, 18 39 M24 19 C27 17, 30 16, 32 16 M23 26 C26 24, 29 24, 31 24 M23 22 C20 20, 18 19, 16 19"
            fill="none"
            stroke={ikincilRenk}
            strokeWidth="0.85"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    if (bicimAilesi === 'suluboya_organik') {
      // Suluboya kıvrık kenarlı gül yaprağı (ikili yıkama katmanı + kalp çentiği)
      return (
        <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            d="M22 7 C26 11, 29 8, 33 11 C38 17, 37 29, 27 38 C21 41, 13 35, 12 26 C11 17, 16 10, 22 7 Z"
            fill={renk}
            fillOpacity={dolguOpakligi * 0.44}
          />
          <path
            d="M24 12 C31 15, 33 25, 25 35 C20 32, 16 25, 20 15 C21 13, 22.5 12, 24 12 Z"
            fill={renk}
            fillOpacity={dolguOpakligi * 0.78}
          />
          <path
            d="M25 16 C26 23, 24 29, 21 35"
            fill="none"
            stroke={ikincilRenk}
            strokeWidth="0.95"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    // editoryal_pop
    return (
      <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          d="M23 7 C33 11, 37 22, 31 33 C26 39, 17 38, 13 31 C11 22, 15 12, 23 7 Z"
          fill={renk}
          fillOpacity={dolguOpakligi}
        />
        <path
          d="M24 11 C26 20, 23 29, 18 35"
          fill="none"
          stroke={ikincilRenk}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 4) Kalp motifleri (Yıldönümü tek kalem hat / Sevgililer Günü katmanlı organik kalpler)
  if (
    hareketTuru === 'kalpCizim' ||
    hareketTuru === 'kalpYukselis' ||
    hareketTuru === 'kalpNabiz' ||
    hareketTuru === 'siluetBelirme'
  ) {
    const cizimMi = hareketTuru === 'kalpCizim';

    if (bicimAilesi === 'ince_cizgi') {
      return (
        <svg viewBox="0 0 50 50" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            className={cizimMi ? 'ortam-anim-cizim-yol' : undefined}
            d="M25 41 C16 33, 8 24, 10 15 C11.5 9.5, 19.5 8.5, 24.5 15 C29 7.5, 38.5 9, 40 16 C41.5 24, 33 32, 25 41 C23 36, 26 22, 29 15"
            fill="none"
            stroke={renk}
            strokeWidth={cizgiKalinligi + 0.15}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    if (bicimAilesi === 'barok_altin') {
      return (
        <svg viewBox="0 0 52 52" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            className={cizimMi ? 'ortam-anim-cizim-yol' : undefined}
            d="M26 43 C15 34, 8 25, 10 16 C11.5 10, 19.5 9.5, 26 16.5 C32.5 9.5, 40.5 10, 42 16 C44 25, 37 34, 26 43 Z"
            fill={!cizimMi && hareketTuru !== 'siluetBelirme' ? renk : 'none'}
            fillOpacity={!cizimMi && hareketTuru !== 'siluetBelirme' ? dolguOpakligi * 0.42 : 0}
            stroke={renk}
            strokeWidth={cizgiKalinligi + 0.2}
            strokeLinejoin="round"
          />
          <path
            d="M26 16.5 C23 11, 16 11, 15 15 M26 16.5 C29 11, 36 11, 37 15 M26 37 C19 30, 14 23, 15 17"
            fill="none"
            stroke={ikincilRenk}
            strokeWidth="0.95"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    if (bicimAilesi === 'suluboya_organik') {
      return (
        <svg viewBox="0 0 50 50" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          {!cizimMi && (
            <path
              d="M27 42 C17 34, 9 25, 11 16 C12.5 10, 20 9, 26 15.5 C31.5 8.5, 40 10.5, 41 17.5 C42 25.5, 34.5 34, 27 42 Z"
              fill={renk}
              fillOpacity={hareketTuru === 'siluetBelirme' ? dolguOpakligi * 0.22 : dolguOpakligi * 0.34}
              transform="translate(1.8 -1.4) rotate(4 25 25)"
            />
          )}
          <path
            className={cizimMi ? 'ortam-anim-cizim-yol' : undefined}
            d="M25 41 C16 33, 8.5 24.5, 10 15.5 C11.5 10, 19 9, 24.8 15.5 C30 8.5, 38.5 10, 40 16.5 C41.5 24.5, 33 32.5, 25 41 Z"
            fill={!cizimMi && hareketTuru !== 'siluetBelirme' ? renk : 'none'}
            fillOpacity={!cizimMi ? dolguOpakligi * 0.68 : 0}
            stroke={renk}
            strokeWidth={cizgiKalinligi + 0.15}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    // editoryal_pop — Asimetrik heykelsi kalp + ofset grafik silüet
    return (
      <svg viewBox="0 0 50 50" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        {!cizimMi && (
          <path
            d="M25 41 C15 33, 8 24, 10 15.5 C11.5 9.5, 20 9, 25 16 C30 8.5, 38.5 10, 40 16.5 C41.5 24.5, 34 33, 25 41 Z"
            fill={ikincilRenk}
            fillOpacity={dolguOpakligi * 0.38}
            transform="translate(2.5 2)"
          />
        )}
        <path
          className={cizimMi ? 'ortam-anim-cizim-yol' : undefined}
          d="M24 41 C15 33, 8 24, 9.5 15 C11 9.5, 19 9, 24.5 15.5 C29.5 8, 38.5 9.5, 39.5 16 C40.5 24, 33 32, 24 41 Z"
          fill={!cizimMi && hareketTuru !== 'siluetBelirme' ? renk : 'none'}
          fillOpacity={dolguOpakligi * 0.92}
          stroke={renk}
          strokeWidth={cizgiKalinligi + 0.25}
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // 5) Botanik & Gravür detaylı, bağımsız kanat çırpan kelebek (Anneler Günü)
  if (hareketTuru === 'kelebekUcusu') {
    const dolgu = bicimAilesi === 'ince_cizgi' ? 'none' : renk;
    const opaklik =
      bicimAilesi === 'ince_cizgi'
        ? 0
        : bicimAilesi === 'suluboya_organik'
        ? dolguOpakligi * 0.48
        : dolguOpakligi * 0.72;

    return (
      <svg viewBox="0 0 60 52" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <g className="ortam-anim-kelebek-kanat-sol">
          <path
            d="M30 24 C24 9, 8 5, 7 17 C6 25, 17 28, 28 26 C18 29, 12 37, 17 42 C22 45, 28 36, 30 26 Z"
            fill={dolgu}
            fillOpacity={opaklik}
            stroke={renk}
            strokeWidth={cizgiKalinligi}
            strokeLinejoin="round"
          />
          <path
            d="M25 22 C20 15, 13 14, 12 19 M24 28 C20 32, 18 36, 20 38"
            fill="none"
            stroke={ikincilRenk}
            strokeWidth={cizgiKalinligi * 0.75}
            strokeOpacity="0.82"
            strokeLinecap="round"
          />
        </g>
        <g className="ortam-anim-kelebek-kanat-sag">
          <path
            d="M30 24 C36 9, 52 5, 53 17 C54 25, 43 28, 32 26 C42 29, 48 37, 43 42 C38 45, 32 36, 30 26 Z"
            fill={dolgu}
            fillOpacity={opaklik}
            stroke={renk}
            strokeWidth={cizgiKalinligi}
            strokeLinejoin="round"
          />
          <path
            d="M35 22 C40 15, 47 14, 48 19 M36 28 C40 32, 42 36, 40 38"
            fill="none"
            stroke={ikincilRenk}
            strokeWidth={cizgiKalinligi * 0.75}
            strokeOpacity="0.82"
            strokeLinecap="round"
          />
        </g>
        {/* Zarif inceltilmiş gövde + kıvrık duyargalar (düz çizgi değil) */}
        <path
          d="M30 17 C31.3 22, 31 31, 30 39 C29 31, 28.7 22, 30 17 Z M30 17 C28 12, 24 9, 21 10 M30 17 C32 12, 36 9, 39 10"
          fill={ikincilRenk}
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi * 0.85}
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 6) Katmanlı yontulmuş 5 taçyapraklı botanik çiçek açılışı (Anneler Günü & Teşekkür — elips YOK!)
  if (hareketTuru === 'cicekAcilisi') {
    const cicekDolgu = bicimAilesi === 'ince_cizgi' ? 'none' : renk;
    const icDolgu = bicimAilesi === 'ince_cizgi' ? 'none' : ikincilRenk;
    const disOpaklik =
      bicimAilesi === 'ince_cizgi'
        ? 0
        : bicimAilesi === 'suluboya_organik'
        ? dolguOpakligi * 0.42
        : dolguOpakligi * 0.62;
    const icOpaklik =
      bicimAilesi === 'ince_cizgi'
        ? 0
        : bicimAilesi === 'suluboya_organik'
        ? dolguOpakligi * 0.56
        : dolguOpakligi * 0.74;
    const disTacYolu =
      'M30 28 C25 21, 23 12, 27 8 C29 6.8, 31 6.8, 33 8 C37 12, 35 21, 30 28 Z';
    const icTacYolu =
      'M30 29 C27 23, 26 16, 29 13 C30 12.2, 31 12.2, 31 13 C34 16, 33 23, 30 29 Z';

    return (
      <svg viewBox="0 0 60 60" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <g
          className="ortam-anim-cicek-dis"
          fill={cicekDolgu}
          fillOpacity={disOpaklik}
          stroke={renk}
          strokeWidth={cizgiKalinligi}
          strokeLinejoin="round"
        >
          {[0, 72, 144, 216, 288].map((aci) => (
            <path key={aci} d={disTacYolu} transform={`rotate(${aci} 30 30)`} />
          ))}
        </g>
        <g
          className="ortam-anim-cicek-ic"
          fill={icDolgu}
          fillOpacity={icOpaklik}
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi * 0.85}
          strokeLinejoin="round"
        >
          {[36, 108, 180, 252, 324].map((aci) => (
            <path key={aci} d={icTacYolu} transform={`rotate(${aci} 30 30)`} />
          ))}
        </g>
        {/* Stamen filamentleri */}
        <path
          d="M30 30 L27 25 M30 30 L33 25 M30 30 L25 31 M30 30 L35 31 M30 30 L30 35"
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi * 0.85}
          strokeLinecap="round"
        />
        <circle cx="30" cy="30" r="2.2" fill={renk} />
      </svg>
    );
  }

  // 7) Babalar Günü — Mimari köşebent süslemesi ve gravür/editoryal ince hatlar (diagram oku YOK!)
  if (hareketTuru === 'cizgiCizim') {
    if (bicimAilesi === 'barok_altin') {
      return (
        <svg viewBox="0 0 166 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
          <path
            className="ortam-anim-cizim-yol"
            d="M14 38 L14 14 Q14 10 20 10 L146 10"
            fill="none"
            stroke={renk}
            strokeWidth={cizgiKalinligi + 0.25}
            strokeLinecap="round"
          />
          <path
            className="ortam-anim-cizim-yol"
            d="M28 20 L124 20 M124 20 C131 15, 138 16, 140 20 C138 24, 131 25, 124 20 Z"
            fill="none"
            stroke={ikincilRenk}
            strokeWidth={cizgiKalinligi}
            strokeLinecap="round"
          />
          <path
            d="M146 10 L152 6 L156 10 L152 14 Z"
            fill={renk}
            fillOpacity={dolguOpakligi}
          />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 166 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          className="ortam-anim-cizim-yol"
          d="M12 36 L12 16 L20 10 L144 10"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi + 0.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="ortam-anim-cizim-yol"
          d="M28 19 L126 19 M44 26 L88 26"
          fill="none"
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi * 0.85}
          strokeOpacity="0.72"
          strokeLinecap="round"
        />
        <path
          d="M144 10 L150 6.5 L156 10 L150 13.5 Z"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi}
        />
      </svg>
    );
  }

  // 8) Metalik / ışık süpüren kavisli kaligrafik şeritler (dikdörtgen BAR YOK!)
  if (
    hareketTuru === 'metalikSerit' ||
    hareketTuru === 'baslikVurguPariltisi' ||
    hareketTuru === 'isikYansimasi'
  ) {
    return (
      <svg viewBox="0 0 176 34" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <defs>
          <linearGradient id={izId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={renk} stopOpacity="0" />
            <stop offset="48%" stopColor={renk} stopOpacity={Math.min(0.95, dolguOpakligi + 0.12)} />
            <stop offset="100%" stopColor={ikincilRenk} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M8 17 C54 11, 122 23, 168 17 C122 19, 54 15, 8 17 Z"
          fill={`url(#${izId})`}
        />
        <path
          d="M34 22 C76 19, 114 25, 146 21"
          fill="none"
          stroke={`url(#${izId})`}
          strokeWidth={cizgiKalinligi}
          strokeLinecap="round"
        />
        <path
          d="M90 8 L92 14 L98 16 L92 18 L90 24 L88 18 L82 16 L88 14 Z"
          fill={renk}
          fillOpacity={dolguOpakligi * 0.8}
        />
      </svg>
    );
  }

  // 9) Arkadaşlık — Oyunbaz el çizimi fiyonk/karalama ve heykelsi çok yönlü kağıt kesimler
  if (hareketTuru === 'oyunbazCizgi') {
    return (
      <svg viewBox="0 0 166 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          className="ortam-anim-cizim-yol"
          d="M10 30 C28 10, 52 12, 46 27 C42 36, 30 31, 37 21 C46 9, 76 12, 92 26 C106 38, 128 12, 154 20"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi + 0.3}
          strokeLinecap="round"
        />
        <path
          d="M150 9 Q152 14 157 15 Q152 16 150 21 Q148 16 143 15 Q148 14 150 9 Z"
          fill={ikincilRenk}
          fillOpacity={dolguOpakligi}
        />
      </svg>
    );
  }

  if (hareketTuru === 'miniPatlama') {
    // Çubuk çember değil; eğimli, değişen boyda heykelsi kıvılcım demeti
    return (
      <svg viewBox="0 0 64 64" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          d="M32 6 C34 14, 33 18, 32 22 M32 42 C31 48, 31 54, 32 58 M6 32 C14 31, 19 31, 22 32 M42 32 C48 33, 53 33, 58 32"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi + 0.2}
          strokeLinecap="round"
        />
        <path
          d="M15 15 C20 18, 22 22, 24 25 M49 49 C45 45, 42 42, 40 39 M49 15 C45 20, 42 22, 39 24 M15 49 C19 45, 22 42, 25 39"
          fill="none"
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi}
          strokeLinecap="round"
        />
        <path
          d="M32 25 Q33.6 30.4 39 32 Q33.6 33.6 32 39 Q30.4 33.6 25 32 Q30.4 30.4 32 25 Z"
          fill={bicimAilesi === 'ince_cizgi' ? 'none' : renk}
          fillOpacity={dolguOpakligi * 0.85}
          stroke={renk}
          strokeWidth={cizgiKalinligi * 0.9}
        />
      </svg>
    );
  }

  if (hareketTuru === 'cokYonluSuzulme') {
    // Daire + üçgen yerine sanat yönetmenliğine uygun kağıt hilal / kıvrık kurdele / kemer kesimleri
    return (
      <svg viewBox="0 0 48 48" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        {v === 0 && (
          <>
            <path
              d="M16 11 C28 11, 35 20, 32 32 C26 24, 18 22, 11 26 C11 19, 13 14, 16 11 Z"
              fill={bicimAilesi === 'ince_cizgi' ? 'none' : renk}
              fillOpacity={dolguOpakligi * 0.86}
              stroke={renk}
              strokeWidth={cizgiKalinligi}
              strokeLinejoin="round"
            />
            <path
              d="M34 11 Q36 15 40 16 Q36 17 34 21 Q32 17 28 16 Q32 15 34 11 Z"
              fill={ikincilRenk}
              fillOpacity={dolguOpakligi}
            />
          </>
        )}
        {v === 1 && (
          <path
            d="M14 29 C11 19, 20 11, 29 14 C37 17, 36 28, 27 30 C21 31, 18 26, 22 22 C25 19, 29 21, 28 24"
            fill="none"
            stroke={renk}
            strokeWidth={cizgiKalinligi + 0.2}
            strokeLinecap="round"
          />
        )}
        {v === 2 && (
          <path
            d="M11 32 C12 16, 26 9, 36 16 C31 19, 29 25, 31 32 C25 27, 18 28, 11 32 Z"
            fill={bicimAilesi === 'ince_cizgi' ? 'none' : ikincilRenk}
            fillOpacity={dolguOpakligi * 0.84}
            stroke={renk}
            strokeWidth={cizgiKalinligi}
            strokeLinejoin="round"
          />
        )}
      </svg>
    );
  }

  // 10) Mezuniyet — Zarif diploma/onur kurdelesi ve defne dalı ucu
  if (hareketTuru === 'kurdeleCizim') {
    return (
      <svg viewBox="0 0 172 52" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          className="ortam-anim-cizim-yol"
          d="M10 34 C46 8, 92 40, 146 14 L156 17 L149 23 L158 27"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi + 0.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="ortam-anim-cizim-yol"
          d="M22 40 C58 17, 98 44, 138 24"
          fill="none"
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi * 0.85}
          strokeOpacity="0.72"
          strokeLinecap="round"
        />
        {/* Defne yaprağı detayı */}
        <path
          d="M138 14 C135 8, 141 5, 145 9 C143 13, 140 14, 138 14 Z M144 25 C144 31, 150 33, 153 28 C150 25, 147 25, 144 25 Z"
          fill={bicimAilesi === 'ince_cizgi' ? 'none' : renk}
          fillOpacity={dolguOpakligi * 0.8}
          stroke={renk}
          strokeWidth={cizgiKalinligi * 0.85}
        />
      </svg>
    );
  }

  // 11) Teşekkür — Akıcı kaligrafik el yazısı kıvrımı ve açılan ikiz botanik yaprak
  if (hareketTuru === 'elYazisiCizim') {
    return (
      <svg viewBox="0 0 176 52" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          className="ortam-anim-cizim-yol"
          d="M12 31 C26 11, 44 10, 46 24 C48 36, 36 33, 45 21 C57 8, 79 34, 98 20 C115 8, 134 29, 156 17"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi + 0.25}
          strokeLinecap="round"
        />
        <path
          d="M150 19 C153 11, 162 9, 166 13 C161 18, 156 20, 150 19 Z M144 21 C146 28, 153 31, 158 27 C154 23, 149 21, 144 21 Z"
          fill={bicimAilesi === 'ince_cizgi' ? 'none' : ikincilRenk}
          fillOpacity={dolguOpakligi * 0.72}
          stroke={renk}
          strokeWidth={cizgiKalinligi * 0.85}
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // 12) Sana Özel — Takımyıldızı kavisli ağı & göksel yörünge halkaları
  if (hareketTuru === 'takimyildizBaglanti') {
    return (
      <svg viewBox="0 0 172 56" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          d="M18 39 Q41 20 66 16 Q91 28 116 36 Q134 22 152 14"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi * 0.85}
          strokeOpacity="0.65"
          strokeDasharray="3 4"
        />
        <path d="M18 33 L20 38 L25 40 L20 42 L18 47 L16 42 L11 40 L16 38 Z" fill={renk} />
        <path d="M66 8 L68.5 14.5 L75 17 L68.5 19.5 L66 26 L63.5 19.5 L57 17 L63.5 14.5 Z" fill={ikincilRenk} />
        <path d="M116 29 L118 34 L123 36 L118 38 L116 43 L114 38 L109 36 L114 34 Z" fill={renk} />
        <path d="M152 8 L154 13 L159 15 L154 17 L152 22 L150 17 L145 15 L150 13 Z" fill={ikincilRenk} />
      </svg>
    );
  }

  if (hareketTuru === 'isikHalkasi') {
    return (
      <svg viewBox="0 0 68 68" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          d="M12 40 C10 25, 21 12, 36 12 C51 12, 60 24, 56 38 C53 49, 41 56, 28 54"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi}
          strokeLinecap="round"
        />
        <path
          d="M18 28 C25 18, 43 18, 50 30 C44 43, 25 46, 17 37"
          fill="none"
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi * 0.8}
          strokeDasharray="3 5"
          strokeLinecap="round"
        />
        <path
          d="M52 14 L53.5 18 L57.5 19.5 L53.5 21 L52 25 L50.5 21 L46.5 19.5 L50.5 18 Z"
          fill={renk}
        />
      </svg>
    );
  }

  // 13) Sevgililer Günü & Yeni İş/Başarı — Tüy gibi sivrilen yükselen ışık izi
  if (hareketTuru === 'isikIzi' || hareketTuru === 'yukariIzi') {
    return (
      <svg viewBox="0 0 36 78" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <defs>
          <linearGradient id={izId} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={renk} stopOpacity="0" />
            <stop offset="60%" stopColor={renk} stopOpacity={Math.min(0.95, dolguOpakligi + 0.15)} />
            <stop offset="100%" stopColor={ikincilRenk} stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M18 72 C17 50, 17 30, 18 14 C19 30, 19 50, 18 72 Z"
          fill={`url(#${izId})`}
        />
        <path
          d="M18 4 Q19.6 11.4 26 13 Q19.6 14.6 18 22 Q16.4 14.6 10 13 Q16.4 11.4 18 4 Z"
          fill={renk}
          fillOpacity={Math.min(1, dolguOpakligi + 0.12)}
        />
      </svg>
    );
  }

  // 14) Işık parlamaları ve haleler — Bulanık neon daire YOK; ince güneş-yıldız taçları ve botanik halesi
  if (
    hareketTuru === 'isikParlamasi' ||
    hareketTuru === 'yumusakIsik' ||
    hareketTuru === 'hafifParlama' ||
    hareketTuru === 'metinHalesi'
  ) {
    return (
      <svg viewBox="0 0 64 64" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          d="M32 8 Q34.5 29 56 32 Q34.5 35 32 56 Q29.5 35 8 32 Q29.5 29 32 8 Z"
          fill={bicimAilesi === 'ince_cizgi' ? 'none' : renk}
          fillOpacity={dolguOpakligi * 0.28}
          stroke={renk}
          strokeWidth={cizgiKalinligi * 0.85}
        />
        <path
          d="M18 18 Q28 28 32 32 Q36 28 46 18 M18 46 Q28 36 32 32 Q36 36 46 46"
          fill="none"
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi * 0.72}
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <path
          d="M32 24 L34 30 L40 32 L34 34 L32 40 L30 34 L24 32 L30 30 Z"
          fill={renk}
          fillOpacity={Math.min(1, dolguOpakligi + 0.1)}
        />
      </svg>
    );
  }

  // 15) Yıldız tozu, yükselen altın vurgular ve ince mimari detaylar (Babalar Günü kompakt köşebent dahil)
  if (hareketTuru === 'parcacikSuzulme' && yapi.ozelGun === 'babalarGunu') {
    return (
      <svg viewBox="0 0 46 46" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
        <path
          d="M12 34 L12 12 L34 12 M19 29 L19 19 L29 19"
          fill="none"
          stroke={renk}
          strokeWidth={cizgiKalinligi + 0.15}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32 26 L36 32 L32 38 L28 32 Z"
          fill={bicimAilesi === 'ince_cizgi' ? 'none' : ikincilRenk}
          fillOpacity={dolguOpakligi * 0.8}
          stroke={ikincilRenk}
          strokeWidth={cizgiKalinligi * 0.8}
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 44 44" className={`ortam-anim-svg ${svgBoyutSinifi}`} aria-hidden="true">
      <path
        d="M20 7 Q21.5 18.5 32 20 Q21.5 21.5 20 33 Q18.5 21.5 8 20 Q18.5 18.5 20 7 Z"
        fill={bicimAilesi === 'ince_cizgi' ? 'none' : renk}
        fillOpacity={dolguOpakligi * 0.78}
        stroke={renk}
        strokeWidth={cizgiKalinligi * 0.88}
      />
      <path
        d="M33 27 Q34 31.5 38 32.5 Q34 33.5 33 38 Q32 33.5 28 32.5 Q32 31.5 33 27 Z"
        fill={ikincilRenk}
        fillOpacity={dolguOpakligi * 0.85}
      />
    </svg>
  );
}

/**
 * Seçilen özel gün ve tema için bölüm-bilinçli, katmanlı derinlikli
 * ve erişilebilir dekoratif ortam animasyon katmanı.
 */
export function OrtamAnimasyonKatmani({
  ozelGun,
  tasarimTemasi,
  bolumKonumu = 'galeri',
  yogunluk = 'normal',
  arkaKatmanZ = 0,
  sinif = '',
}) {
  const katmanRef = useRef(null);
  const bilesenOnEk = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const baslangicYapi = ortamAnimasyonunuCoz(ozelGun, tasarimTemasi, {
    bolumKonumu,
    yogunluk,
  });

  const { gorundu, azaltilmisHareket, sayfaGorunur } =
    useGorunumVeHareketDurumu(katmanRef, Boolean(baslangicYapi));

  const elementListesi = useMemo(
    () => baslangicYapi?.elementler || [],
    [baslangicYapi?.ozelGun, baslangicYapi?.tasarimTemasi, baslangicYapi?.bolumKonumu, yogunluk]
  );
  const medyaYerlesimi = useMedyaCakismaKorumasi(
    katmanRef,
    elementListesi,
    gorundu
  );

  if (!baslangicYapi) {
    return null;
  }

  const yapi = azaltilmisHareket
    ? { ...baslangicYapi, hareketEngelliMi: true }
    : baslangicYapi;

  return (
    <div
      ref={katmanRef}
      className={`ortam-anim-katman ortam-anim-tema-${yapi.tasarimTemasi} ${sinif}`.trim()}
      style={{ '--ortam-anim-z': arkaKatmanZ }}
      data-anim-konsept={yapi.konseptId}
      data-anim-tema={yapi.tasarimTemasi}
      data-anim-bicim={yapi.bicimAilesi}
      data-anim-konum={yapi.bolumKonumu}
      data-gorundu={gorundu ? 'true' : 'false'}
      data-hareket-azaltildi={yapi.hareketEngelliMi ? 'true' : 'false'}
      data-sayfa-gorunur={sayfaGorunur ? 'true' : 'false'}
      aria-hidden="true"
    >
      {yapi.elementler.map((oge) => {
        const konumAyar = medyaYerlesimi?.[oge.id];
        if (konumAyar?.gizli) {
          return null;
        }
        const etkinX = konumAyar ? konumAyar.xYuzde : oge.xYuzde;
        const etkinY = konumAyar ? konumAyar.yYuzde : oge.yYuzde;

        return (
          <span
            key={oge.id}
            className={`ortam-anim-oge ${oge.animasyonSinifi} ${
              oge.tetiklenenMi ? 'ortam-anim-oge-tetiklenen' : ''
            }`.trim()}
            data-hareket-turu={oge.surekliMi ? 'surekli' : 'tetiklenen'}
            data-derinlik={oge.derinlik}
            data-oncelik={oge.oncelik}
            data-anim-varyant={oge.varyant}
            data-medya-korundu={konumAyar ? 'true' : 'false'}
            style={{
              '--anim-x': `${etkinX}%`,
              '--anim-y': `${etkinY}%`,
              '--anim-olcek': oge.olcek,
              '--anim-aci': `${oge.aci}deg`,
              '--anim-yon': oge.yonCarpan,
              '--anim-renk': oge.renk,
              '--anim-sure': `${oge.sureSaniye}s`,
              '--anim-gecikme': `${oge.gecikmeSaniye}s`,
            }}
          >
            <TemaDuyarliSekil oge={oge} yapi={yapi} onEkId={bilesenOnEk} />
          </span>
        );
      })}
    </div>
  );
}
