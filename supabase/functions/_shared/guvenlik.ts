export const GECERLI_OZEL_GUNLER = new Set([
  'dogumGunu',
  'yildonumu',
  'sevgililerGunu',
  'annelerGunu',
  'babalarGunu',
  'arkadaslik',
  'mezuniyet',
  'yeniIsBasari',
  'tesekkur',
  'sanaOzel',
]);

export const GECERLI_TEMALAR = new Set([
  'minimalist',
  'vintage',
  'romantik',
  'glamour',
  'editorial',
  'eglenceli',
]);

export const DESTEKLENEN_GORSEL_MIMELERI = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const DESTEKLENEN_VIDEO_MIMELERI = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export const MAKS_FOTOGRAF_BOYUTU = 10 * 1024 * 1024; // 10 MB
export const MAKS_VIDEO_BOYUTU = 50 * 1024 * 1024; // 50 MB (Supabase Free Plan sınırı)
export const MAKS_FOTOGRAF_SAYISI = 20;
export const MAKS_VIDEO_SAYISI = 3;
export const MAKS_TOPLAM_MEDYA_BOYUTU = 120 * 1024 * 1024; // Site başı 120 MB üst sınır

export const MIN_SIFRE_UZUNLUGU = 6;
export const MAKS_SIFRE_UZUNLUGU = 128;

const KOD_ALFABESI = '23456789abcdefghjkmnpqrstuvwxyz';
const PBKDF2_ITERASYON = 120_000;

