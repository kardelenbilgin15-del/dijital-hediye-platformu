# Proje Teslim ve Devir Notu — Dijital Hediye Platformu

> **Kapsam Notu:** Bu doküman, depo kökündeki mevcut kaynak kod, testler, veritabanı geçişleri (migrations) ve Supabase Edge Function yapısını yansıtmaktadır.

---

## 1. Projenin Amacı ve Genel İşleyişi

**Dijital Hediye Platformu**, kullanıcıların sevdikleri için özel günlere yönelik kişiselleştirilmiş, şablon tabanlı ve şifre korumalı dijital hediye web siteleri hazırlamasını ve paylaşmasını sağlayan çift dilli (Türkçe / İngilizce) bir web uygulamasıdır.

Bu platform serbest bir sayfa tasarlayıcı değil, **hazır şablon-slot güdümlü** bir deneyimdir: kullanıcı yalnızca seçtiği özel gün ve görsel temaya karşılık gelen şablonun istediği metin, fotoğraf ve video içeriklerini sağlar; yerleşim, tipografi, renkler ve oranlar seçilen şablon/tema tarafından belirlenir.

**Uçtan Uca Kullanıcı Akışı:**
1. **Ana Sayfa (`/`):** Tanıtım, özel günler/temalar vitrini ve `OzelSayfaGirisBolumu` üzerinden `siteKodu` + şifre ile doğrudan hediye açma girişi (`siteErisimDogrula`).
2. **Adım 01 — Özel Gün Seçimi (`/olustur`):** 10 özel gün kategorisinden seçim (`?gun=...` sorgu parametresi destekli).
3. **Adım 02 — Tasarım Teması Seçimi (`/olustur`):** 6 görsel temadan seçim (`minimalist`, `vintage`, `romantik`, `glamour`, `editorial`, `eglenceli`; canlı maket ve tam ekran önizleme modalı).
4. **Adım 03 — Kişisel İçerik (`/olustur/icerik`):** Seçilen `(ozelGun, tasarimTemasi)` çiftinin çözdüğü şablona göre dinamik metin/tarih/şiir alanları (`SablonIcerikFormu`) ve fotoğraf/video slot yükleyicisi (`SablonMedyaSlotAlani`), fotoğraf ve video kadraj düzenleme modalı (`FotografKadrajModal`), toplu fotoğraf yüklemede boş slotlara otomatik atama ve sağ panelde gerçek tema canlı önizlemesi (`CanliSiteOnizleme` → `KisiselWebSitesi`). Zorunlu slotlar eksikse sonraki adıma geçiş engellenir.
5. **Son Önizleme (`/olustur/onizleme`):** Editör arayüzünden arındırılmış tam sayfa `KisiselWebSitesi` önizlemesi ve TR/EN dil geçişi.
6. **Adım 04 — Şifre & Gizlilik (`/olustur/guvenlik`):** 6–128 karakterli şifre ve şifre tekrarı doğrulaması (`sifreDogrulama.js`; yalnızca React belleğinde tutulur) ve aktif şablona özgü medya özeti.
7. **Adım 05 — Yayınla & Paylaş (`/olustur/yayinla`):** `siteYayinla` servisi ile iki aşamalı (`baslat` → Signed Upload URL `PUT` → `tamamla`) yayınlama, 12 karakterli `xxxx-xxxx-xxxx` site kodu ve paylaşım bağlantısı üretimi, başarı sonrası yerel taslağın temizlenmesi.
8. **Alıcı Erişimi (`/hediye` ve `/hediye/:siteKodu`):** `AliciSayfasi` + `AliciErisimFormu` üzerinden şifre doğrulaması (`siteErisimDogrula`), süreli Signed Read URL’ler ve saklı `sablonId` / `sablonSurumu` bilgisine göre hedef şablonun (veya `sablonId === null` eski kayıtlar için eski düzenin) render edilmesi.

---

## 2. Teknoloji Yığını ve Uygulama Mimarisi

- **Çekirdek:** React `^19.0.0`, React DOM `^19.0.0`, React Router DOM `^7.1.0`.
- **Derleme Aracı:** Vite `^6.0.0`, `@vitejs/plugin-react` `^4.3.4` (`type: "module"`).
- **Stil & Tipografi:** Saf CSS + CSS Custom Properties (`src/stiller/degiskenler.css`) ve `index.html` üzerinden yüklenen Google Fonts (`Cormorant Garamond`, `Lora`, `Pinyon Script`, `Playfair Display`, `Plus Jakarta Sans`).
- **İstemci Kalıcılığı:**
  - `localStorage`: Dil tercihi (`dijital_hediye_dil_tercihi_v1`) ve oluşturma taslağı (`dijital_hediye_olusturma_durumu_v1`: seçimler, `slotMetinleri`, uyumluluk için `kisiselBilgiler`/`ekBolumler`, eski medya bağlama kaydı `eskiMedyaBaglananSablonlar`). Şifre hiçbir tarayıcı depolamasına yazılmaz.
  - `IndexedDB`: Fotoğraf ve video `Blob`/`File` verileri, `kadraj` ve `slotId` metadata’sı (`dijital_hediye_medya_db_v1`). Eski `slotId`’siz taslak medyaları açılışta deterministik slotlara bağlanıp `IndexedDB` üzerinde kalıcılaştırılır; silme veya yenilemede kalan medyalar başka slota kaymaz.
