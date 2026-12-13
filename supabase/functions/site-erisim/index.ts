import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  corsBasliklariGetir,
  istemciIpAl,
  jsonYanit,
  MAKS_SIFRE_UZUNLUGU,
  sha256Hex,
  sifreDogrula,
  sifreOzetle,
  siteKoduNormalizeEt,
} from '../_shared/guvenlik.ts';

const BUCKET_ADI = 'hediye-medyalari';
const MAKS_HATALI_DENEME = 5;
const PENCERE_SURESI_MS = 15 * 60 * 1000; // 15 dakika
const KILIT_SURESI_MS = 15 * 60 * 1000; // 15 dakika kilit
const IMZALI_URL_SURESI_SN = 3600; // 1 saat

async function basarisizDenemeKaydet(
  supabase: ReturnType<typeof createClient>,
  anahtar: string,
  mevcutKayit: {
    basarisiz_sayisi: number;
    pencere_baslangici: string;
    kilit_bitis: string | null;
  } | null
): Promise<{ kilitlendiMi: boolean; kalanSaniye: number; kalanDeneme: number }> {
  const simdiMs = Date.now();
  const simdiIso = new Date(simdiMs).toISOString();

  let yeniSayac = 1;
  let yeniPencereBaslangici = simdiIso;

  if (mevcutKayit) {
    const pencereMs = new Date(mevcutKayit.pencere_baslangici).getTime();
    if (simdiMs - pencereMs < PENCERE_SURESI_MS) {
      yeniSayac = mevcutKayit.basarisiz_sayisi + 1;
      yeniPencereBaslangici = mevcutKayit.pencere_baslangici;
    }
  }

  const kilitlendiMi = yeniSayac >= MAKS_HATALI_DENEME;
  const kilitBitis = kilitlendiMi
    ? new Date(simdiMs + KILIT_SURESI_MS).toISOString()
    : null;

  await supabase.from('erisim_denemeleri').upsert(
    {
      anahtar,
      basarisiz_sayisi: yeniSayac,
      pencere_baslangici: yeniPencereBaslangici,
      kilit_bitis: kilitBitis,
      guncellenme_tarihi: simdiIso,
    },
    { onConflict: 'anahtar' }
  );

  return {
    kilitlendiMi,
    kalanSaniye: kilitlendiMi ? Math.ceil(KILIT_SURESI_MS / 1000) : 0,
    kalanDeneme: Math.max(0, MAKS_HATALI_DENEME - yeniSayac),
  };
}

Deno.serve(async (istek) => {
  if (istek.method === 'OPTIONS') {
    return new Response('ok', { headers: corsBasliklariGetir(istek) });
  }

  if (istek.method !== 'POST') {
    return jsonYanit({ hataKodu: 'YONTEM_IZIN_YOK' }, 405, istek);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonYanit({ hataKodu: 'SUNUCU_YAPILANDIRMA_HATASI' }, 500, istek);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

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

  const istemciIp = istemciIpAl(istek);
  const denemeAnahtari = await sha256Hex(`${siteKodu}:${istemciIp}`);

  // 1. Hız sınırlaması kontrolü
  const { data: denemeKaydi } = await supabase
    .from('erisim_denemeleri')
    .select('basarisiz_sayisi, pencere_baslangici, kilit_bitis')
    .eq('anahtar', denemeAnahtari)
    .maybeSingle();

  if (denemeKaydi?.kilit_bitis) {
    const kilitBitisMs = new Date(denemeKaydi.kilit_bitis).getTime();
    const kalanMs = kilitBitisMs - Date.now();
    if (kalanMs > 0) {
      return jsonYanit(
        {
          hataKodu: 'COK_FAZLA_DENEME',
          kalanSaniye: Math.ceil(kalanMs / 1000),
        },
        429,
        istek
      );
    }
  }

  // 2. Siteyi getir (yalnızca yayında olanlar)
  const { data: site } = await supabase
    .from('hediye_siteleri')
    .select(
      'id, site_kodu, ozel_gun, tasarim_temasi, kisisel_bilgiler, ek_bolumler, sifre_ozeti, sifre_tuzu, yayinlanma_tarihi'
    )
    .eq('site_kodu', siteKodu)
    .eq('durum', 'yayinda')
    .maybeSingle();

  if (!site) {
    // Zamanlama saldırılarını önlemek için sahte özet hesaplaması çalıştır
    await sifreOzetle(sifre);
    const sonuc = await basarisizDenemeKaydet(supabase, denemeAnahtari, denemeKaydi);
    if (sonuc.kilitlendiMi) {
      return jsonYanit(
        {
          hataKodu: 'COK_FAZLA_DENEME',
          kalanSaniye: sonuc.kalanSaniye,
        },
        429,
        istek
      );
    }
    return jsonYanit(
      {
        hataKodu: 'GECERSIZ_ERISIM',
        kalanDeneme: sonuc.kalanDeneme,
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
    const sonuc = await basarisizDenemeKaydet(supabase, denemeAnahtari, denemeKaydi);
    if (sonuc.kilitlendiMi) {
      return jsonYanit(
        {
          hataKodu: 'COK_FAZLA_DENEME',
          kalanSaniye: sonuc.kalanSaniye,
        },
        429,
        istek
      );
    }
    return jsonYanit(
      {
        hataKodu: 'GECERSIZ_ERISIM',
        kalanDeneme: sonuc.kalanDeneme,
      },
      401,
      istek
    );
  }

  // 4. Başarılı girişte hatalı deneme kaydını temizle
  if (denemeKaydi) {
    await supabase.from('erisim_denemeleri').delete().eq('anahtar', denemeAnahtari);
  }

  // 5. Medya kayıtlarını al ve Private Bucket'tan süreli Signed URL üret
  const { data: medyalar } = await supabase
    .from('hediye_medyalari')
    .select('id, tur, dosya_yolu, dosya_adi, boyut, sira')
    .eq('site_id', site.id)
    .order('sira', { ascending: true });

  const fotograflar: Array<{
    id: string;
    ad: string;
    boyut: number;
    onizlemeUrl: string;
  }> = [];
  const videolar: Array<{
    id: string;
    ad: string;
    boyut: number;
    onizlemeUrl: string;
  }> = [];

  if (medyalar && medyalar.length > 0) {
    const yollar = medyalar.map((m) => m.dosya_yolu);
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

    medyalar.forEach((m) => {
      const imzaliUrl = urlHaritasi.get(m.dosya_yolu);
      if (!imzaliUrl) return;
      const oge = {
        id: m.id,
        ad: m.dosya_adi,
        boyut: m.boyut,
        onizlemeUrl: imzaliUrl,
      };
      if (m.tur === 'video') {
        videolar.push(oge);
      } else {
        fotograflar.push(oge);
      }
    });
  }

  return jsonYanit(
    {
      site: {
        siteKodu: site.site_kodu,
        ozelGun: site.ozel_gun,
        tasarimTemasi: site.tasarim_temasi,
        kisiselBilgiler: site.kisisel_bilgiler,
        ekBolumler: site.ek_bolumler,
        yayinlanmaTarihi: site.yayinlanma_tarihi,
      },
      fotograflar,
      videolar,
    },
    200,
    istek
  );
});
