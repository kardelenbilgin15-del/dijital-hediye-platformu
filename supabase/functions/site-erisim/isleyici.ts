import {
  corsBasliklariGetir,
  guvenilirIpBilgisiAl,
  jsonYanit,
  MAKS_SIFRE_UZUNLUGU,
  medyaKadrajTemizle,
  sha256Hex,
  sifreDogrula,
  sifreOzetle,
  siteKoduNormalizeEt,
  slotIdTemizle,
  slotMetinleriTemizle,
} from '../_shared/guvenlik.ts';

export const BUCKET_ADI = 'hediye-medyalari';
export const MAKS_HATALI_DENEME = 5;
export const PENCERE_SURESI_SN = 15 * 60; // 15 dakika
export const KILIT_SURESI_SN = 15 * 60; // 15 dakika kilit
export const IMZALI_URL_SURESI_SN = 3600; // 1 saat

export interface SiteErisimBagimliliklari {
  supabase: {
    rpc: (
      fn: string,
      params?: Record<string, unknown>
    ) => Promise<{ data: unknown; error: { message?: string } | null }>;
    from: (tablo: string) => any;
    storage: {
      from: (bucket: string) => {
        createSignedUrls: (
          yollar: string[],
          sureSn: number
        ) => Promise<{
          data: Array<{ path?: string | null; signedUrl?: string | null }> | null;
          error: unknown;
        }>;
      };
    };
  };
}

