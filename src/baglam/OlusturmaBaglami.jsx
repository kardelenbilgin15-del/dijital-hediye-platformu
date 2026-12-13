import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { olusturmaOzelGunleri } from '../veri/olusturmaVerisi';
import { tasarimTemalariVerisi } from '../veri/tasarimTemalariVerisi';
import {
  medyaKaydiSil,
  medyaKayitlariEkle,
  medyaSiralariniGuncelle,
  tumMedyalariGetir,
} from '../veri/medyaDeposu';

const DEPOLAMA_ANAHTARI = 'dijital_hediye_olusturma_durumu_v1';

export const VARSAYILAN_KISISEL_BILGILER = {
  aliciAdi: '',
  hazirlayanAdi: '',
  siteBasligi: '',
  mesaj: '',
  ozelTarih: '',
  kisaAciklama: '',
};

const OlusturmaBaglami = createContext(null);

function baslangicDepoVerisiniOku() {
  try {
    const ham = localStorage.getItem(DEPOLAMA_ANAHTARI);
    if (!ham) return null;
    const ayristirilan = JSON.parse(ham);

    const gecerliGun = olusturmaOzelGunleri.some(
      (g) => g.anahtar === ayristirilan?.ozelGun
    )
      ? ayristirilan.ozelGun
      : null;

    const gecerliTema = tasarimTemalariVerisi.some(
      (t) => t.anahtar === ayristirilan?.tasarimTemasi
    )
      ? ayristirilan.tasarimTemasi
      : null;

    return {
      ozelGun: gecerliGun,
      tasarimTemasi: gecerliTema,
      kisiselBilgiler: {
        ...VARSAYILAN_KISISEL_BILGILER,
        ...(ayristirilan?.kisiselBilgiler || {}),
      },
      ekBolumler: Array.isArray(ayristirilan?.ekBolumler)
        ? ayristirilan.ekBolumler
        : [],
    };
  } catch {
    return null;
  }
}

/**
 * Oluşturma sürecindeki tüm aşamaların ortak durum yönetimi.
 * Metin ve seçimleri localStorage içinde, medya önizlemelerini ise geçici ObjectURL ile bellekte yönetir.
 */
