/**
 * Eski taslak ve sitelerdeki tarih bicimleme davranisini birebir korur.
 */
export function eskiTarihiBicimle(tarihStr, dil = 'tr') {
  if (!tarihStr) return '';
  try {
    const [yil, ay, gun] = tarihStr.split('-').map(Number);
    if (!yil || !ay || !gun) return tarihStr;
    const tarih = new Date(yil, ay - 1, gun);
    return new Intl.DateTimeFormat(dil === 'en' ? 'en-US' : 'tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(tarih);
  } catch {
    return tarihStr;
  }
}

/**
 * `special_date` slotu icin YYYY-MM-DD tarihini dogrular ve Turkce/Ingilizce
 * okunur bicimde dondurur. Bos veya gecersiz tarihlerde ham YYYY-MM-DD ya da
 * takvim tasmali yanlis tarih uretmez; guvenle bos string dondurur.
 */
export function ozelTarihSlotunuBicimle(tarihStr, dil = 'tr') {
  if (typeof tarihStr !== 'string') return '';
  const temiz = tarihStr.trim();
  if (!temiz) return '';

  const eslesme = /^(\d{4})-(\d{2})-(\d{2})$/.exec(temiz);
  if (!eslesme) return '';

  const yil = Number(eslesme[1]);
  const ay = Number(eslesme[2]);
  const gun = Number(eslesme[3]);

  if (
    !Number.isInteger(yil) ||
    yil < 1000 ||
    yil > 9999 ||
    ay < 1 ||
    ay > 12 ||
    gun < 1 ||
    gun > 31
  ) {
    return '';
  }

  const tarih = new Date(yil, ay - 1, gun);
  if (
    Number.isNaN(tarih.getTime()) ||
    tarih.getFullYear() !== yil ||
    tarih.getMonth() !== ay - 1 ||
    tarih.getDate() !== gun
  ) {
    return '';
  }

  try {
    return new Intl.DateTimeFormat(dil === 'en' ? 'en-US' : 'tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(tarih);
  } catch {
    return '';
  }
}
