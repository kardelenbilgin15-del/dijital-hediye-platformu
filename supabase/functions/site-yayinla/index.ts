import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  corsBasliklariGetir,
  DESTEKLENEN_GORSEL_MIMELERI,
  DESTEKLENEN_VIDEO_MIMELERI,
  dosyaUzantisiAl,
  ekBolumleriTemizle,
  GECERLI_OZEL_GUNLER,
  GECERLI_TEMALAR,
  jsonYanit,
  kisiselBilgileriTemizle,
  MAKS_FOTOGRAF_BOYUTU,
  MAKS_FOTOGRAF_SAYISI,
  MAKS_SIFRE_UZUNLUGU,
  MAKS_TOPLAM_MEDYA_BOYUTU,
  MAKS_VIDEO_BOYUTU,
  MAKS_VIDEO_SAYISI,
  MIN_SIFRE_UZUNLUGU,
  rastgeleAnahtarUret,
  sha256Hex,
  sifreOzetle,
  siteKoduNormalizeEt,
  siteKoduUret,
  zamanSabitEsitMi,
} from '../_shared/guvenlik.ts';

const BUCKET_ADI = 'hediye-medyalari';

interface MedyaGirdisi {
  tur: 'fotograf' | 'video';
  dosyaAdi: string;
  mimeTuru: string;
  boyut: number;
  sira: number;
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
    const mimeTuru =
      typeof kayit.mimeTuru === 'string' ? kayit.mimeTuru.trim().toLowerCase() : '';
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

    ogeler.push({ tur, dosyaAdi, mimeTuru, boyut, sira });
  }

  return { gecerli: true, ogeler };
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

  const islem = govde.islem;

  // =========================================================================
  // 1. AŞAMA: YAYINLAMAYI BAŞLAT (Kayıt oluştur, şifre hashle, Signed Upload URL üret)
  // =========================================================================
  if (islem === 'baslat') {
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

    const kisiselBilgiler = kisiselBilgileriTemizle(govde.kisiselBilgiler);
    const ekBolumler = ekBolumleriTemizle(govde.ekBolumler);

    const { ozetHex: sifreOzeti, tuzHex: sifreTuzu } = await sifreOzetle(sifre);
    const yayinlamaAnahtari = rastgeleAnahtarUret(24);
    const yayinlamaAnahtariOzeti = await sha256Hex(yayinlamaAnahtari);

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
          sifre_ozeti: sifreOzeti,
          sifre_tuzu: sifreTuzu,
          yayinlama_anahtari_ozeti: yayinlamaAnahtariOzeti,
          durum: medyaKontrol.ogeler.length === 0 ? 'yayinda' : 'hazirlaniyor',
          yayinlanma_tarihi:
            medyaKontrol.ogeler.length === 0 ? new Date().toISOString() : null,
        })
        .select('id, site_kodu')
        .single();

      if (!error && data) {
        olusturulanSite = data;
        break;
      }

      // Benzersizlik çakışması (23505) dışında bir hata ise dur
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

    if (medyaKontrol.ogeler.length > 0) {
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
        yayinlamaAnahtari:
          medyaKontrol.ogeler.length === 0 ? null : yayinlamaAnahtari,
        durum: medyaKontrol.ogeler.length === 0 ? 'yayinda' : 'hazirlaniyor',
        yuklemeler,
      },
      201,
      istek
    );
  }

  // =========================================================================
  // 2. AŞAMA: MEDYA YÜKLEMELERİNİ DOĞRULA VE SİTEYİ YAYINA AL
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
      .single();

    if (siteHata || !site || !site.yayinlama_anahtari_ozeti) {
      return jsonYanit({ hataKodu: 'SITE_BULUNAMADI' }, 404, istek);
    }

    const gelenAnahtarOzeti = await sha256Hex(yayinlamaAnahtari);
    if (!zamanSabitEsitMi(gelenAnahtarOzeti, site.yayinlama_anahtari_ozeti)) {
      return jsonYanit({ hataKodu: 'YETKISIZ_TAMAMLAMA' }, 403, istek);
    }

    const { data: medyalar } = await supabase
      .from('hediye_medyalari')
      .select('dosya_yolu')
      .eq('site_id', site.id);

    if (medyalar && medyalar.length > 0) {
      const { data: depoDosyalari, error: listeHata } = await supabase.storage
        .from(BUCKET_ADI)
        .list(`siteler/${site.id}`, { limit: 100 });

      if (listeHata) {
        return jsonYanit({ hataKodu: 'DEPOLAMA_DOGRULAMA_HATASI' }, 500, istek);
      }

      const mevcutAdlar = new Set((depoDosyalari || []).map((d) => d.name));
      const eksikVarMi = medyalar.some((m) => {
        const dosyaAdi = m.dosya_yolu.split('/').pop() || '';
        return !mevcutAdlar.has(dosyaAdi);
      });

      if (eksikVarMi) {
        return jsonYanit({ hataKodu: 'EKSIK_MEDYA_DOSYASI' }, 400, istek);
      }
    }

    const { error: guncelleHata } = await supabase
      .from('hediye_siteleri')
      .update({
        durum: 'yayinda',
        yayinlanma_tarihi: new Date().toISOString(),
        yayinlama_anahtari_ozeti: null,
      })
      .eq('id', site.id);

    if (guncelleHata) {
      return jsonYanit({ hataKodu: 'YAYINLAMA_HATASI' }, 500, istek);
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
});
