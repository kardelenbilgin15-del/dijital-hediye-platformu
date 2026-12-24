import { useEffect, useRef, useState } from 'react';
import {
  fotografKadrajNormalizeEt,
  IZINLI_KADRAJ_ORANLARI,
  MAKS_KADRAJ_YAKINLASTIRMA,
  medyaKadrajNormalizeEt,
  MIN_KADRAJ_YAKINLASTIRMA,
  SERBEST_KADRAJ_ORANLARI,
  suruklemedenOdakHesapla,
  VARSAYILAN_KADRAJ,
} from '../../veri/fotografKadraj';
import './FotografKadrajModal.css';

/**
 * Tekil fotoğraf veya video için sürükleme (fare & dokunmatik), yakınlaştırma/uzaklaştırma,
 * kırpma oranı seçimi (veya sabit slot oranına kilitleme) ve sıfırlama sunan erişilebilir kadraj düzenleyici.
 */
export function FotografKadrajModal({
  fotograf,
  medya,
  tur,
  sabitOran = null,
  metin,
  onKaydet,
  onKapat,
}) {
  const aktifMedya = medya || fotograf;
  const gecerliSabitOran =
    typeof sabitOran === 'string' &&
    sabitOran !== 'otomatik' &&
    IZINLI_KADRAJ_ORANLARI.includes(sabitOran)
      ? sabitOran
      : null;
  const videoMu =
    tur === 'video' ||
    aktifMedya?.tur === 'video' ||
    String(aktifMedya?.mimeTuru || '').startsWith('video/');

  const [kadraj, setKadraj] = useState(() => {
    const baslangic =
      medyaKadrajNormalizeEt(aktifMedya?.kadraj, {
        sabitOran: gecerliSabitOran,
      }) || { ...VARSAYILAN_KADRAJ };
    if (gecerliSabitOran) {
      return { ...baslangic, oran: gecerliSabitOran };
    }
    return baslangic;
  });
  const [surukleniyorMu, setSurukleniyorMu] = useState(false);

  const cerceveRef = useRef(null);
  const suruklemeRef = useRef(null);
  const dokunmaMesafeRef = useRef(null);

  useEffect(() => {
    const tusDinle = (olay) => {
      if (olay.key === 'Escape') {
        onKapat();
      }
    };
    window.addEventListener('keydown', tusDinle);
    return () => window.removeEventListener('keydown', tusDinle);
  }, [onKapat]);

  const etkinOran = gecerliSabitOran || kadraj.oran;
  const oranDegeri =
    etkinOran === 'otomatik' ? '4 / 3' : etkinOran.replace('/', ' / ');

  const birlesikGorselStil = {
    objectFit: 'cover',
    objectPosition: `${kadraj.odakX}% ${kadraj.odakY}%`,
    ...(kadraj.yakinlastirma > 1
      ? {
          transform: `scale(${kadraj.yakinlastirma})`,
          transformOrigin: `${kadraj.odakX}% ${kadraj.odakY}%`,
        }
      : {}),
  };

  const pointerBasladi = (olay) => {
    if (olay.pointerType === 'mouse' && olay.button !== 0) return;
    olay.currentTarget.setPointerCapture?.(olay.pointerId);
    suruklemeRef.current = {
      pointerId: olay.pointerId,
      sonX: olay.clientX,
      sonY: olay.clientY,
    };
    setSurukleniyorMu(true);
  };

  const pointerHareket = (olay) => {
    if (
      !suruklemeRef.current ||
      suruklemeRef.current.pointerId !== olay.pointerId
    ) {
      return;
    }

    const deltaX = olay.clientX - suruklemeRef.current.sonX;
    const deltaY = olay.clientY - suruklemeRef.current.sonY;
    suruklemeRef.current.sonX = olay.clientX;
    suruklemeRef.current.sonY = olay.clientY;

    const rect = cerceveRef.current?.getBoundingClientRect();
    setKadraj((onceki) =>
      suruklemedenOdakHesapla(onceki, {
        deltaX,
        deltaY,
        genislik: rect?.width || 360,
        yukseklik: rect?.height || 270,
      })
    );
  };

  const pointerBitti = (olay) => {
    if (
      suruklemeRef.current &&
      suruklemeRef.current.pointerId === olay.pointerId
    ) {
      suruklemeRef.current = null;
      setSurukleniyorMu(false);
    }
  };

  const dokunmaBasladi = (olay) => {
    if (olay.touches.length === 2) {
      suruklemeRef.current = null;
      setSurukleniyorMu(false);
      const [t1, t2] = olay.touches;
      dokunmaMesafeRef.current = Math.hypot(
        t2.clientX - t1.clientX,
        t2.clientY - t1.clientY
      );
    }
  };

  const dokunmaHareket = (olay) => {
    if (olay.touches.length === 2 && dokunmaMesafeRef.current) {
      const [t1, t2] = olay.touches;
      const yeniMesafe = Math.hypot(
        t2.clientX - t1.clientX,
        t2.clientY - t1.clientY
      );
      const oran = yeniMesafe / dokunmaMesafeRef.current;
      dokunmaMesafeRef.current = yeniMesafe;
      setKadraj((onceki) => ({
        ...onceki,
        yakinlastirma: Math.min(
          MAKS_KADRAJ_YAKINLASTIRMA,
          Math.max(
            MIN_KADRAJ_YAKINLASTIRMA,
            Math.round(onceki.yakinlastirma * oran * 100) / 100
          )
        ),
      }));
    }
  };

  const dokunmaBitti = (olay) => {
    if (olay.touches.length < 2) {
      dokunmaMesafeRef.current = null;
    }
  };

  const yakinlastirmaDegistir = (yeniDegerOrFn) => {
    setKadraj((onceki) => {
      const ham =
        typeof yeniDegerOrFn === 'function'
          ? yeniDegerOrFn(onceki.yakinlastirma)
          : yeniDegerOrFn;
      const sinirli = Math.min(
        MAKS_KADRAJ_YAKINLASTIRMA,
        Math.max(
          MIN_KADRAJ_YAKINLASTIRMA,
          Math.round(Number(ham) * 100) / 100
        )
      );
      return { ...onceki, yakinlastirma: sinirli };
    });
  };

  const sifirla = () => {
    setKadraj({
      ...VARSAYILAN_KADRAJ,
      ...(gecerliSabitOran ? { oran: gecerliSabitOran } : {}),
    });
  };

  return (
    <div
      className="kadraj-modal-arkaplan"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kadraj-modal-baslik"
      onClick={onKapat}
    >
      <div
        className="kadraj-modal-kutu"
        onClick={(olay) => olay.stopPropagation()}
      >
        <div className="kadraj-modal-ust">
          <div>
            <h3 id="kadraj-modal-baslik" className="kadraj-modal-baslik">
              {metin.baslik}
            </h3>
            <p className="kadraj-modal-aciklama">{metin.aciklama}</p>
          </div>

          <button
            type="button"
            className="kadraj-kapat-dugme"
            aria-label={metin.iptalButonu}
            onClick={onKapat}
          >
            ✕
          </button>
        </div>

        <div className="kadraj-onizleme-alan">
          <div
            ref={cerceveRef}
            className={`kadraj-cerceve ${surukleniyorMu ? 'surukleniyor' : ''}`}
            style={{ aspectRatio: oranDegeri }}
            onPointerDown={pointerBasladi}
            onPointerMove={pointerHareket}
            onPointerUp={pointerBitti}
            onPointerCancel={pointerBitti}
            onTouchStart={dokunmaBasladi}
            onTouchMove={dokunmaHareket}
            onTouchEnd={dokunmaBitti}
          >
            {videoMu ? (
              <video
                src={aktifMedya?.onizlemeUrl}
                className="kadraj-gorsel"
                style={birlesikGorselStil}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
              />
            ) : (
              <img
                src={aktifMedya?.onizlemeUrl}
                alt={aktifMedya?.ad || ''}
                className="kadraj-gorsel"
                style={birlesikGorselStil}
                draggable={false}
              />
            )}
            <div className="kadraj-izgara" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          <p className="kadraj-ipucu">{metin.suruklemeIpucu}</p>
        </div>

        <div className="kadraj-kontroller">
          <div className="kadraj-kontrol-grup">
            <div className="kadraj-kontrol-ust">
              <label htmlFor="kadraj-zoom-aralik" className="kadraj-etiket">
                {metin.yakinlastirmaEtiketi}
              </label>
              <span className="kadraj-deger">
                {kadraj.yakinlastirma.toFixed(2)}×
              </span>
            </div>

            <div className="kadraj-zoom-satir">
              <button
                type="button"
                className="kadraj-zoom-dugme"
                aria-label={metin.yakinlastirmaAzaltAria}
                disabled={kadraj.yakinlastirma <= MIN_KADRAJ_YAKINLASTIRMA}
                onClick={() => yakinlastirmaDegistir((mevcut) => mevcut - 0.15)}
              >
                −
              </button>
              <input
                id="kadraj-zoom-aralik"
                type="range"
                min={MIN_KADRAJ_YAKINLASTIRMA}
                max={MAKS_KADRAJ_YAKINLASTIRMA}
                step="0.05"
                value={kadraj.yakinlastirma}
                onChange={(olay) => yakinlastirmaDegistir(olay.target.value)}
                className="kadraj-aralik-girdi"
              />
              <button
                type="button"
                className="kadraj-zoom-dugme"
                aria-label={metin.yakinlastirmaArtirAria}
                disabled={kadraj.yakinlastirma >= MAKS_KADRAJ_YAKINLASTIRMA}
                onClick={() => yakinlastirmaDegistir((mevcut) => mevcut + 0.15)}
              >
                +
              </button>
            </div>
          </div>

          <div className="kadraj-kontrol-grup">
            <span className="kadraj-etiket">
              {gecerliSabitOran
                ? metin.sabitOranEtiketi || metin.oranEtiketi
                : metin.oranEtiketi}
            </span>
            {gecerliSabitOran ? (
              <div className="kadraj-oran-listesi">
                <span className="kadraj-oran-dugme aktif kadraj-oran-kilitli">
                  {metin.oranlar?.[gecerliSabitOran] || gecerliSabitOran}
                </span>
              </div>
            ) : (
              <div
                className="kadraj-oran-listesi"
                role="group"
                aria-label={metin.oranEtiketi}
              >
                {SERBEST_KADRAJ_ORANLARI.map((oran) => (
                  <button
                    key={oran}
                    type="button"
                    aria-pressed={kadraj.oran === oran}
                    className={`kadraj-oran-dugme ${
                      kadraj.oran === oran ? 'aktif' : ''
                    }`}
                    onClick={() => setKadraj((onceki) => ({ ...onceki, oran }))}
                  >
                    {metin.oranlar[oran]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="kadraj-modal-alt">
          <button
            type="button"
            className="dugme dugme-ikincil dugme-kucuk"
            onClick={sifirla}
          >
            {metin.sifirlaButonu}
          </button>

          <div className="kadraj-modal-sag">
            <button
              type="button"
              className="dugme dugme-ikincil dugme-kucuk"
              onClick={onKapat}
            >
              {metin.iptalButonu}
            </button>
            <button
              type="button"
              className="dugme dugme-birincil dugme-kucuk"
              onClick={() =>
                onKaydet(
                  medyaKadrajNormalizeEt(kadraj, {
                    sabitOran: gecerliSabitOran,
                  })
                )
              }
            >
              {metin.kaydetButonu}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export const MedyaKadrajModal = FotografKadrajModal;