export function OlusturmaSaglayici({ children }) {
  const [baslangic] = useState(baslangicDepoVerisiniOku);

  const [ozelGun, setOzelGun] = useState(baslangic?.ozelGun ?? null);
  const [tasarimTemasi, setTasarimTemasi] = useState(
    baslangic?.tasarimTemasi ?? null
  );
  const [kisiselBilgiler, setKisiselBilgiler] = useState(
    baslangic?.kisiselBilgiler ?? VARSAYILAN_KISISEL_BILGILER
  );
  const [ekBolumler, setEkBolumler] = useState(baslangic?.ekBolumler ?? []);
  const [fotograflar, setFotograflar] = useState([]);
  const [videolar, setVideolar] = useState([]);
  const [medyaYukleniyorMu, setMedyaYukleniyorMu] = useState(true);
  const [hazirlananSifre, setHazirlananSifre] = useState('');
  const [sifreTekrari, setSifreTekrari] = useState('');
  const [yayinlananSite, setYayinlananSite] = useState(null);

  const fotograflarRef = useRef([]);
  const videolarRef = useRef([]);
  const aktifNesneUrlleriRef = useRef(new Set());

  useEffect(() => {
    try {
      localStorage.setItem(
        DEPOLAMA_ANAHTARI,
        JSON.stringify({
          ozelGun,
          tasarimTemasi,
          kisiselBilgiler,
          ekBolumler,
        })
      );
    } catch {
      // Depolama kotası veya gizli mod durumunda sessizce devam et
    }
  }, [ozelGun, tasarimTemasi, kisiselBilgiler, ekBolumler]);

  useEffect(() => {
    let iptalEdildi = false;

    const nesneUrlleriniTemizle = () => {
      aktifNesneUrlleriRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
      aktifNesneUrlleriRef.current.clear();
    };

    const kayitliMedyalariYukle = async () => {
      try {
        const kayitlar = await tumMedyalariGetir();
        if (iptalEdildi || !kayitlar.length) return;

        const yuklenenFotolar = [];
        const yuklenenVideolar = [];

        kayitlar.forEach((kayit) => {
          if (!(kayit.dosya instanceof Blob)) return;
          const url = URL.createObjectURL(kayit.dosya);
          aktifNesneUrlleriRef.current.add(url);

          const oge = {
            id: kayit.id,
            ad: kayit.ad,
            mimeTuru: kayit.mimeTuru || kayit.dosya.type || '',
            boyut: kayit.boyut ?? kayit.dosya.size,
            onizlemeUrl: url,
          };

          if (kayit.tur === 'video') {
            yuklenenVideolar.push(oge);
          } else {
            yuklenenFotolar.push(oge);
          }
        });

        if (yuklenenFotolar.length > 0) {
          const mevcutIdler = new Set(fotograflarRef.current.map((f) => f.id));
          const yeniEklenecekler = yuklenenFotolar.filter(
            (f) => !mevcutIdler.has(f.id)
          );
          const birlesik = [...yeniEklenecekler, ...fotograflarRef.current];
          fotograflarRef.current = birlesik;
          setFotograflar(birlesik);
        }

        if (yuklenenVideolar.length > 0) {
          const mevcutIdler = new Set(videolarRef.current.map((v) => v.id));
          const yeniEklenecekler = yuklenenVideolar.filter(
            (v) => !mevcutIdler.has(v.id)
          );
          const birlesik = [...yeniEklenecekler, ...videolarRef.current];
          videolarRef.current = birlesik;
          setVideolar(birlesik);
        }
      } catch {
        // IndexedDB erişilemezse bellek içi çalışma ile devam et
      } finally {
        if (!iptalEdildi) {
          setMedyaYukleniyorMu(false);
        }
      }
    };

    kayitliMedyalariYukle();
    window.addEventListener('beforeunload', nesneUrlleriniTemizle);

    return () => {
      iptalEdildi = true;
      window.removeEventListener('beforeunload', nesneUrlleriniTemizle);
      nesneUrlleriniTemizle();
    };
  }, []);

  const kisiselBilgiGuncelle = useCallback((alan, deger) => {
    setKisiselBilgiler((onceki) => ({
      ...onceki,
      [alan]: deger,
    }));
  }, []);

  const fotografEkle = useCallback((yeniDosyalar) => {
    const baslangicSira = fotograflarRef.current.length;
    const simdi = Date.now();
    const eklenecekler = [];
    const idbKayitlari = [];

    yeniDosyalar.forEach((dosya, indeks) => {
      const id = `foto-${simdi}-${indeks}-${Math.random().toString(36).slice(2, 7)}`;
      const url = URL.createObjectURL(dosya);
      aktifNesneUrlleriRef.current.add(url);

      eklenecekler.push({
        id,
        ad: dosya.name,
        mimeTuru: dosya.type || '',
        boyut: dosya.size,
        onizlemeUrl: url,
      });

      idbKayitlari.push({
        id,
        tur: 'fotograf',
        ad: dosya.name,
        mimeTuru: dosya.type,
        boyut: dosya.size,
        sira: baslangicSira + indeks,
        eklenmeZamani: simdi + indeks,
        dosya,
      });
    });

    const guncel = [...fotograflarRef.current, ...eklenecekler];
    fotograflarRef.current = guncel;
    setFotograflar(guncel);
    medyaKayitlariEkle(idbKayitlari).catch(() => {});
  }, []);

  const fotografSil = useCallback((fotoId) => {
    const silinecek = fotograflarRef.current.find((f) => f.id === fotoId);
    if (silinecek?.onizlemeUrl) {
      URL.revokeObjectURL(silinecek.onizlemeUrl);
      aktifNesneUrlleriRef.current.delete(silinecek.onizlemeUrl);
    }

    const guncel = fotograflarRef.current.filter((f) => f.id !== fotoId);
    fotograflarRef.current = guncel;
    setFotograflar(guncel);

    medyaKaydiSil(fotoId).catch(() => {});
    medyaSiralariniGuncelle(guncel.map((f) => f.id)).catch(() => {});
  }, []);

  const fotografSirala = useCallback((fotoId, yon) => {
    const mevcut = fotograflarRef.current;
    const indeks = mevcut.findIndex((f) => f.id === fotoId);
    if (indeks === -1) return;
    const hedefIndeks = yon === 'geri' ? indeks - 1 : indeks + 1;
    if (hedefIndeks < 0 || hedefIndeks >= mevcut.length) return;

    const kopya = [...mevcut];
    const [tasinan] = kopya.splice(indeks, 1);
    kopya.splice(hedefIndeks, 0, tasinan);

    fotograflarRef.current = kopya;
    setFotograflar(kopya);
    medyaSiralariniGuncelle(kopya.map((f) => f.id)).catch(() => {});
  }, []);

  const videoEkle = useCallback((yeniDosyalar) => {
    const baslangicSira = videolarRef.current.length;
    const simdi = Date.now();
    const eklenecekler = [];
    const idbKayitlari = [];

    yeniDosyalar.forEach((dosya, indeks) => {
      const id = `video-${simdi}-${indeks}-${Math.random().toString(36).slice(2, 7)}`;
      const url = URL.createObjectURL(dosya);
      aktifNesneUrlleriRef.current.add(url);

      eklenecekler.push({
        id,
        ad: dosya.name,
        mimeTuru: dosya.type || '',
        boyut: dosya.size,
        onizlemeUrl: url,
      });

      idbKayitlari.push({
        id,
        tur: 'video',
        ad: dosya.name,
        mimeTuru: dosya.type,
        boyut: dosya.size,
        sira: baslangicSira + indeks,
        eklenmeZamani: simdi + indeks,
        dosya,
      });
    });

    const guncel = [...videolarRef.current, ...eklenecekler];
    videolarRef.current = guncel;
    setVideolar(guncel);
    medyaKayitlariEkle(idbKayitlari).catch(() => {});
  }, []);

  const videoSil = useCallback((videoId) => {
    const silinecek = videolarRef.current.find((v) => v.id === videoId);
    if (silinecek?.onizlemeUrl) {
      URL.revokeObjectURL(silinecek.onizlemeUrl);
      aktifNesneUrlleriRef.current.delete(silinecek.onizlemeUrl);
    }

    const guncel = videolarRef.current.filter((v) => v.id !== videoId);
    videolarRef.current = guncel;
    setVideolar(guncel);

    medyaKaydiSil(videoId).catch(() => {});
  }, []);

  const ekBolumEkle = useCallback((baslik = '', icerik = '') => {
    const yeniBolum = {
      id: `bolum-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      baslik,
      icerik,
    };
    setEkBolumler((onceki) => [...onceki, yeniBolum]);
  }, []);

  const ekBolumGuncelle = useCallback((bolumId, alan, deger) => {
    setEkBolumler((onceki) =>
      onceki.map((b) => (b.id === bolumId ? { ...b, [alan]: deger } : b))
    );
  }, []);

  const ekBolumSil = useCallback((bolumId) => {
    setEkBolumler((onceki) => onceki.filter((b) => b.id !== bolumId));
  }, []);

  const ekBolumSirala = useCallback((bolumId, yon) => {
    setEkBolumler((onceki) => {
      const indeks = onceki.findIndex((b) => b.id === bolumId);
      if (indeks === -1) return onceki;
      const hedefIndeks = yon === 'yukari' ? indeks - 1 : indeks + 1;
      if (hedefIndeks < 0 || hedefIndeks >= onceki.length) return onceki;

      const kopya = [...onceki];
      const [tasinan] = kopya.splice(indeks, 1);
      kopya.splice(hedefIndeks, 0, tasinan);
      return kopya;
    });
  }, []);

  return (
    <OlusturmaBaglami.Provider
      value={{
        ozelGun,
        setOzelGun,
        tasarimTemasi,
        setTasarimTemasi,
        kisiselBilgiler,
        kisiselBilgiGuncelle,
        fotograflar,
        fotografEkle,
        fotografSil,
        fotografSirala,
        videolar,
        videoEkle,
        videoSil,
        ekBolumler,
        ekBolumEkle,
        ekBolumGuncelle,
        ekBolumSil,
        ekBolumSirala,
        medyaYukleniyorMu,
        hazirlananSifre,
        setHazirlananSifre,
        sifreTekrari,
        setSifreTekrari,
        yayinlananSite,
        setYayinlananSite,
      }}
    >
      {children}
    </OlusturmaBaglami.Provider>
  );
}

/**
 * Oluşturma durumu ve eylemlerine erişim kancası.
 */
export function useOlusturma() {
  const baglam = useContext(OlusturmaBaglami);
  if (!baglam) {
    throw new Error('useOlusturma yalnızca OlusturmaSaglayici içinde kullanılabilir.');
  }
  return baglam;
}