- **Backend / Edge Altyapısı (Supabase):**
  - Frontend’de `@supabase/supabase-js` paketi kurulu **değildir**; `src/veri/yayinlamaServisi.js` doğrudan `fetch` ile Supabase Edge Functions uç noktalarına istek atar.
  - Supabase Edge Functions (Deno) tarafında `https://esm.sh/@supabase/supabase-js@2` kullanılmaktadır.
- **Çift Düzenli Yönlendirme (`src/Uygulama.jsx`):**
  - Standart sayfalar (`/`, `/gizlilik-politikasi`, `/kullanim-kosullari`, `*`) `UstMenu` ve `AltBilgi` ile sarılır.
  - Oluşturma rotaları (`/olustur`, `/olustur/icerik`, `/olustur/onizleme`, `/olustur/guvenlik`, `/olustur/yayinla`) ve alıcı rotaları (`/hediye`, `/hediye/:siteKodu`) bağımsız düzende sunulur.
- **Merkezi Marka Yapısı:** `src/veri/markaAyari.js` ve `src/bilesenler/MarkaAlani.jsx`.

---

## 3. Klasör ve Dosya Yapısı

```text
.
├── .env.example                                  # İstemci Supabase env şablonu
├── .gitignore
├── index.html                                    # Google Fonts ve #kok mount noktası
├── package.json / package-lock.json
├── vite.config.js
├── public/
│   └── favicon.svg
├── supabase/
│   ├── config.toml                               # site-yayinla ve site-erisim için verify_jwt = false
│   ├── schema.sql                                # Tam tablo şeması, RLS, revoke/grant, RPC'ler ve bucket
│   ├── migrations/
│   │   ├── 202612170001_guvenlik_ve_rate_limit.sql
│   │   ├── 202612180001_fotograf_kadraj.sql
│   │   └── 202612180002_sablon_ve_slot_sistemi.sql
│   └── functions/
│       ├── _shared/guvenlik.ts                   # PBKDF2-SHA256, IP/CORS, kod üretimi, sanitizasyon, limitler
│       ├── _shared/sablonDogrulama.ts            # Sunucu şablon & slot doğrulama kaydı
│       ├── site-yayinla/{index,isleyici}.ts      # 2 aşamalı yayınlama, Storage metadata ve slot doğrulama
│       └── site-erisim/{index,isleyici}.ts       # Atomik hız sınırlı şifre doğrulama ve Signed Read URL
├── tests/                                        # node --test ile çalışan birim/entegre testler
└── src/
    ├── baslat.jsx                                # React root giriş noktası
    ├── Uygulama.jsx                              # BrowserRouter ve rota yerleşimi
    ├── baglam/
    │   ├── DilBaglami.jsx
    │   └── OlusturmaBaglami.jsx                  # Taslak, slot state, IndexedDB senkronu ve bellek-içi şifre
    ├── ceviriler/metinler.js                     # TR / EN çeviri sözlüğü
    ├── stiller/{degiskenler,genel}.css
    ├── veri/                                     # Şablon tanımları, kadraj, tarih biçimleme, şifre & yayın yardımcıları
    ├── sayfalar/                                 # AnaSayfa, Olustur, IcerikEkleme, SonOnizleme, Guvenlik, Yayinlama, Alici, Yasal
    └── bilesenler/                               # Ortak UI, erisim/, olusturma/, icerik/, onizleme/ temaları
```

---

## 4. Öne Çıkan Mimari Özellikler

- **Şablon-Slot Mimarisi (`src/veri/sablonTanimlari.js` & `supabase/functions/_shared/sablonDogrulama.ts`):**
  - 10 özel gün × 6 tema matrisindeki 60 kombinasyonun tamamı deterministiktir (`7` açıkça tasarlanmış şablon + `53` geçici şablon; geçersiz durumlarda `yedek-evrensel-v1` istemci tarafında tanımlıdır ve sunucu tarafından yayınlamada reddedilir).
  - Ortak anlamsal slot kimlikleri (`recipient_name`, `sender_name`, `special_date`, `photo_1..photo_8`, `horizontal_video_1`, `vertical_video_1`, `personal_paragraph`, `short_message`, `poem`) tema değişimlerinde korunur; ilişkili olmayan metin slotları birbirine dönüştürülmez.
  - Eksik zorunlu slotlar gerçek önizlemede yer tutucu olarak kendi konumlarında görünür kalır (`SablonSlotAlanlari.jsx`).
