import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Faz 34 giriş törenleri için ortak StrictMode-güvenli zamanlayıcı,
 * tek seferlik tamamlama / "Atla" kilidi ve gövde kaydırma koruması.
 */
export function useGirisToreniKontrolu({
  baslangicAsamasi,
  adimPlan,
  toplamSureMs,
  onTamamla,
}) {
  const [asama, setAsama] = useState(baslangicAsamasi);
  const tamamlandiRef = useRef(false);
  const zamanlayicilarRef = useRef([]);
  const onTamamlaRef = useRef(onTamamla);
  onTamamlaRef.current = onTamamla;

  const tumZamanlayicilariTemizle = useCallback(() => {
    zamanlayicilarRef.current.forEach((id) => window.clearTimeout(id));
    zamanlayicilarRef.current = [];
  }, []);

  const tamamlaTekSefer = useCallback(() => {
    if (tamamlandiRef.current) return;
    tamamlandiRef.current = true;
    tumZamanlayicilariTemizle();
    onTamamlaRef.current?.();
  }, [tumZamanlayicilariTemizle]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onceki = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = onceki;
    };
  }, []);

  useEffect(() => {
    tamamlandiRef.current = false;
    setAsama(baslangicAsamasi);
    let iptal = false;
    const zamanlayicilar = [];

    for (const adim of adimPlan) {
      const id = window.setTimeout(() => {
        if (!iptal && !tamamlandiRef.current) {
          setAsama(adim.asama);
        }
      }, adim.gecikmeMs);
      zamanlayicilar.push(id);
    }

    const bitisId = window.setTimeout(() => {
      if (!iptal) {
        tamamlaTekSefer();
      }
    }, toplamSureMs);
    zamanlayicilar.push(bitisId);
    zamanlayicilarRef.current = zamanlayicilar;

    return () => {
      iptal = true;
      tumZamanlayicilariTemizle();
    };
  }, [baslangicAsamasi, adimPlan, toplamSureMs, tamamlaTekSefer, tumZamanlayicilariTemizle]);

  return {
    asama,
    atla: tamamlaTekSefer,
  };
}
