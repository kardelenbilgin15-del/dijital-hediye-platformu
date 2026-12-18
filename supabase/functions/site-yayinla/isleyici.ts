import {
  corsBasliklariGetir,
  DESTEKLENEN_GORSEL_MIMELERI,
  DESTEKLENEN_VIDEO_MIMELERI,
  dosyaUzantisiAl,
  ekBolumleriTemizle,
  GECERLI_OZEL_GUNLER,
  GECERLI_TEMALAR,
  guvenilirIpBilgisiAl,
  jsonYanit,
  kisiselBilgileriTemizle,
  MAKS_FOTOGRAF_BOYUTU,
  MAKS_FOTOGRAF_SAYISI,
  MAKS_SIFRE_UZUNLUGU,
  MAKS_TOPLAM_MEDYA_BOYUTU,
  MAKS_VIDEO_BOYUTU,
  MAKS_VIDEO_SAYISI,
  medyaKadrajTemizle,
  MIN_SIFRE_UZUNLUGU,
  rastgeleAnahtarUret,
  sha256Hex,
  sifreOzetle,
  siteKoduNormalizeEt,
  siteKoduUret,
  slotIdTemizle,
  zamanSabitEsitMi,
} from '../_shared/guvenlik.ts';
import {
  sunucuSablonDogrula,
  sunucuSlotMedyalariDogrula,
  sunucuSlotMetinleriDogrula,
} from '../_shared/sablonDogrulama.ts';

export const BUCKET_ADI = 'hediye-medyalari';
export const YAYINLAMA_MAKS_ISTEK = 10;
export const YAYINLAMA_PENCERE_SN = 15 * 60; // 15 dakika

interface MedyaGirdisi {
  tur: 'fotograf' | 'video';
  dosyaAdi: string;
  mimeTuru: string;
  boyut: number;
  sira: number;
  slotId: string | null;
  kadraj: {
    odakX: number;
    odakY: number;
    yakinlastirma: number;
    oran: string;
  } | null;
}

interface DepoDosyasiBilgisi {
  name: string;
  metadata?: Record<string, unknown> | null;
}

export interface SiteYayinlaBagimliliklari {
  supabase: {
    rpc: (
      fn: string,
      params?: Record<string, unknown>
    ) => Promise<{ data: unknown; error: { message?: string } | null }>;
    from: (tablo: string) => any;
    storage: {
      from: (bucket: string) => {
        createSignedUploadUrl: (yol: string) => Promise<{
          data: { signedUrl: string; token: string } | null;
          error: unknown;
        }>;
        list: (
          yol: string,
          secenekler?: { limit?: number }
        ) => Promise<{
          data: DepoDosyasiBilgisi[] | null;
          error: unknown;
        }>;
      };
    };
  };
}

function mimeTuruNormalizeEt(deger: unknown): string {
  return typeof deger === 'string'
    ? deger.split(';')[0].trim().toLowerCase()
    : '';
}

