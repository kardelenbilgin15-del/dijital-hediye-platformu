const DB_ADI = 'dijital_hediye_medya_db_v1';
const DB_SURUM = 1;
const DEPO_ADI = 'medyaDosyalari';

function indexedDbDestekleniyorMu() {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function veritabaniniAc() {
  return new Promise((resolve, reject) => {
    if (!indexedDbDestekleniyorMu()) {
      reject(new Error('IndexedDB desteklenmiyor.'));
      return;
    }

    const istek = window.indexedDB.open(DB_ADI, DB_SURUM);

    istek.onupgradeneeded = () => {
      const db = istek.result;
      if (!db.objectStoreNames.contains(DEPO_ADI)) {
        const depo = db.createObjectStore(DEPO_ADI, { keyPath: 'id' });
        depo.createIndex('tur', 'tur', { unique: false });
      }
    };

    istek.onsuccess = () => resolve(istek.result);
    istek.onerror = () =>
      reject(istek.error || new Error('IndexedDB açılamadı.'));
  });
}

function islemTamamla(islem) {
  return new Promise((resolve, reject) => {
    islem.oncomplete = () => resolve();
    islem.onerror = () =>
      reject(islem.error || new Error('IndexedDB işlemi başarısız oldu.'));
    islem.onabort = () =>
      reject(islem.error || new Error('IndexedDB işlemi iptal edildi.'));
  });
}

/**
 * Kayıtlı tüm fotoğraf ve video dosyalarını sıra numarasına göre getirir.
 */
export async function tumMedyalariGetir() {
  if (!indexedDbDestekleniyorMu()) return [];
  const db = await veritabaniniAc();
  try {
    const islem = db.transaction(DEPO_ADI, 'readonly');
    const depo = islem.objectStore(DEPO_ADI);
    const kayitlar = await new Promise((resolve, reject) => {
      const istek = depo.getAll();
      istek.onsuccess = () => resolve(istek.result || []);
      istek.onerror = () => reject(istek.error);
    });

    return kayitlar.sort((a, b) => {
      const siraFarki = (a.sira ?? 0) - (b.sira ?? 0);
      if (siraFarki !== 0) return siraFarki;
      return (a.eklenmeZamani ?? 0) - (b.eklenmeZamani ?? 0);
    });
  } finally {
    db.close();
  }
}

/**
 * Yeni medya kayıtlarını (Blob/File dahil) IndexedDB'ye ekler.
 */
export async function medyaKayitlariEkle(kayitlar) {
  if (!indexedDbDestekleniyorMu() || !kayitlar.length) return;
  const db = await veritabaniniAc();
  try {
    const islem = db.transaction(DEPO_ADI, 'readwrite');
    const depo = islem.objectStore(DEPO_ADI);
    kayitlar.forEach((kayit) => {
      depo.put(kayit);
    });
    await islemTamamla(islem);
  } finally {
    db.close();
  }
}

/**
 * Tek bir medya kaydını (Blob dahil) ID ile IndexedDB'den okur.
 */
export async function medyaDosyasiGetir(medyaId) {
  if (!indexedDbDestekleniyorMu()) return null;
  const db = await veritabaniniAc();
  try {
    const islem = db.transaction(DEPO_ADI, 'readonly');
    const depo = islem.objectStore(DEPO_ADI);
    return await new Promise((resolve, reject) => {
      const istek = depo.get(medyaId);
      istek.onsuccess = () => resolve(istek.result || null);
      istek.onerror = () => reject(istek.error);
    });
  } finally {
    db.close();
  }
}

/**
 * Tek bir medya kaydını IndexedDB'den siler.
 */
export async function medyaKaydiSil(medyaId) {
  if (!indexedDbDestekleniyorMu()) return;
  const db = await veritabaniniAc();
  try {
    const islem = db.transaction(DEPO_ADI, 'readwrite');
    islem.objectStore(DEPO_ADI).delete(medyaId);
    await islemTamamla(islem);
  } finally {
    db.close();
  }
}

/**
 * Sıralanan medya öğelerinin güncel sıra indekslerini IndexedDB'de günceller.
 */
export async function medyaSiralariniGuncelle(siraliIdler) {
  if (!indexedDbDestekleniyorMu() || !siraliIdler.length) return;
  const db = await veritabaniniAc();
  try {
    const islem = db.transaction(DEPO_ADI, 'readwrite');
    const depo = islem.objectStore(DEPO_ADI);

    await Promise.all(
      siraliIdler.map(
        (id, yeniSira) =>
          new Promise((resolve, reject) => {
            const okuma = depo.get(id);
            okuma.onsuccess = () => {
              const kayit = okuma.result;
              if (kayit) {
                kayit.sira = yeniSira;
                const yazma = depo.put(kayit);
                yazma.onsuccess = () => resolve();
                yazma.onerror = () => reject(yazma.error);
              } else {
                resolve();
              }
            };
            okuma.onerror = () => reject(okuma.error);
          })
      )
    );

    await islemTamamla(islem);
  } finally {
    db.close();
  }
}

/**
 * Tek bir fotoğrafın kadraj (konum/yakınlaştırma/oran) ayarını orijinal Blob'u koruyarak IndexedDB'de günceller.
 */
export async function medyaKadrajGuncelle(medyaId, kadraj) {
  if (!indexedDbDestekleniyorMu() || !medyaId) return;
  const db = await veritabaniniAc();
  try {
    const islem = db.transaction(DEPO_ADI, 'readwrite');
    const depo = islem.objectStore(DEPO_ADI);
    await new Promise((resolve, reject) => {
      const okuma = depo.get(medyaId);
      okuma.onsuccess = () => {
        const kayit = okuma.result;
        if (!kayit) {
          resolve();
          return;
        }
        kayit.kadraj = kadraj || null;
        const yazma = depo.put(kayit);
        yazma.onsuccess = () => resolve();
        yazma.onerror = () => reject(yazma.error);
      };
      okuma.onerror = () => reject(okuma.error);
    });
    await islemTamamla(islem);
  } finally {
    db.close();
  }
}

/**
 * Eski slotId'siz medya kayıtlarına atanan slotId değerlerini orijinal Blob'u koruyarak
 * IndexedDB üzerinde kalıcılaştırır; mevcut geçerli slotId'lerin üzerine yazmaz.
 */
export async function medyaSlotIdleriniGuncelle(eslemeler) {
  if (
    !indexedDbDestekleniyorMu() ||
    !Array.isArray(eslemeler) ||
    eslemeler.length === 0
  ) {
    return;
  }

  const gecerliEslemeler = eslemeler.filter(
    (oge) =>
      oge &&
      typeof oge.id === 'string' &&
      oge.id &&
      typeof oge.slotId === 'string' &&
      oge.slotId.trim()
  );

  if (gecerliEslemeler.length === 0) return;

  const db = await veritabaniniAc();
  try {
    const islem = db.transaction(DEPO_ADI, 'readwrite');
    const depo = islem.objectStore(DEPO_ADI);

    await Promise.all(
      gecerliEslemeler.map(
        ({ id, slotId }) =>
          new Promise((resolve, reject) => {
            const okuma = depo.get(id);
            okuma.onsuccess = () => {
              const kayit = okuma.result;
              const mevcutSlotId =
                typeof kayit?.slotId === 'string' ? kayit.slotId.trim() : '';
              if (!kayit || mevcutSlotId) {
                resolve();
                return;
              }
              kayit.slotId = slotId.trim();
              const yazma = depo.put(kayit);
              yazma.onsuccess = () => resolve();
              yazma.onerror = () => reject(yazma.error);
            };
            okuma.onerror = () => reject(okuma.error);
          })
      )
    );

    await islemTamamla(islem);
  } finally {
    db.close();
  }
}

/**
 * Yeni bir hediye taslağı başlatıldığında tüm kayıtlı medya dosyalarını IndexedDB'den temizler.
 */
export async function tumMedyalariTemizle() {
  if (!indexedDbDestekleniyorMu()) return;
  const db = await veritabaniniAc();
  try {
    const islem = db.transaction(DEPO_ADI, 'readwrite');
    islem.objectStore(DEPO_ADI).clear();
    await islemTamamla(islem);
  } finally {
    db.close();
  }
}
