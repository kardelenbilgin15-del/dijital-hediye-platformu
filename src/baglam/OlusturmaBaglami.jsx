import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { olusturmaOzelGunleri } from '../veri/olusturmaVerisi';
import { aktifSecilebilirTemaMi } from '../veri/tasarimTemalariVerisi';
import {
  medyaKadrajGuncelle,
  medyaKaydiSil,
  medyaKayitlariEkle,
  medyaSiralariniGuncelle,
  medyaSlotIdleriniGuncelle,
  tumMedyalariGetir,
  tumMedyalariTemizle,
} from '../veri/medyaDeposu';
import { fotografKadrajNormalizeEt } from '../veri/fotografKadraj';
import {
  SLOT_TURLERI,
  sablonEksikleriniBul,
  sablonGetir,
  topluFotograflariSlotlaraAta,
} from '../veri/sablonTanimlari';
import {
  eskiMedyalariSablonaKaliciBagla,
  eskiTaslagiSlotMetinlerineCevir,
  medyaListesiniSablonSirasinaGoreSirala,
  medyalardanSlotHaritasiOlustur,
  slotMetinlerindenKisiselBilgiAynala,
} from '../veri/slotTaslakYardimcilari';
import {
  taslakYerelDepoyuSenkronizeEt,
  yayinSonrasiDepoTemizle,
} from '../veri/yayinlamaYardimcilari';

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

    const gecerliTema = aktifSecilebilirTemaMi(ayristirilan?.tasarimTemasi)
      ? ayristirilan.tasarimTemasi
      : null;

    const hamKisiselBilgiler = {
      ...VARSAYILAN_KISISEL_BILGILER,
      ...(ayristirilan?.kisiselBilgiler || {}),
    };
    const hamSlotMetinleri =
      ayristirilan?.slotMetinleri &&
      typeof ayristirilan.slotMetinleri === 'object' &&
      !Array.isArray(ayristirilan.slotMetinleri)
        ? ayristirilan.slotMetinleri
        : {};

    return {
      ozelGun: gecerliGun,
      tasarimTemasi: gecerliTema,
      kisiselBilgiler: hamKisiselBilgiler,
      slotMetinleri: eskiTaslagiSlotMetinlerineCevir(
        hamKisiselBilgiler,
        hamSlotMetinleri
      ),
      ekBolumler: Array.isArray(ayristirilan?.ekBolumler)
        ? ayristirilan.ekBolumler
        : [],
      eskiMedyaBaglananSablonlar: Array.isArray(
        ayristirilan?.eskiMedyaBaglananSablonlar
      )
        ? ayristirilan.eskiMedyaBaglananSablonlar.filter(
            (id) => typeof id === 'string' && id.trim()
          )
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
  const [slotMetinleri, setSlotMetinleri] = useState(
    baslangic?.slotMetinleri ?? {}
  );
  const [ekBolumler, setEkBolumler] = useState(baslangic?.ekBolumler ?? []);
  const [eskiMedyaBaglananSablonlar, setEskiMedyaBaglananSablonlar] = useState(
    baslangic?.eskiMedyaBaglananSablonlar ?? []
  );
  const [fotograflar, setFotograflar] = useState([]);
  const [videolar, setVideolar] = useState([]);
  const [medyaYukleniyorMu, setMedyaYukleniyorMu] = useState(true);
  const [hazirlananSifre, setHazirlananSifre] = useState('');
  const [sifreTekrari, setSifreTekrari] = useState('');
  const [yayinlananSite, setYayinlananSite] = useState(null);

  const fotograflarRef = useRef([]);
  const videolarRef = useRef([]);
  const aktifNesneUrlleriRef = useRef(new Set());
  const islendiEskiSablonMedyaAnahtariRef = useRef(new Set());
  const eskiMedyaBaglananSablonlarRef = useRef(eskiMedyaBaglananSablonlar);

  useEffect(() => {
    eskiMedyaBaglananSablonlarRef.current = eskiMedyaBaglananSablonlar;
  }, [eskiMedyaBaglananSablonlar]);

  useEffect(() => {
    taslakYerelDepoyuSenkronizeEt(
      typeof localStorage !== 'undefined' ? localStorage : null,
      DEPOLAMA_ANAHTARI,
      {
        ozelGun,
        tasarimTemasi,
        kisiselBilgiler,
        slotMetinleri,
        ekBolumler,
        eskiMedyaBaglananSablonlar,
      }
    );
  }, [
    ozelGun,
    tasarimTemasi,
    kisiselBilgiler,
    slotMetinleri,
    ekBolumler,
    eskiMedyaBaglananSablonlar,
  ]);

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
            kadraj: fotografKadrajNormalizeEt(kayit.kadraj),
            ...(typeof kayit.slotId === 'string' && kayit.slotId
              ? { slotId: kayit.slotId }
              : {}),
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

  const aktifSablon = useMemo(() => {
    if (!ozelGun || !tasarimTemasi) return null;
    return sablonGetir(ozelGun, tasarimTemasi);
  }, [ozelGun, tasarimTemasi]);

  const eskiMedyalariSablonaBaglaVeKaliciYap = useCallback(
    (hedefSablon) => {
      if (!hedefSablon?.sablonId) return;
      if (
        eskiMedyaBaglananSablonlarRef.current.includes(hedefSablon.sablonId)
      ) {
        return;
      }

      const mevcutFotolar = fotograflarRef.current;
      const mevcutVideolar = videolarRef.current;
      const islenmemisVarMi =
        mevcutFotolar.some(
          (f) =>
            !(typeof f?.slotId === 'string' && f.slotId.trim()) &&
            !islendiEskiSablonMedyaAnahtariRef.current.has(
              `${hedefSablon.sablonId}::${f.id}`
            )
        ) ||
        mevcutVideolar.some(
          (v) =>
            !(typeof v?.slotId === 'string' && v.slotId.trim()) &&
            !islendiEskiSablonMedyaAnahtariRef.current.has(
              `${hedefSablon.sablonId}::${v.id}`
            )
        );

      if (!islenmemisVarMi) return;

      const baglamaSonucu = eskiMedyalariSablonaKaliciBagla({
        sablon: hedefSablon,
        fotograflar: mevcutFotolar,
        videolar: mevcutVideolar,
      });

      [...mevcutFotolar, ...mevcutVideolar].forEach((oge) => {
        if (oge?.id) {
          islendiEskiSablonMedyaAnahtariRef.current.add(
            `${hedefSablon.sablonId}::${oge.id}`
          );
        }
      });

      if (!eskiMedyaBaglananSablonlarRef.current.includes(hedefSablon.sablonId)) {
        const guncelSablonlar = [
          ...eskiMedyaBaglananSablonlarRef.current,
          hedefSablon.sablonId,
        ];
        eskiMedyaBaglananSablonlarRef.current = guncelSablonlar;
        setEskiMedyaBaglananSablonlar(guncelSablonlar);
      }

      if (!baglamaSonucu.degistiMi) return;

      const fotoDegistiMi = baglamaSonucu.guncellenenKayitlar.some(
        (k) => k.tur === SLOT_TURLERI.FOTOGRAF
      );
      const videoDegistiMi = baglamaSonucu.guncellenenKayitlar.some(
        (k) => k.tur === SLOT_TURLERI.VIDEO
      );

      if (fotoDegistiMi) {
        fotograflarRef.current = baglamaSonucu.fotograflar;
        setFotograflar(baglamaSonucu.fotograflar);
      }

      if (videoDegistiMi) {
        videolarRef.current = baglamaSonucu.videolar;
        setVideolar(baglamaSonucu.videolar);
      }

      medyaSlotIdleriniGuncelle(baglamaSonucu.guncellenenKayitlar).catch(
        () => {}
      );
    },
    []
  );

  useEffect(() => {
    if (medyaYukleniyorMu || !aktifSablon) return;
    eskiMedyalariSablonaBaglaVeKaliciYap(aktifSablon);
  }, [
    aktifSablon,
    medyaYukleniyorMu,
    fotograflar,
    videolar,
    eskiMedyalariSablonaBaglaVeKaliciYap,
  ]);

  const aktifSablonBaglandiMi = Boolean(
    aktifSablon?.sablonId &&
      eskiMedyaBaglananSablonlar.includes(aktifSablon.sablonId)
  );

  const slotMedyalari = useMemo(
    () =>
      medyalardanSlotHaritasiOlustur({
        sablon: aktifSablon,
        fotograflar,
        videolar,
        atanmamislariEsle: !aktifSablonBaglandiMi,
      }),
    [aktifSablon, fotograflar, videolar, aktifSablonBaglandiMi]
  );

  const sablonEksikleri = useMemo(() => {
    if (!aktifSablon) {
      return {
        tamamMi: false,
        eksikZorunluSlotlar: [],
        eksikZorunluFotograflar: [],
        eksikZorunluVideolar: [],
        eksikZorunluMetinler: [],
        eksikOpsiyonelSlotlar: [],
      };
    }
    return sablonEksikleriniBul(aktifSablon, slotMetinleri, slotMedyalari);
  }, [aktifSablon, slotMetinleri, slotMedyalari]);

  const kisiselBilgiGuncelle = useCallback((alan, deger) => {
    setKisiselBilgiler((onceki) => {
      const guncel = { ...onceki, [alan]: deger };
      setSlotMetinleri((oncekiSlotlar) =>
        eskiTaslagiSlotMetinlerineCevir({ [alan]: deger }, oncekiSlotlar)
      );
      return guncel;
    });
  }, []);

  const slotMetiniGuncelle = useCallback((slotId, deger) => {
    setSlotMetinleri((onceki) => {
      const guncelSlotlar = { ...onceki, [slotId]: deger };
      setKisiselBilgiler((oncekiBilgi) =>
        slotMetinlerindenKisiselBilgiAynala(guncelSlotlar, oncekiBilgi)
      );
      return guncelSlotlar;
    });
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
        kadraj: null,
      });

      idbKayitlari.push({
        id,
        tur: 'fotograf',
        ad: dosya.name,
        mimeTuru: dosya.type,
        boyut: dosya.size,
        sira: baslangicSira + indeks,
        eklenmeZamani: simdi + indeks,
        kadraj: null,
        dosya,
      });
    });

    const guncel = [...fotograflarRef.current, ...eklenecekler];
    fotograflarRef.current = guncel;
    setFotograflar(guncel);
    medyaKayitlariEkle(idbKayitlari).catch(() => {});
  }, []);

  const fotografSil = useCallback(
    (fotoId) => {
      if (aktifSablon) {
        eskiMedyalariSablonaBaglaVeKaliciYap(aktifSablon);
      }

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
    },
    [aktifSablon, eskiMedyalariSablonaBaglaVeKaliciYap]
  );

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

  const medyaListesindeKadrajGuncelle = useCallback(
    (listeRef, setter, medyaId, yeniKadraj) => {
      const normalize = fotografKadrajNormalizeEt(yeniKadraj);
      const guncel = listeRef.current.map((oge) =>
        oge.id === medyaId ? { ...oge, kadraj: normalize } : oge
      );
      listeRef.current = guncel;
      setter(guncel);
      medyaKadrajGuncelle(medyaId, normalize).catch(() => {});
    },
    []
  );

  const fotografKadrajGuncelle = useCallback(
    (fotoId, yeniKadraj) => {
      medyaListesindeKadrajGuncelle(
        fotograflarRef,
        setFotograflar,
        fotoId,
        yeniKadraj
      );
    },
    [medyaListesindeKadrajGuncelle]
  );

  const videoKadrajGuncelle = useCallback(
    (videoId, yeniKadraj) => {
      medyaListesindeKadrajGuncelle(
        videolarRef,
        setVideolar,
        videoId,
        yeniKadraj
      );
    },
    [medyaListesindeKadrajGuncelle]
  );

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
        kadraj: null,
      });

      idbKayitlari.push({
        id,
        tur: 'video',
        ad: dosya.name,
        mimeTuru: dosya.type,
        boyut: dosya.size,
        sira: baslangicSira + indeks,
        eklenmeZamani: simdi + indeks,
        kadraj: null,
        dosya,
      });
    });

    const guncel = [...videolarRef.current, ...eklenecekler];
    videolarRef.current = guncel;
    setVideolar(guncel);
    medyaKayitlariEkle(idbKayitlari).catch(() => {});
  }, []);

  const videoSil = useCallback(
    (videoId) => {
      if (aktifSablon) {
        eskiMedyalariSablonaBaglaVeKaliciYap(aktifSablon);
      }

      const silinecek = videolarRef.current.find((v) => v.id === videoId);
      if (silinecek?.onizlemeUrl) {
        URL.revokeObjectURL(silinecek.onizlemeUrl);
        aktifNesneUrlleriRef.current.delete(silinecek.onizlemeUrl);
      }

      const guncel = videolarRef.current.filter((v) => v.id !== videoId);
      videolarRef.current = guncel;
      setVideolar(guncel);

      medyaKaydiSil(videoId).catch(() => {});
    },
    [aktifSablon, eskiMedyalariSablonaBaglaVeKaliciYap]
  );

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

  const slotMedyasiAta = useCallback(
    (slotId, dosya) => {
      if (!slotId || !dosya || !aktifSablon) return null;
      const slot = aktifSablon.slotlar.find((s) => s.slotId === slotId);
      if (!slot) return null;

      const videoMu = slot.tur === SLOT_TURLERI.VIDEO;
      const hedefRef = videoMu ? videolarRef : fotograflarRef;
      const hedefSetter = videoMu ? setVideolar : setFotograflar;
      const oncekiOge = slotMedyalari[slotId];

      const simdi = Date.now();
      const id = `${videoMu ? 'video' : 'foto'}-${simdi}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;
      const url = URL.createObjectURL(dosya);
      aktifNesneUrlleriRef.current.add(url);

      const yeniOge = {
        id,
        ad: dosya.name,
        mimeTuru: dosya.type || '',
        boyut: dosya.size,
        onizlemeUrl: url,
        kadraj: null,
        slotId,
      };

      let temizlenmisListe = hedefRef.current;
      const kaldirilacakIdler = new Set();
      if (oncekiOge?.id) {
        kaldirilacakIdler.add(oncekiOge.id);
      }
      for (const item of hedefRef.current) {
        if (typeof item?.slotId === 'string' && item.slotId.trim() === slotId) {
          kaldirilacakIdler.add(item.id);
        }
      }
      if (kaldirilacakIdler.size > 0) {
        hedefRef.current.forEach((item) => {
          if (!kaldirilacakIdler.has(item.id)) return;
          if (item.onizlemeUrl) {
            URL.revokeObjectURL(item.onizlemeUrl);
            aktifNesneUrlleriRef.current.delete(item.onizlemeUrl);
          }
          medyaKaydiSil(item.id).catch(() => {});
        });
        temizlenmisListe = hedefRef.current.filter(
          (item) => !kaldirilacakIdler.has(item.id)
        );
      }

      const siraliGuncel = medyaListesiniSablonSirasinaGoreSirala(
        [...temizlenmisListe, yeniOge],
        aktifSablon
      );
      hedefRef.current = siraliGuncel;
      hedefSetter(siraliGuncel);

      const yeniSira = siraliGuncel.findIndex((item) => item.id === id);
      medyaKayitlariEkle([
        {
          id,
          tur: videoMu ? 'video' : 'fotograf',
          ad: dosya.name,
          mimeTuru: dosya.type,
          boyut: dosya.size,
          sira: yeniSira >= 0 ? yeniSira : siraliGuncel.length - 1,
          eklenmeZamani: simdi,
          kadraj: null,
          slotId,
          dosya,
        },
      ]).catch(() => {});
      medyaSiralariniGuncelle(siraliGuncel.map((item) => item.id)).catch(
        () => {}
      );

      return yeniOge;
    },
    [aktifSablon, slotMedyalari]
  );

  const slotMedyasiSil = useCallback(
    (slotId) => {
      const hedefOge = slotMedyalari[slotId];
      if (!hedefOge) return;
      if (hedefOge.tur === SLOT_TURLERI.VIDEO) {
        videoSil(hedefOge.id);
      } else {
        fotografSil(hedefOge.id);
      }
    },
    [slotMedyalari, videoSil, fotografSil]
  );

  const slotMedyaKadrajGuncelle = useCallback(
    (slotId, yeniKadraj) => {
      const hedefOge = slotMedyalari[slotId];
      if (!hedefOge) return;
      if (hedefOge.tur === SLOT_TURLERI.VIDEO) {
        videoKadrajGuncelle(hedefOge.id, yeniKadraj);
      } else {
        fotografKadrajGuncelle(hedefOge.id, yeniKadraj);
      }
    },
    [slotMedyalari, videoKadrajGuncelle, fotografKadrajGuncelle]
  );

  const topluFotografSlotlaraEkle = useCallback(
    (yeniDosyalar) => {
      if (!aktifSablon) {
        return { atamalar: [], yerlesmeyenFotograflar: [] };
      }

      const simdi = Date.now();
      const adaylar = Array.from(yeniDosyalar || []).map((dosya, indeks) => ({
        id: `foto-${simdi}-${indeks}-${Math.random().toString(36).slice(2, 7)}`,
        ad: dosya.name,
        mimeTuru: dosya.type || '',
        boyut: dosya.size,
        dosya,
      }));

      const atamaSonucu = topluFotograflariSlotlaraAta({
        sablon: aktifSablon,
        yeniFotograflar: adaylar,
        mevcutSlotMedyalari: slotMedyalari,
      });

      if (atamaSonucu.atamalar.length === 0) {
        return atamaSonucu;
      }

      const eklenecekOgeler = [];
      const idbKayitlari = [];

      atamaSonucu.atamalar.forEach(({ slotId, fotograf }, indeks) => {
        const url = URL.createObjectURL(fotograf.dosya);
        aktifNesneUrlleriRef.current.add(url);

        eklenecekOgeler.push({
          id: fotograf.id,
          ad: fotograf.ad,
          mimeTuru: fotograf.mimeTuru,
          boyut: fotograf.boyut,
          onizlemeUrl: url,
          kadraj: null,
          slotId,
        });

        idbKayitlari.push({
          id: fotograf.id,
          tur: 'fotograf',
          ad: fotograf.ad,
          mimeTuru: fotograf.mimeTuru,
          boyut: fotograf.boyut,
          sira: fotograflarRef.current.length + indeks,
          eklenmeZamani: simdi + indeks,
          kadraj: null,
          slotId,
          dosya: fotograf.dosya,
        });
      });

      const siraliGuncel = medyaListesiniSablonSirasinaGoreSirala(
        [...fotograflarRef.current, ...eklenecekOgeler],
        aktifSablon
      );
      fotograflarRef.current = siraliGuncel;
      setFotograflar(siraliGuncel);

      medyaKayitlariEkle(idbKayitlari).catch(() => {});
      medyaSiralariniGuncelle(siraliGuncel.map((f) => f.id)).catch(() => {});

      return atamaSonucu;
    },
    [aktifSablon, slotMedyalari]
  );

  const taslakBellekVeDepoyuTemizle = useCallback(() => {
    aktifNesneUrlleriRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    aktifNesneUrlleriRef.current.clear();

    fotograflarRef.current = [];
    videolarRef.current = [];
    islendiEskiSablonMedyaAnahtariRef.current.clear();
    eskiMedyaBaglananSablonlarRef.current = [];

    setOzelGun(null);
    setTasarimTemasi(null);
    setKisiselBilgiler(VARSAYILAN_KISISEL_BILGILER);
    setSlotMetinleri({});
    setEkBolumler([]);
    setEskiMedyaBaglananSablonlar([]);
    setFotograflar([]);
    setVideolar([]);
    setHazirlananSifre('');
    setSifreTekrari('');

    yayinSonrasiDepoTemizle({
      yerelDepo: typeof localStorage !== 'undefined' ? localStorage : null,
      depolamaAnahtari: DEPOLAMA_ANAHTARI,
      medyaTemizle: tumMedyalariTemizle,
    });
  }, []);

  const yayinlamayiTamamla = useCallback(
    (yayinSonucu) => {
      setYayinlananSite(yayinSonucu);
      taslakBellekVeDepoyuTemizle();
    },
    [taslakBellekVeDepoyuTemizle]
  );

  const yeniHediyeBaslat = useCallback(() => {
    setYayinlananSite(null);
    taslakBellekVeDepoyuTemizle();
  }, [taslakBellekVeDepoyuTemizle]);

  const tasarimTemasiSec = useCallback((yeniTema) => {
    if (!yeniTema) {
      setTasarimTemasi(null);
      return;
    }
    if (aktifSecilebilirTemaMi(yeniTema)) {
      setTasarimTemasi(yeniTema);
    }
  }, []);

  return (
    <OlusturmaBaglami.Provider
      value={{
        ozelGun,
        setOzelGun,
        tasarimTemasi,
        setTasarimTemasi: tasarimTemasiSec,
        aktifSablon,
        sablonEksikleri,
        slotMetinleri,
        slotMetiniGuncelle,
        slotMedyalari,
        slotMedyasiAta,
        slotMedyasiSil,
        slotMedyaKadrajGuncelle,
        topluFotografSlotlaraEkle,
        kisiselBilgiler,
        kisiselBilgiGuncelle,
        fotograflar,
        fotografEkle,
        fotografSil,
        fotografSirala,
        fotografKadrajGuncelle,
        videolar,
        videoEkle,
        videoSil,
        videoKadrajGuncelle,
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
        yayinlamayiTamamla,
        yeniHediyeBaslat,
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