function medyaListesiniDogrula(
  ham: unknown
): { gecerli: true; ogeler: MedyaGirdisi[] } | { gecerli: false; hataKodu: string } {
  if (!Array.isArray(ham)) {
    return { gecerli: true, ogeler: [] };
  }

  let fotoSayisi = 0;
  let videoSayisi = 0;
  let toplamBoyut = 0;
  const ogeler: MedyaGirdisi[] = [];

  for (let i = 0; i < ham.length; i++) {
    const kayit =
      typeof ham[i] === 'object' && ham[i] !== null
        ? (ham[i] as Record<string, unknown>)
        : {};
    const tur = kayit.tur;
    const dosyaAdi =
      typeof kayit.dosyaAdi === 'string'
        ? kayit.dosyaAdi.trim().slice(0, 140)
        : `medya-${i + 1}`;
    const mimeTuru = mimeTuruNormalizeEt(kayit.mimeTuru);
    const boyut = typeof kayit.boyut === 'number' ? Math.floor(kayit.boyut) : 0;
    const sira = typeof kayit.sira === 'number' ? Math.floor(kayit.sira) : i;

    if (tur !== 'fotograf' && tur !== 'video') {
      return { gecerli: false, hataKodu: 'DESTEKLENMEYEN_DOSYA' };
    }

    if (boyut <= 0) {
      return { gecerli: false, hataKodu: 'GECERSIZ_DOSYA_BOYUTU' };
    }

    if (tur === 'fotograf') {
      fotoSayisi++;
      if (fotoSayisi > MAKS_FOTOGRAF_SAYISI) {
        return { gecerli: false, hataKodu: 'DOSYA_SAYISI_ASIMI' };
      }
      if (!DESTEKLENEN_GORSEL_MIMELERI.has(mimeTuru)) {
        return { gecerli: false, hataKodu: 'DESTEKLENMEYEN_DOSYA' };
      }
      if (boyut > MAKS_FOTOGRAF_BOYUTU) {
        return { gecerli: false, hataKodu: 'DOSYA_BOYUTU_ASIMI' };
      }
    } else {
      videoSayisi++;
      if (videoSayisi > MAKS_VIDEO_SAYISI) {
        return { gecerli: false, hataKodu: 'DOSYA_SAYISI_ASIMI' };
      }
      if (!DESTEKLENEN_VIDEO_MIMELERI.has(mimeTuru)) {
        return { gecerli: false, hataKodu: 'DESTEKLENMEYEN_DOSYA' };
      }
      if (boyut > MAKS_VIDEO_BOYUTU) {
        return { gecerli: false, hataKodu: 'DOSYA_BOYUTU_ASIMI' };
      }
    }

    toplamBoyut += boyut;
    if (toplamBoyut > MAKS_TOPLAM_MEDYA_BOYUTU) {
      return { gecerli: false, hataKodu: 'TOPLAM_BOYUT_ASIMI' };
    }

    const hamSlotId = kayit.slotId;
    const slotId = slotIdTemizle(hamSlotId);
    if (hamSlotId !== undefined && hamSlotId !== null && !slotId) {
      return { gecerli: false, hataKodu: 'GECERSIZ_SLOT_MEDYASI' };
    }

    const kadraj = medyaKadrajTemizle(kayit.kadraj);

    ogeler.push({ tur, dosyaAdi, mimeTuru, boyut, sira, slotId, kadraj });
  }

  return { gecerli: true, ogeler };
}