- **Birleşik Fotoğraf ve Video Kadrajı (`fotografKadraj.js`, `FotografKadrajModal.jsx`, `OtomatikVideoOynatici.jsx`):**
  - Orijinal dosyalar bozulmadan odak (`odakX`, `odakY`), yakınlaştırma (`yakinlastirma`: `1`–`3`) ve oran (`otomatik`, `4/3`, `16/9`, `4/5`, `1/1`) bilgisi `kadraj` JSONB alanında saklanır.
  - Videolar tüm temalarda ortak `OtomatikVideoOynatici` bileşeni ile (`autoPlay`, `loop`, `muted`, `playsInline`) ve yalnızca özel ses aç/kapa düğmesiyle sunulur.
- **Tarih Biçimleme (`src/veri/tarihBicimleme.js`):**
  - `special_date` slotu `ozelTarihSlotunuBicimle` ile takvim taşma kontrolünden geçirilerek `tr-TR` / `en-US` biçiminde gösterilir; boş veya geçersiz girdilerde ham `YYYY-MM-DD` gösterilmez. Eski (`sablon = null`) siteler için `eskiTarihiBicimle` korunmuştur.
- **Tema Sunumu ve Eski Bileşenler:**
  - `MinimalistEditorialSite` ve `VintageEditorialSite` özel editoryal düzenleri, `KisiselWebSitesi` ise diğer temaları ve genel şablon/eski ayrımını yönetir.
  - `src/bilesenler/icerik/FotografYuklemeAlani.{jsx,css}` ve `VideoYuklemeAlani.{jsx,css}` eski serbest yükleme bileşenleri olarak projede korunmaktadır.

---

## 5. Supabase Altyapısı ve Güvenlik Kuralları

- **Tablolar (`supabase/schema.sql`):**
  - `public.hediye_siteleri`: `site_kodu`, `ozel_gun`, `tasarim_temasi`, `kisisel_bilgiler`, `ek_bolumler`, `sablon_id` (nullable), `sablon_surumu` (nullable), `slot_metinleri` (nullable `jsonb`), `sifre_ozeti`, `sifre_tuzu`, `yayinlama_anahtari_ozeti`, `durum`, tarih alanları.
  - `public.hediye_medyalari`: `site_id`, `tur` (`fotograf` | `video`), `dosya_yolu`, `mime_turu`, `boyut` (`<= 52428800`), `sira`, `kadraj` (nullable `jsonb`), `slot_id` (nullable `text`) ve `WHERE slot_id IS NOT NULL` koşullu kısmi tekil indeks (`idx_hediye_medyalari_site_slot_id`).
  - `public.erisim_denemeleri` ve `public.yayinlama_denemeleri`: SHA-256 hash anahtarlı kalıcı hız sınırlama tabloları.
- **RLS, Yetkiler ve RPC’ler:**
  - Tüm dört tabloda RLS aktiftir; `public`, `anon` ve `authenticated` yetkileri geri alınmış (`REVOKE ALL`), yalnızca `service_role` yetkilendirilmiştir.
  - `yayinlama_hiz_siniri_kontrol` (IP başına 15 dk / 10 başlatma isteği) ve `erisim_denemesi_rezerve_et` (5 hatalı denemede 15 dk kilit) `SECURITY DEFINER` + `set search_path = public, pg_temp` ile atomik çalışır.
- **Kriptografi, CORS ve Limitler:**
  - Şifreler `PBKDF2-SHA256` (`120.000` iterasyon, 16 bayt rastgele tuz) ve zaman sabit karşılaştırma ile doğrulanır.
  - Dosya sınırları: fotoğraf maks. 10 MB (en fazla 20 adet), video maks. 50 MB (en fazla 3 adet), site toplamı maks. 120 MB; Private Bucket `hediye-medyalari` (`public = false`).
  - `supabase/config.toml` dosyasında her iki Edge Function için `verify_jwt = false` tanımlıdır (`sb_publishable_...` uyumluluğu).
  - İstemcide yalnızca `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` kullanılır (`.env.example`); `SUPABASE_SECRET_KEYS` / `SUPABASE_SERVICE_ROLE_KEY` ve `ALLOWED_ORIGIN` yalnızca Supabase Edge Function ortamında saklanır.

---

## 6. Doğrulama Komutları ve Geliştirici Notları

- **Testleri Çalıştırma:**
  ```bash
  npm test
  ```
- **Production Build:**
  ```bash
  npm run build
  ```
- **Canlı Frontend Barındırma (Hosting) Notu:**
  - Uygulama `BrowserRouter` kullandığı için statik barındırma (hosting) ortamında `/olustur/*` ve `/hediye/:siteKodu` bağlantılarının doğrudan açılabilmesi adına `/* -> /index.html` (HTTP 200) SPA fallback kuralının barındırma tarafında veya hedef platform yapılandırmasında tanımlanması gerekir.
  - Üretim ortamındaki Edge Function `ALLOWED_ORIGIN` sırrı (secret), yayınlanan frontend origin’ini (sonunda `/` olmadan) içermelidir.
- **İsimlendirme Kuralı:** Kod tabanındaki tüm bileşen, yardımcı fonksiyon, CSS sınıfı ve değişken adları Türkçe isimlendirme kuralını takip eder.