export async function siteErisimIstegiIsle(
  istek: Request,
  { supabase }: SiteErisimBagimliliklari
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

  const siteKodu = siteKoduNormalizeEt(govde.siteKodu);
  const sifre = typeof govde.sifre === 'string' ? govde.sifre : '';

  if (!siteKodu || !sifre || sifre.length > MAKS_SIFRE_UZUNLUGU) {
    return jsonYanit({ hataKodu: 'GECERSIZ_ERISIM' }, 400, istek);
  }

  const { ip } = guvenilirIpBilgisiAl(istek);
  const denemeAnahtari = await sha256Hex(`${siteKodu}:${ip}`);

  // 1. Veritabanı seviyesinde atomik deneme rezervasyonu ve kilit kontrolü
  const { data: rezervasyonVerisi, error: rezervasyonHata } = await supabase.rpc(
    'erisim_denemesi_rezerve_et',
    {
      p_anahtar: denemeAnahtari,
      p_maks_deneme: MAKS_HATALI_DENEME,
      p_pencere_saniye: PENCERE_SURESI_SN,
      p_kilit_saniye: KILIT_SURESI_SN,
    }
  );

  const rezervasyon = (
    Array.isArray(rezervasyonVerisi) ? rezervasyonVerisi[0] : rezervasyonVerisi
  ) as
    | {
        izinli_mi?: boolean;
        kilitlendi_mi?: boolean;
        kalan_saniye?: number;
        kalan_deneme?: number;
      }
    | null
    | undefined;

  if (
    rezervasyonHata ||
    !rezervasyon ||
    typeof rezervasyon.izinli_mi !== 'boolean'
  ) {
    return jsonYanit({ hataKodu: 'HIZ_SINIRI_DOGRULAMA_HATASI' }, 500, istek);
  }

  if (!rezervasyon.izinli_mi) {
    return jsonYanit(
      {
        hataKodu: 'COK_FAZLA_DENEME',
        kalanSaniye: Math.max(1, Number(rezervasyon.kalan_saniye) || KILIT_SURESI_SN),
      },
      429,
      istek
    );
  }

  // 2. Siteyi getir (yalnızca yayında olanlar)
  const { data: site } = await supabase
    .from('hediye_siteleri')
    .select(
      'id, site_kodu, ozel_gun, tasarim_temasi, kisisel_bilgiler, ek_bolumler, sablon_id, sablon_surumu, slot_metinleri, sifre_ozeti, sifre_tuzu, yayinlanma_tarihi'
    )
    .eq('site_kodu', siteKodu)
    .eq('durum', 'yayinda')
    .maybeSingle();

  if (!site) {
    // Zamanlama saldırılarını önlemek için sahte özet hesaplaması çalıştır
    await sifreOzetle(sifre);
    if (rezervasyon.kilitlendi_mi) {
      return jsonYanit(
        {
          hataKodu: 'COK_FAZLA_DENEME',
          kalanSaniye: Math.max(1, Number(rezervasyon.kalan_saniye) || KILIT_SURESI_SN),
        },
        429,
        istek
      );
    }
    return jsonYanit(
      {
        hataKodu: 'GECERSIZ_ERISIM',
        kalanDeneme: Math.max(0, Number(rezervasyon.kalan_deneme) || 0),
      },
      401,
      istek
    );
  }

  // 3. Şifreyi doğrula
  const sifreGecerliMi = await sifreDogrula(
    sifre,
    site.sifre_ozeti,
    site.sifre_tuzu
  );

  if (!sifreGecerliMi) {
    if (rezervasyon.kilitlendi_mi) {
      return jsonYanit(
        {
          hataKodu: 'COK_FAZLA_DENEME',
          kalanSaniye: Math.max(1, Number(rezervasyon.kalan_saniye) || KILIT_SURESI_SN),
        },
        429,
        istek
      );
    }
    return jsonYanit(
      {
        hataKodu: 'GECERSIZ_ERISIM',
        kalanDeneme: Math.max(0, Number(rezervasyon.kalan_deneme) || 0),
      },
      401,
      istek
    );
  }

  // 4. Başarılı girişte hatalı deneme kaydını temizle
  await supabase.from('erisim_denemeleri').delete().eq('anahtar', denemeAnahtari);

  // 5. Medya kayıtlarını al ve Private Bucket'tan süreli Signed URL üret
  const { data: medyalar } = await supabase
    .from('hediye_medyalari')
    .select('id, tur, dosya_yolu, dosya_adi, boyut, sira, kadraj, slot_id')
    .eq('site_id', site.id)
    .order('sira', { ascending: true });

  const fotograflar: Array<{
    id: string;
    ad: string;
    boyut: number;
    onizlemeUrl: string;
    slotId: string | null;
    kadraj: {
      odakX: number;
      odakY: number;
      yakinlastirma: number;
      oran: string;
    } | null;
  }> = [];
  const videolar: Array<{
    id: string;
    ad: string;
    boyut: number;
    onizlemeUrl: string;
    slotId: string | null;
    kadraj: {
      odakX: number;
      odakY: number;
      yakinlastirma: number;
      oran: string;
    } | null;
  }> = [];

  if (medyalar && medyalar.length > 0) {
    const yollar = medyalar.map((m: { dosya_yolu: string }) => m.dosya_yolu);
    const { data: imzaliUrller, error: imzaHata } = await supabase.storage
      .from(BUCKET_ADI)
      .createSignedUrls(yollar, IMZALI_URL_SURESI_SN);

    if (imzaHata) {
      return jsonYanit({ hataKodu: 'MEDYA_ERISIM_HATASI' }, 500, istek);
    }

    const urlHaritasi = new Map<string, string>();
    (imzaliUrller || []).forEach((u) => {
      if (u.path && u.signedUrl) {
        urlHaritasi.set(u.path, u.signedUrl);
      }
    });

    medyalar.forEach(
      (m: {
        id: string;
        tur: string;
        dosya_yolu: string;
        dosya_adi: string;
        boyut: number;
        kadraj?: unknown;
        slot_id?: unknown;
      }) => {
        const imzaliUrl = urlHaritasi.get(m.dosya_yolu);
        if (!imzaliUrl) return;
        const slotId = slotIdTemizle(m.slot_id);
        const kadraj = medyaKadrajTemizle(m.kadraj);
        if (m.tur === 'video') {
          videolar.push({
            id: m.id,
            ad: m.dosya_adi,
            boyut: m.boyut,
            onizlemeUrl: imzaliUrl,
            slotId,
            kadraj,
          });
        } else {
          fotograflar.push({
            id: m.id,
            ad: m.dosya_adi,
            boyut: m.boyut,
            onizlemeUrl: imzaliUrl,
            slotId,
            kadraj,
          });
        }
      }
    );
  }

  return jsonYanit(
    {
      site: {
        siteKodu: site.site_kodu,
        ozelGun: site.ozel_gun,
        tasarimTemasi: site.tasarim_temasi,
        kisiselBilgiler: site.kisisel_bilgiler,
        ekBolumler: site.ek_bolumler,
        sablonId:
          typeof site.sablon_id === 'string' ? site.sablon_id : null,
        sablonSurumu:
          typeof site.sablon_surumu === 'number' ? site.sablon_surumu : null,
        slotMetinleri:
          typeof site.sablon_id === 'string' && site.sablon_id
            ? slotMetinleriTemizle(site.slot_metinleri) || {}
            : null,
        yayinlanmaTarihi: site.yayinlanma_tarihi,
      },
      fotograflar,
      videolar,
    },
    200,
    istek
  );
}