function depoMedyalariniDogrula(
  medyalar: Array<{
    tur: string;
    dosya_yolu: string;
    mime_turu: string;
    boyut: number;
  }>,
  depoDosyalari: DepoDosyasiBilgisi[]
): { gecerli: true } | { gecerli: false; hataKodu: string } {
  const dosyaHaritasi = new Map<string, DepoDosyasiBilgisi>();
  for (const dosya of depoDosyalari) {
    if (dosya && typeof dosya.name === 'string') {
      dosyaHaritasi.set(dosya.name, dosya);
    }
  }

  let fotoSayisi = 0;
  let videoSayisi = 0;
  let toplamGercekBoyut = 0;

  for (const m of medyalar) {
    const dosyaAdi = m.dosya_yolu.split('/').pop() || '';
    const depoDosya = dosyaHaritasi.get(dosyaAdi);
    if (!depoDosya) {
      return { gecerli: false, hataKodu: 'EKSIK_MEDYA_DOSYASI' };
    }

    const metadata = depoDosya.metadata;
    if (!metadata || typeof metadata !== 'object') {
      return { gecerli: false, hataKodu: 'MEDYA_METADATA_DOGRULANAMADI' };
    }

    const hamBoyut = metadata.size;
    const gercekBoyut = typeof hamBoyut === 'number' ? hamBoyut : Number.NaN;
    if (
      !Number.isFinite(gercekBoyut) ||
      !Number.isInteger(gercekBoyut) ||
      gercekBoyut <= 0
    ) {
      return { gecerli: false, hataKodu: 'MEDYA_METADATA_DOGRULANAMADI' };
    }

    const gercekMime = mimeTuruNormalizeEt(metadata.mimetype);
    if (!gercekMime) {
      return { gecerli: false, hataKodu: 'MEDYA_METADATA_DOGRULANAMADI' };
    }

    if (m.tur === 'fotograf') {
      fotoSayisi++;
      if (fotoSayisi > MAKS_FOTOGRAF_SAYISI) {
        return { gecerli: false, hataKodu: 'DOSYA_SAYISI_ASIMI' };
      }
      if (!DESTEKLENEN_GORSEL_MIMELERI.has(gercekMime)) {
        return { gecerli: false, hataKodu: 'DESTEKLENMEYEN_DOSYA' };
      }
      if (gercekBoyut > MAKS_FOTOGRAF_BOYUTU) {
        return { gecerli: false, hataKodu: 'DOSYA_BOYUTU_ASIMI' };
      }
    } else if (m.tur === 'video') {
      videoSayisi++;
      if (videoSayisi > MAKS_VIDEO_SAYISI) {
        return { gecerli: false, hataKodu: 'DOSYA_SAYISI_ASIMI' };
      }
      if (!DESTEKLENEN_VIDEO_MIMELERI.has(gercekMime)) {
        return { gecerli: false, hataKodu: 'DESTEKLENMEYEN_DOSYA' };
      }
      if (gercekBoyut > MAKS_VIDEO_BOYUTU) {
        return { gecerli: false, hataKodu: 'DOSYA_BOYUTU_ASIMI' };
      }
    } else {
      return { gecerli: false, hataKodu: 'DESTEKLENMEYEN_DOSYA' };
    }

    const beklenenMime = mimeTuruNormalizeEt(m.mime_turu);
    const beklenenBoyut = Number(m.boyut);
    if (gercekMime !== beklenenMime || gercekBoyut !== beklenenBoyut) {
      return { gecerli: false, hataKodu: 'MEDYA_TUTARSIZLIGI' };
    }

    toplamGercekBoyut += gercekBoyut;
    if (toplamGercekBoyut > MAKS_TOPLAM_MEDYA_BOYUTU) {
      return { gecerli: false, hataKodu: 'TOPLAM_BOYUT_ASIMI' };
    }
  }

  return { gecerli: true };
}