function izinliOriginleriAl(): Set<string> {
  const ham =
    (typeof Deno !== 'undefined' && Deno.env.get('ALLOWED_ORIGIN')) || '';
  return new Set(
    ham
      .split(',')
      .map((deger) => deger.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );
}

export function corsBasliklariGetir(istek?: Request): Record<string, string> {
  const izinliOriginler = izinliOriginleriAl();
  const istekOrigin = istek?.headers.get('origin')?.trim() || '';
  const normalOrigin = istekOrigin.replace(/\/+$/, '');

  const basliklar: Record<string, string> = {
    'Access-Control-Allow-Headers':
      'apikey, content-type, x-client-info, authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };

  if (istekOrigin && izinliOriginler.has(normalOrigin)) {
    basliklar['Access-Control-Allow-Origin'] = istekOrigin;
  }

  return basliklar;
}

export function jsonYanit(
  govde: unknown,
  durum = 200,
  istek?: Request
): Response {
  return new Response(JSON.stringify(govde), {
    status: durum,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsBasliklariGetir(istek),
    },
  });
}

/**
 * Edge Function ortamından Supabase URL ve sunucu anahtarını çözer.
 * SUPABASE_SECRET_KEYS tanımlıysa mutlaka geçerli bir JSON nesnesi ve dolu bir `default`
 * anahtarı içermelidir; aksi durumda fallback yapılmadan null döner.
 * Yalnızca SUPABASE_SECRET_KEYS hiç tanımlı değilse geçiş dönemi için
 * SUPABASE_SERVICE_ROLE_KEY fallback olarak kullanılır.
 */
export function supabaseSunucuYapilandirmasiAl(
  ortamOku: (anahtar: string) => string | undefined = (anahtar) =>
    typeof Deno !== 'undefined' ? Deno.env.get(anahtar) : undefined
): { url: string; key: string } | null {
  const url = (ortamOku('SUPABASE_URL') || '').trim();
  if (!url) return null;

  const hamSecretKeys = ortamOku('SUPABASE_SECRET_KEYS');
  if (hamSecretKeys !== undefined) {
    if (typeof hamSecretKeys !== 'string' || hamSecretKeys.trim() === '') {
      return null;
    }

    let cozulmus: unknown;
    try {
      cozulmus = JSON.parse(hamSecretKeys);
    } catch {
      return null;
    }

    if (
      typeof cozulmus !== 'object' ||
      cozulmus === null ||
      Array.isArray(cozulmus)
    ) {
      return null;
    }

    const varsayilanAnahtar = (cozulmus as Record<string, unknown>).default;
    if (
      typeof varsayilanAnahtar === 'string' &&
      varsayilanAnahtar.trim() !== ''
    ) {
      return { url, key: varsayilanAnahtar.trim() };
    }

    return null;
  }

  const legacyKey = (ortamOku('SUPABASE_SERVICE_ROLE_KEY') || '').trim();
  if (legacyKey) {
    return { url, key: legacyKey };
  }

  return null;
}

function baytlariHexYap(baytlar: Uint8Array): string {
  return Array.from(baytlar, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexBaytlaraCevir(hex: string): Uint8Array {
  const uzunluk = Math.floor(hex.length / 2);
  const cikti = new Uint8Array(uzunluk);
  for (let i = 0; i < uzunluk; i++) {
    cikti[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return cikti;
}

export function zamanSabitEsitMi(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let fark = 0;
  for (let i = 0; i < a.length; i++) {
    fark |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return fark === 0;
}

/**
 * Kriptografik olarak güvenli, tahmin edilmesi zor 12 karakterlik site kodu üretir (xxxx-xxxx-xxxx).
 */
export function siteKoduUret(): string {
  const rastgele = new Uint8Array(12);
  crypto.getRandomValues(rastgele);
  let ham = '';
  for (let i = 0; i < 12; i++) {
    ham += KOD_ALFABESI[rastgele[i] % KOD_ALFABESI.length];
  }
  return `${ham.slice(0, 4)}-${ham.slice(4, 8)}-${ham.slice(8, 12)}`;
}

/**
 * Kullanıcı girişini standart xxxx-xxxx-xxxx biçimine getirir; geçersizse null döner.
 */
export function siteKoduNormalizeEt(girdi: unknown): string | null {
  if (typeof girdi !== 'string') return null;
  const temiz = girdi.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (temiz.length !== 12) return null;
  return `${temiz.slice(0, 4)}-${temiz.slice(4, 8)}-${temiz.slice(8, 12)}`;
}

export function rastgeleAnahtarUret(baytSayisi = 24): string {
  const baytlar = new Uint8Array(baytSayisi);
  crypto.getRandomValues(baytlar);
  return baytlariHexYap(baytlar);
}

export async function sha256Hex(metin: string): Promise<string> {
  const veri = new TextEncoder().encode(metin);
  const ozet = await crypto.subtle.digest('SHA-256', veri);
  return baytlariHexYap(new Uint8Array(ozet));
}

/**
 * PBKDF2-SHA256 ile tuzlanmış güvenli şifre özeti üretir.
 */
export async function sifreOzetle(
  sifre: string,
  mevcutTuzHex?: string
): Promise<{ ozetHex: string; tuzHex: string }> {
  const tuzBaytlari = mevcutTuzHex
    ? hexBaytlaraCevir(mevcutTuzHex)
    : crypto.getRandomValues(new Uint8Array(16));

  const temelAnahtar = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(sifre),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const turetilen = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: tuzBaytlari,
      iterations: PBKDF2_ITERASYON,
      hash: 'SHA-256',
    },
    temelAnahtar,
    256
  );

  return {
    ozetHex: baytlariHexYap(new Uint8Array(turetilen)),
    tuzHex: baytlariHexYap(tuzBaytlari),
  };
}

export async function sifreDogrula(
  sifre: string,
  beklenenOzetHex: string,
  tuzHex: string
): Promise<boolean> {
  const { ozetHex } = await sifreOzetle(sifre, tuzHex);
  return zamanSabitEsitMi(ozetHex, beklenenOzetHex);
}

export const GUVENILIR_IP_YOK_FALLBACK = 'guvenilir-ip-yok';

export function ipAdresiNormalizeEt(deger: unknown): string | null {
  if (typeof deger !== 'string') return null;
  const temiz = deger.trim().toLowerCase();
  if (!temiz || temiz.length > 64) return null;

  const ipv4Eslesme = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(temiz);
  if (ipv4Eslesme) {
    const oktetler = ipv4Eslesme.slice(1, 5);
    const gecerliMi = oktetler.every((oktet) => {
      const sayi = Number(oktet);
      return sayi >= 0 && sayi <= 255 && String(sayi) === oktet;
    });
    return gecerliMi ? oktetler.join('.') : null;
  }

  if (temiz.includes(':')) {
    try {
      const url = new URL(`http://[${temiz}]`);
      if (url.hostname.startsWith('[') && url.hostname.endsWith(']')) {
        return url.hostname.slice(1, -1);
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Supabase gateway (Cloudflare / Kong) tarafından sağlanan güvenilir IP başlıklarını okur.
 * İstemci tarafından kolayca taklit edilebilen X-Forwarded-For başlığını kesinlikle kullanmaz.
 * Güvenilir IP belirlenemezse tahmin yürütmez; sabit fail-closed fallback döner.
 */
export function guvenilirIpBilgisiAl(istek: Request): {
  ip: string;
  kaynak: 'cf-connecting-ip' | 'x-real-ip' | 'fallback';
  guvenilirMi: boolean;
} {
  const adayBasliklar = ['cf-connecting-ip', 'x-real-ip'] as const;

  for (const baslik of adayBasliklar) {
    const normalIp = ipAdresiNormalizeEt(istek.headers.get(baslik));
    if (normalIp) {
      return {
        ip: normalIp,
        kaynak: baslik,
        guvenilirMi: true,
      };
    }
  }

  return {
    ip: GUVENILIR_IP_YOK_FALLBACK,
    kaynak: 'fallback',
    guvenilirMi: false,
  };
}

export function istemciIpAl(istek: Request): string {
  return guvenilirIpBilgisiAl(istek).ip;
}

export function kisiselBilgileriTemizle(ham: unknown): Record<string, string> {
  const kaynak = typeof ham === 'object' && ham !== null ? (ham as Record<string, unknown>) : {};
  const kes = (deger: unknown, maks: number) =>
    typeof deger === 'string' ? deger.trim().slice(0, maks) : '';

  return {
    aliciAdi: kes(kaynak.aliciAdi, 60),
    hazirlayanAdi: kes(kaynak.hazirlayanAdi, 60),
    siteBasligi: kes(kaynak.siteBasligi, 90),
    mesaj: kes(kaynak.mesaj, 10_000),
    ozelTarih: kes(kaynak.ozelTarih, 20),
    kisaAciklama: kes(kaynak.kisaAciklama, 140),
  };
}

export function ekBolumleriTemizle(
  ham: unknown
): Array<{ id: string; baslik: string; icerik: string }> {
  if (!Array.isArray(ham)) return [];
  return ham
    .slice(0, 15)
    .map((oge, indeks) => {
      const kayit =
        typeof oge === 'object' && oge !== null
          ? (oge as Record<string, unknown>)
          : {};
      return {
        id:
          typeof kayit.id === 'string' && kayit.id.trim()
            ? kayit.id.trim().slice(0, 64)
            : `bolum-${indeks + 1}`,
        baslik:
          typeof kayit.baslik === 'string' ? kayit.baslik.trim().slice(0, 80) : '',
        icerik:
          typeof kayit.icerik === 'string'
            ? kayit.icerik.trim().slice(0, 5_000)
            : '',
      };
    })
    .filter((b) => b.baslik || b.icerik);
}

export function dosyaUzantisiAl(dosyaAdi: string, mimeTuru: string): string {
  const mimeHaritasi: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
  };
  if (mimeHaritasi[mimeTuru]) return mimeHaritasi[mimeTuru];
  const eslesme = /\.([a-z0-9]{2,5})$/i.exec(dosyaAdi);
  return eslesme ? eslesme[1].toLowerCase() : 'bin';
}

const IZINLI_KADRAJ_ORANLARI = new Set([
  'otomatik',
  '4/3',
  '16/9',
  '4/5',
  '1/1',
  '3/4',
  '3/2',
  '2/3',
  '4/1',
]);

function kadrajSayisiSinirla(
  deger: unknown,
  min: number,
  maks: number,
  varsayilan: number
): number {
  if (typeof deger !== 'number' || !Number.isFinite(deger)) {
    return varsayilan;
  }
  return Math.min(maks, Math.max(min, Math.round(deger * 100) / 100));
}

export function fotografKadrajTemizle(
  ham: unknown
): { odakX: number; odakY: number; yakinlastirma: number; oran: string } | null {
  if (typeof ham !== 'object' || ham === null || Array.isArray(ham)) {
    return null;
  }
  const kayit = ham as Record<string, unknown>;
  const odakX = kadrajSayisiSinirla(kayit.odakX, 0, 100, 50);
  const odakY = kadrajSayisiSinirla(kayit.odakY, 0, 100, 50);
  const yakinlastirma = kadrajSayisiSinirla(kayit.yakinlastirma, 1, 3, 1);
  const oran =
    typeof kayit.oran === 'string' && IZINLI_KADRAJ_ORANLARI.has(kayit.oran)
      ? kayit.oran
      : 'otomatik';

  if (
    odakX === 50 &&
    odakY === 50 &&
    yakinlastirma === 1 &&
    oran === 'otomatik'
  ) {
    return null;
  }

  return { odakX, odakY, yakinlastirma, oran };
}

export function medyaKadrajTemizle(
  ham: unknown
): { odakX: number; odakY: number; yakinlastirma: number; oran: string } | null {
  return fotografKadrajTemizle(ham);
}

const SLOT_ID_DESENI = /^[a-z0-9_]{2,48}$/;

export function slotIdTemizle(ham: unknown): string | null {
  if (typeof ham !== 'string') return null;
  const temiz = ham.trim();
  return SLOT_ID_DESENI.test(temiz) ? temiz : null;
}

export function slotMetinleriTemizle(
  ham: unknown
): Record<string, string> | null {
  if (typeof ham !== 'object' || ham === null || Array.isArray(ham)) {
    return null;
  }
  const sonuc: Record<string, string> = {};
  for (const [anahtar, deger] of Object.entries(ham as Record<string, unknown>)) {
    const temizAnahtar = slotIdTemizle(anahtar);
    if (!temizAnahtar || typeof deger !== 'string') continue;
    const temizDeger = deger.trim().slice(0, 10_000);
    if (temizDeger) {
      sonuc[temizAnahtar] = temizDeger;
    }
  }
  return sonuc;
}