export async function siteYayinlaIstegiIsle(
  istek: Request,
  { supabase }: SiteYayinlaBagimliliklari
): Promise<Response> {
  if (istek.method === 'OPTIONS') {
    return new Response('ok', { headers: corsBasliklariGetir(istek) });
  }

  if (istek.method !== 'POST') {
    return jsonYanit({ hataKodu: 'YONTEM_IZIN_YOK' }, 405, istek);
  }

  let govde: Record<string, unknown>;
  try {
    govde = (await istek.json()) as Record<string, unknown>;
  } catch {
    return jsonYanit({ hataKodu: 'GECERSIZ_JSON' }, 400, istek);
  }

  const islem = govde.islem;

  // =========================================================================
  // 1. AŞAMA: YAYINLAMAYI BAŞLAT (Hız sınırı, şifre hashle, Signed Upload URL)
  // =========================================================================
  if (islem === 'baslat') {
    const { ip } = guvenilirIpBilgisiAl(istek);
    const hizAnahtari = await sha256Hex(`yayinla:${ip}`);

    const { data: hizVerisi, error: hizHata } = await supabase.rpc(
      'yayinlama_hiz_siniri_kontrol',
      {
        p_anahtar: hizAnahtari,
        p_maks_istek: YAYINLAMA_MAKS_ISTEK,
        p_pencere_saniye: YAYINLAMA_PENCERE_SN,
      }
    );

    const hizKaydi = (
      Array.isArray(hizVerisi) ? hizVerisi[0] : hizVerisi
    ) as
      | { izinli_mi?: boolean; kalan_saniye?: number }
      | null
      | undefined;

    if (hizHata || !hizKaydi || typeof hizKaydi.izinli_mi !== 'boolean') {
      return jsonYanit({ hataKodu: 'HIZ_SINIRI_DOGRULAMA_HATASI' }, 500, istek);
    }

    if (!hizKaydi.izinli_mi) {
      return jsonYanit(
        {
          hataKodu: 'COK_FAZLA_DENEME',
          kalanSaniye: Math.max(1, Number(hizKaydi.kalan_saniye) || 60),
        },
        429,
        istek
      );
    }

    const ozelGun = typeof govde.ozelGun === 'string' ? govde.ozelGun : '';
    const tasarimTemasi =
      typeof govde.tasarimTemasi === 'string' ? govde.tasarimTemasi : '';
    const sifre = typeof govde.sifre === 'string' ? govde.sifre : '';

    if (!GECERLI_OZEL_GUNLER.has(ozelGun) || !GECERLI_TEMALAR.has(tasarimTemasi)) {
      return jsonYanit({ hataKodu: 'GECERSIZ_SECIMLER' }, 400, istek);
    }

    if (sifre.length < MIN_SIFRE_UZUNLUGU || sifre.length > MAKS_SIFRE_UZUNLUGU) {
      return jsonYanit({ hataKodu: 'GECERSIZ_SIFRE_UZUNLUGU' }, 400, istek);
    }

    const medyaKontrol = medyaListesiniDogrula(govde.medyaListesi);
    if (!medyaKontrol.gecerli) {
      return jsonYanit({ hataKodu: medyaKontrol.hataKodu }, 400, istek);
    }

    const sablonKimligiVerildiMi =
      govde.sablonId !== undefined && govde.sablonId !== null;
    const slotMetniVerildiMi =
      govde.slotMetinleri !== undefined && govde.slotMetinleri !== null;
    const slotMedyaVerildiMi = medyaKontrol.ogeler.some((o) => o.slotId !== null);

    if (!sablonKimligiVerildiMi && (slotMetniVerildiMi || slotMedyaVerildiMi)) {
      return jsonYanit({ hataKodu: 'GECERSIZ_SABLON' }, 400, istek);
    }

    let dogrulanmisSablonId: string | null = null;
    let dogrulanmisSablonSurumu: number | null = null;
    let dogrulanmisSlotMetinleri: Record<string, string> | null = null;

    if (sablonKimligiVerildiMi) {
      const sablonSonuc = sunucuSablonDogrula({
        sablonId: govde.sablonId,
        sablonSurumu: govde.sablonSurumu,
        ozelGun,
        tasarimTemasi,
      });
      if (!sablonSonuc.gecerli) {
        return jsonYanit({ hataKodu: sablonSonuc.hataKodu }, 400, istek);
      }

      const slotMetinSonuc = sunucuSlotMetinleriDogrula(
        sablonSonuc.sablon,
        govde.slotMetinleri
      );
      if (!slotMetinSonuc.gecerli) {
        return jsonYanit({ hataKodu: slotMetinSonuc.hataKodu }, 400, istek);
      }

      const slotMedyaSonuc = sunucuSlotMedyalariDogrula(
        sablonSonuc.sablon,
        medyaKontrol.ogeler
      );
      if (!slotMedyaSonuc.gecerli) {
        return jsonYanit({ hataKodu: slotMedyaSonuc.hataKodu }, 400, istek);
      }

      dogrulanmisSablonId = sablonSonuc.sablon.sablonId;
      dogrulanmisSablonSurumu = sablonSonuc.sablon.surum;
      dogrulanmisSlotMetinleri = slotMetinSonuc.slotMetinleri;
    }

    const kisiselBilgiler = kisiselBilgileriTemizle(govde.kisiselBilgiler);
    const ekBolumler = sablonKimligiVerildiMi
      ? []
      : ekBolumleriTemizle(govde.ekBolumler);

    const { ozetHex: sifreOzeti, tuzHex: sifreTuzu } = await sifreOzetle(sifre);
    const medyasizMi = medyaKontrol.ogeler.length === 0;
    const yayinlamaAnahtari = medyasizMi ? null : rastgeleAnahtarUret(24);
    const yayinlamaAnahtariOzeti = yayinlamaAnahtari
      ? await sha256Hex(yayinlamaAnahtari)
      : null;

    let olusturulanSite: { id: string; site_kodu: string } | null = null;
    for (let deneme = 0; deneme < 5; deneme++) {
      const adayKod = siteKoduUret();
      const { data, error } = await supabase
        .from('hediye_siteleri')
        .insert({
          site_kodu: adayKod,
          ozel_gun: ozelGun,
          tasarim_temasi: tasarimTemasi,
          kisisel_bilgiler: kisiselBilgiler,
          ek_bolumler: ekBolumler,
          sablon_id: dogrulanmisSablonId,
          sablon_surumu: dogrulanmisSablonSurumu,
          slot_metinleri: dogrulanmisSlotMetinleri,
          sifre_ozeti: sifreOzeti,
          sifre_tuzu: sifreTuzu,
          yayinlama_anahtari_ozeti: yayinlamaAnahtariOzeti,
          durum: medyasizMi ? 'yayinda' : 'hazirlaniyor',
          yayinlanma_tarihi: medyasizMi ? new Date().toISOString() : null,
        })
        .select('id, site_kodu')
        .single();

      if (!error && data) {
        olusturulanSite = data;
        break;
      }

      if (error && error.code !== '23505') {
        return jsonYanit({ hataKodu: 'YAYINLAMA_HATASI' }, 500, istek);
      }
    }

    if (!olusturulanSite) {
      return jsonYanit({ hataKodu: 'KOD_URETILEMEDI' }, 500, istek);
    }

    const yuklemeler: Array<{
      medyaId: string;
      dosyaYolu: string;
      signedUrl: string;
      token: string;
    }> = [];

    if (!medyasizMi) {
      const eklenecekMedyalar = medyaKontrol.ogeler.map((oge) => {
        const medyaId = crypto.randomUUID();
        const uzanti = dosyaUzantisiAl(oge.dosyaAdi, oge.mimeTuru);
        return {
          id: medyaId,
          site_id: olusturulanSite!.id,
          tur: oge.tur,
          dosya_yolu: `siteler/${olusturulanSite!.id}/${medyaId}.${uzanti}`,
          dosya_adi: oge.dosyaAdi,
          mime_turu: oge.mimeTuru,
          boyut: oge.boyut,
          sira: oge.sira,
          kadraj: oge.kadraj,
          slot_id: oge.slotId,
        };
      });

      const { error: medyaHata } = await supabase
        .from('hediye_medyalari')
        .insert(eklenecekMedyalar);

      if (medyaHata) {
        await supabase
          .from('hediye_siteleri')
          .delete()
          .eq('id', olusturulanSite.id);
        return jsonYanit({ hataKodu: 'MEDYA_KAYIT_HATASI' }, 500, istek);
      }

      for (const m of eklenecekMedyalar) {
        const { data: imzali, error: imzaHata } = await supabase.storage
          .from(BUCKET_ADI)
          .createSignedUploadUrl(m.dosya_yolu);

        if (imzaHata || !imzali) {
          await supabase
            .from('hediye_siteleri')
            .delete()
            .eq('id', olusturulanSite.id);
          return jsonYanit({ hataKodu: 'YUKLEME_URL_HATASI' }, 500, istek);
        }

        yuklemeler.push({
          medyaId: m.id,
          dosyaYolu: m.dosya_yolu,
          signedUrl: imzali.signedUrl,
          token: imzali.token,
        });
      }
    }

    return jsonYanit(
      {
        siteKodu: olusturulanSite.site_kodu,
        yayinlamaAnahtari,
        durum: medyasizMi ? 'yayinda' : 'hazirlaniyor',
        yuklemeler,
      },
      201,
      istek
    );
  }

  // =========================================================================
  // 2. AŞAMA: MEDYA YÜKLEMELERİNİ METADATA İLE DOĞRULA VE SİTEYİ YAYINA AL
  // =========================================================================
  if (islem === 'tamamla') {
    const siteKodu = siteKoduNormalizeEt(govde.siteKodu);
    const yayinlamaAnahtari =
      typeof govde.yayinlamaAnahtari === 'string' ? govde.yayinlamaAnahtari : '';

    if (!siteKodu || !yayinlamaAnahtari) {
      return jsonYanit({ hataKodu: 'GECERSIZ_TAMAMLAMA_ISTEGI' }, 400, istek);
    }

    const { data: site, error: siteHata } = await supabase
      .from('hediye_siteleri')
      .select('id, site_kodu, durum, yayinlama_anahtari_ozeti')
      .eq('site_kodu', siteKodu)
      .eq('durum', 'hazirlaniyor')
      .single();

    if (
      siteHata ||
      !site ||
      site.durum !== 'hazirlaniyor' ||
      !site.yayinlama_anahtari_ozeti
    ) {
      return jsonYanit({ hataKodu: 'SITE_BULUNAMADI' }, 404, istek);
    }

    const gelenAnahtarOzeti = await sha256Hex(yayinlamaAnahtari);
    if (!zamanSabitEsitMi(gelenAnahtarOzeti, site.yayinlama_anahtari_ozeti)) {
      return jsonYanit({ hataKodu: 'YETKISIZ_TAMAMLAMA' }, 403, istek);
    }

    const { data: medyalar, error: medyaSorguHata } = await supabase
      .from('hediye_medyalari')
      .select('id, tur, dosya_yolu, mime_turu, boyut')
      .eq('site_id', site.id);

    if (medyaSorguHata) {
      return jsonYanit({ hataKodu: 'DEPOLAMA_DOGRULAMA_HATASI' }, 500, istek);
    }

    if (!medyalar || medyalar.length === 0) {
      return jsonYanit({ hataKodu: 'EKSIK_MEDYA_DOSYASI' }, 400, istek);
    }

    const { data: depoDosyalari, error: listeHata } = await supabase.storage
      .from(BUCKET_ADI)
      .list(`siteler/${site.id}`, { limit: 100 });

    if (listeHata || !Array.isArray(depoDosyalari)) {
      return jsonYanit({ hataKodu: 'DEPOLAMA_DOGRULAMA_HATASI' }, 500, istek);
    }

    const dogrulama = depoMedyalariniDogrula(medyalar, depoDosyalari);
    if (!dogrulama.gecerli) {
      return jsonYanit({ hataKodu: dogrulama.hataKodu }, 400, istek);
    }

    const { data: guncellenenSite, error: guncelleHata } = await supabase
      .from('hediye_siteleri')
      .update({
        durum: 'yayinda',
        yayinlanma_tarihi: new Date().toISOString(),
        yayinlama_anahtari_ozeti: null,
      })
      .eq('id', site.id)
      .eq('durum', 'hazirlaniyor')
      .select('id')
      .maybeSingle();

    if (guncelleHata) {
      return jsonYanit({ hataKodu: 'YAYINLAMA_HATASI' }, 500, istek);
    }

    if (!guncellenenSite) {
      return jsonYanit({ hataKodu: 'SITE_BULUNAMADI' }, 404, istek);
    }

    return jsonYanit(
      {
        siteKodu: site.site_kodu,
        durum: 'yayinda',
      },
      200,
      istek
    );
  }

  return jsonYanit({ hataKodu: 'GECERSIZ_ISLEM' }, 400, istek);
}
