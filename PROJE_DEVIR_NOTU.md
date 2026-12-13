# Proje Teslim ve Devir Notu — Dijital Hediye Platformu

> **İnceleme Kapsamı ve Doğrulama Notu:** Bu doküman, `/Users/kardelenbilgin/dijital-hediye-platformu` dizinindeki mevcut kaynak kodların ve yapılandırma dosyalarının **salt okunur incelenmesi** sonucunda hazırlanmıştır. İnceleme sırasında hiçbir dosya değiştirilmemiş, tarayıcıda canlı arayüz testi yapılmamış ve uzak Supabase sunucusuna bağlantı/deploy kontrolü gerçekleştirilmemiştir.

---

## 1. Projenin Amacı ve Genel İşleyişi

**Dijital Hediye Platformu**, kullanıcıların sevdikleri için özel günlere yönelik kişiselleştirilmiş, şifre korumalı dijital anı/hediye web siteleri oluşturmasını ve paylaşmasını amaçlayan çift dilli (Türkçe / İngilizce) bir web uygulamasıdır.

**Hedeflenen Uçtan Uca Kullanıcı Akışı:**
1. **Tanıtım ve Giriş (`/`):** Ziyaretçi platformun çalışma mantığını, desteklenen özel günleri ve 6 tasarım temasını inceler; ister yeni hediye oluşturmaya geçer, ister kendisine iletilen site kodu ve şifreyle özel hediye sayfasına giriş yapar.
2. **Adım 01 — Özel Gün Seçimi (`/olustur`):** Kullanıcı 10 özel gün kategorisinden birini seçer.
3. **Adım 02 — Tasarım Teması Seçimi (`/olustur`):** Kullanıcı 6 görsel temadan birini canlı maket ve tam ekran modal önizlemeyle seçer.
4. **Adım 03 — Kişisel İçerik (`/olustur/icerik`):** Alıcı adı, hazırlayan adı, site başlığı, özel tarih, kısa açıklama, kişisel mektup, çoklu fotoğraf, çoklu video ve ek bölümler eklenir; sağ panelde canlı önizleme anında güncellenir.
5. **Son Önizleme (`/olustur/onizleme`):** Platform arayüzünden arındırılmış şekilde oluşturulan kişisel web sitesi tam ekran görüntülenir.
6. **Adım 04 — Şifre & Gizlilik *(henüz UI'ı yok)*:** Kullanıcı, yayınlanacak sayfa için en az 6 karakterli şifre belirler.
7. **Adım 05 — Yayınla & Paylaş *(henüz UI'ı yok)*:** Site içeriği ve medyalar Supabase üzerine yüklenir; benzersiz 12 karakterli site kodu (`xxxx-xxxx-xxxx`) ve paylaşım bağlantısı üretilir.
8. **Alıcı Erişimi *(henüz UI'ı yok)*:** Alıcı, site kodu ve şifre ile doğrulama yapıp kendisine özel hazırlanmış web sitesini görüntüler.

---

## 2. Kullanılan Teknolojiler ve Mimari

### Teknoloji Yığını
- **Çekirdek:** React `^19.0.0`, React DOM `^19.0.0`, React Router DOM `^7.1.0`
- **Derleme Aracı:** Vite `^6.0.0`, `@vitejs/plugin-react` `^4.3.4` (`type: "module"`)
- **Stil & Tipografi:** Harici CSS kütüphanesi yoktur; saf CSS + CSS Custom Properties (`src/stiller/degiskenler.css`) + Google Fonts (`Cormorant Garamond`, `Lora`, `Playfair Display`, `Plus Jakarta Sans`).
- **İstemci Kalıcılığı:**
  - `localStorage`: Dil tercihi (`dijital_hediye_dil_tercihi_v1`) ve oluşturma seçimleri/metinleri (`dijital_hediye_olusturma_durumu_v1`).
  - `IndexedDB`: Fotoğraf ve video `Blob`/`File` verileri (`dijital_hediye_medya_db_v1`).
- **Backend / Edge Altyapısı (Supabase):**
  - Frontend'de `@supabase/supabase-js` paketi kurulu **değildir**; `src/veri/yayinlamaServisi.js` doğrudan `fetch` ile Supabase Edge Functions uç noktalarına istek atar.
  - Supabase Edge Functions (Deno) tarafında `https://esm.sh/@supabase/supabase-js@2` kullanılmaktadır.

### Uygulama Mimarisi
- **Çift Düzenli Kabuk (`src/Uygulama.jsx`):**
  - Standart sayfalar (`/`, `/gizlilik-politikasi`, `/kullanim-kosullari`, `*`) `UstMenu` ve `AltBilgi` ile sarılır.
  - Oluşturma rotaları (`/olustur`, `/olustur/icerik`, `/olustur/onizleme`) `UstMenu` ve `AltBilgi` olmadan bağımsız düzende (`OlusturUstCubuk` veya `son-onizleme-cubuk` ile) çalışır.
- **Durum Yönetimi:**
  - `DilSaglayici` (`src/baglam/DilBaglami.jsx`): `tr` / `en` dil durumu ve `src/ceviriler/metinler.js` sözlüğü.
  - `OlusturmaSaglayici` (`src/baglam/OlusturmaBaglami.jsx`): Özel gün, tema, kişisel bilgiler, fotoğraflar, videolar, ek bölümler ile henüz UI'a bağlanmamış `hazirlananSifre`, `sifreTekrari` ve `yayinlananSite` state'lerini yönetir.
- **Merkezi Marka Yapısı:** `src/veri/markaAyari.js` ve `src/bilesenler/MarkaAlani.jsx`, marka adı/logosu belirlendiğinde tek noktadan güncellenecek şekilde geçici modda (`geciciMod: true`) kurgulanmıştır.

---

## 3. Klasör ve Dosya Yapısı

```text
dijital-hediye-platformu/
├── .env.example                        # İstemci Supabase env şablonu
├── .env.local                          # Yerel ortam değişkenleri (gizli tutulmalıdır)
├── .gitignore
├── index.html                          # Google Fonts ve #kok mount noktası
├── package.json / package-lock.json
├── vite.config.js
├── dist/                               # Önceden derlenmiş çıktı klasörü
├── supabase/
│   ├── config.toml                     # site-yayinla ve site-erisim için verify_jwt = false
│   ├── schema.sql                      # Tablolar, RLS, revoke yetkileri ve private bucket
│   └── functions/
│       ├── _shared/guvenlik.ts         # PBKDF2-SHA256, kod üretimi, sanitizasyon, limitler
│       ├── site-yayinla/index.ts       # 2 aşamalı yayınlama ve Signed Upload URL üretimi
│       └── site-erisim/index.ts        # Hız sınırlı şifre doğrulama ve Signed Read URL
└── src/
    ├── baslat.jsx                      # React root giriş noktası
    ├── Uygulama.jsx                    # BrowserRouter ve düzen ayrımı
    ├── baglam/
    │   ├── DilBaglami.jsx
    │   └── OlusturmaBaglami.jsx
    ├── ceviriler/
    │   └── metinler.js                 # Tüm TR / EN metinler (Adım 4-5 ve alıcı dahil)
    ├── stiller/
    │   ├── degiskenler.css             # Renk, font ve boşluk değişkenleri
    │   └── genel.css                   # Ortak kapsayıcı, buton ve erişilebilirlik stilleri
    ├── varliklar/
    │   ├── ani-defteri.jpg
    │   └── kahraman-mektup.jpg
    ├── veri/
    │   ├── markaAyari.js
    │   ├── ozelGunlerVerisi.js         # Ana sayfa için 7 özel gün
    │   ├── olusturmaVerisi.js          # Oluşturma adımı için 10 özel gün
    │   ├── tasarimTemalariVerisi.js    # 6 tasarım teması palet/tipografi tanımları
    │   ├── medyaDeposu.js              # IndexedDB CRUD yardımcıları
    │   └── yayinlamaServisi.js         # Supabase Edge Function istemci servisi (henüz bağlı değil)
    ├── sayfalar/
    │   ├── AnaSayfa.jsx
    │   ├── OlusturSayfasi.jsx + .css
    │   ├── IcerikEklemeSayfasi.jsx + .css
    │   ├── SonOnizlemeSayfasi.jsx + .css
    │   └── YasalSayfa.jsx + .css
    └── bilesenler/
        ├── UstMenu.jsx + .css
        ├── MarkaAlani.jsx + .css
        ├── KahramanBolumu.jsx + .css
        ├── NasilCalisirBolumu.jsx + .css
        ├── OzelGunlerBolumu.jsx + .css
        ├── TasarimTemalariBolumu.jsx + .css
        ├── OzelSayfaGirisBolumu.jsx + .css
        ├── AltBilgi.jsx + .css
        ├── olusturma/
        │   ├── OlusturUstCubuk.jsx + .css
        │   ├── OzelGunSecimAdimi.jsx + .css
        │   ├── OzelGunGorseli.jsx + .css
        │   ├── TemaSecimAdimi.jsx + .css
        │   ├── TemaOnizlemeMaketi.jsx + .css
        │   └── SecimOzetiAdimi.jsx + .css   # Kullanılmayan eski Aşama 2 özet bileşeni
        ├── icerik/
        │   ├── KisiselBilgilerFormu.jsx + .css
        │   ├── FotografYuklemeAlani.jsx + .css
        │   ├── VideoYuklemeAlani.jsx + .css
        │   ├── EkBolumlerAlani.jsx + .css
        │   └── CanliSiteOnizleme.jsx + .css
        └── onizleme/
            └── KisiselWebSitesi.jsx + .css
```

---

## 4. Tamamlanmış Özellikler

> **Not:** Aşağıdaki maddeler kaynak kod incelemesine göre uçtan uca bağlanmış özelliklerdir; canlı tarayıcı ortamında manuel testleri ayrıca yapılmalıdır.

- **TR / EN Çift Dil Desteği:** Üst menüde, oluşturma üst çubuğunda ve son önizleme çubuğunda dil değiştirme butonları mevcuttur; tercih `localStorage`da korunur.
- **Ana Sayfa Bölümleri:**
  - `KahramanBolumu`: Başlık, açıklamalar, `/olustur` ve `#ozel-sayfa` aksiyonları, editoryal görsel.
  - `NasilCalisirBolumu`: 3 adımlı süreç açıklaması ve yerel fotoğraf.
  - `OzelGunlerBolumu`: 7 özel gün için etkileşimli seçim, örnek mektup önizlemesi ve `/olustur?gun=...` yönlendirmesi.
  - `TasarimTemalariBolumu`: 6 tasarım teması için renk/tipografi vitrini ve `/olustur?tema=...` yönlendirmesi.
  - `UstMenu` ve `AltBilgi`: Bölüm içi yumuşak kaydırma, mobil çekmece menüsü (`Esc` ile kapanma) ve yasal sayfa bağlantıları.
- **Yasal Bilgilendirme Sayfaları:** `/gizlilik-politikasi` ve `/kullanim-kosullari` rotaları mevcuttur (ancak metin içeriği Aşama 1 statüsündedir).
- **Adım 01 — Özel Gün Seçimi (`/olustur`):** 10 kategori (`dogumGunu`, `yildonumu`, `sevgililerGunu`, `annelerGunu`, `babalarGunu`, `arkadaslik`, `mezuniyet`, `yeniIsBasari`, `tesekkur`, `sanaOzel`), özel SVG çizimler, URL sorgu parametresi (`?gun=...`) okuma ve seçim zorunluluğu.
- **Adım 02 — Tasarım Teması Seçimi (`/olustur`):** 6 tema (`minimalist`, `vintage`, `romantik`, `glamour`, `editorial`, `eglenceli`), sağ panelde canlı `TemaOnizlemeMaketi` ve `Esc` destekli tam ekran önizleme modalı.
- **Adım 03 — Kişisel İçerik Ekleme (`/olustur/icerik`):**
  - `KisiselBilgilerFormu`: Alıcı adı, hazırlayan adı, site başlığı, özel güne duyarlı tarih etiketi, kısa açıklama, mektup alanı.
  - `FotografYuklemeAlani`: Sürükle-bırak ve çoklu seçim (`JPG, PNG, WebP, GIF`, dosya başı maks. 10 MB), sıralama okları ve silme.
  - `VideoYuklemeAlani`: Sürükle-bırak ve çoklu seçim (`MP4, WebM, MOV`, dosya başı maks. 50 MB), önizleme oynatıcı ve silme.
  - `EkBolumlerAlani`: Hazır şablon önerilerinden veya boş olarak özel bölüm ekleme, yukarı/aşağı sıralama ve silme.
  - `CanliSiteOnizleme` + mobil `Düzenle / Canlı Önizleme` sekmeleri.
  - `localStorage` + `IndexedDB` ile sayfa yenilemelerinde veri ve medya kalıcılığı.
- **Son Web Sitesi Önizleme Sayfası (`/olustur/onizleme`):** `KisiselWebSitesi` bileşeni ile seçilen tema renkleri/fontları uygulanarak tam sayfa çıktı üretir (`editorial` tema için özel ikili fotoğraf+mektup düzeni, `romantik` ve `glamour` için süs ayracı dahil).

### Kodda Mevcut Olup Çalıştığı Doğrulanamayan Parçalar
- `src/veri/yayinlamaServisi.js` (`siteYayinla`, `siteErisimDogrula`) ve `supabase/functions/*` kodları yazılmıştır; ancak hem henüz UI bileşenlerine bağlanmadıkları hem de uzak Supabase durumu test edilmediği için **çalıştıkları doğrulanmamıştır**.
- Tarayıcı uyumluluğu, `IndexedDB` medya yükleme/temizleme davranışları ve responsive kırılımlar yalnızca kod seviyesinde görülmüş, tarayıcıda çalıştırılarak doğrulanmamıştır.

---

## 5. Henüz Tamamlanmamış Özellikler

1. **Adım 04 — Şifre & Gizlilik Ekranı ve Rotası:**
   - `OlusturmaBaglami` içinde `hazirlananSifre` / `sifreTekrari` state'leri ve `metinler.js` içinde `guvenlikAdimi` çevirileri hazır olmasına rağmen, sayfa bileşeni ve `/olustur/...` rotası henüz oluşturulmamıştır.
2. **Adım 05 — Yayınla & Paylaş Ekranı ve Rotası:**
   - `metinler.js` içinde `yayinlamaAdimi` çevirileri ve `OlusturmaBaglami` içinde `yayinlananSite` state'i hazır olmasına rağmen, `siteYayinla` servisini çağıran yayınlama, ilerleme çubuğu, site kodu kopyalama ve paylaşma arayüzü henüz yoktur.
3. **Alıcı Erişim ve Şifreli Görüntüleme Sayfası:**
   - `metinler.js` içinde `aliciErisim` metinleri mevcuttur; ancak paylaşılan link üzerinden (`/s/:siteKodu` vb.) site kodunu alıp şifre doğrulayan, ardından `siteErisimDogrula` yanıtıyla `KisiselWebSitesi` bileşenini gösteren sayfa ve route henüz yazılmamıştır.
4. **Ana Sayfa "Özel Sayfama Gir" Gerçek Doğrulama Entegrasyonu:**
   - `src/bilesenler/OzelSayfaGirisBolumu.jsx` henüz `siteKodu` girdisi ve `siteErisimDogrula` entegrasyonu alacak şekilde güncellenmemiştir.
5. **Adım 4 ve 5 Navigasyon Bağlantıları:**
   - `OlusturUstCubuk.jsx` üzerinde 4. ve 5. adımlar kilitlidir (`adimNo > 3` için `disabled` ve `.yakinda`).
   - `IcerikEklemeSayfasi.jsx` ve `SonOnizlemeSayfasi.jsx` içinde `metinler.js`te tanımlanmış `guvenligeGecButonu` / `yayinlamayaGec` butonları henüz eklenmemiştir.

---

## 6. Mevcut Hatalar ve Teknik Borçlar

1. **Aktif Çeviri Anahtarı Hatası (`OzelSayfaGirisBolumu.jsx`):**
   - `src/bilesenler/OzelSayfaGirisBolumu.jsx` (satır 104-106), `ceviri.ozelSayfaGiris.onizlemeBildirimiBos` ve `onizlemeBildirimiDolu` anahtarlarını kullanmaktadır.
   - `src/ceviriler/metinler.js` içindeki `ozelSayfaGiris` bölümü ise yeni backend yapısına göre (`siteKoduEtiketi`, `hatalar.*`) güncellenmiş ve bu iki eski anahtar kaldırılmıştır.
   - Sonuç olarak ana sayfadaki "Özel Sayfama Gir" formu gönderildiğinde ekrana metinsiz, boş bir bildirim kutusu (`undefined`) basılmaktadır.
2. **Medya Adet ve Toplam Boyut Sınırı Uyumsuzluğu:**
   - Sunucu (`supabase/functions/_shared/guvenlik.ts`): En fazla **20 fotoğraf**, **3 video** ve site başı toplam **120 MB** sınırı zorunlu kılar.
   - İstemci: `FotografYuklemeAlani.jsx` ve `VideoYuklemeAlani.jsx` yalnızca dosya başı boyutu (10 MB / 50 MB) kontrol eder; toplam adet veya 120 MB sınırını Adım 3'te engellemez/uyarmaz (120 MB kontrolü yalnızca `yayinlamaServisi.js` içinde yayınlama anında yapılmaktadır).
3. **`KisiselWebSitesi.jsx` İçindeki Boş Durum Bağlantısı:**
   - İçerik tamamen boşsa bileşen `<Link to="/olustur/icerik">` render etmektedir. Aynı bileşen alıcıya açılan yayınlanmış sayfada kullanıldığında, alıcının editör sayfasına yönlendirilmemesi için `onizlemeModu` / `aliciModu` benzeri bir ayrım gerekecektir.
4. **Kullanılmayan / Eski Dosya ve Metin Artıkları:**
   - `src/bilesenler/olusturma/SecimOzetiAdimi.jsx` (+ `.css`) ve `src/veri/olusturmaVerisi.js` içindeki `olusturmaVerisiHazirla` fonksiyonu hiçbir yerde kullanılmamaktadır.
   - `src/ceviriler/metinler.js` içinde kullanılmayan eski `olusturSayfasi` bloğu ve yalnızca kullanılmayan `SecimOzetiAdimi`ne ait `ozetAdimi` bloğu durmaktadır.
   - Yasal sayfalardaki (`yasalSayfalar`) metinler hâlâ *"Aşama 1 — veritabanı veya sunucu kaydı bulunmamaktadır"* ifadesini taşımaktadır; yayınlama özelliği devreye alınırken güncellenmelidir.
5. **Global Form Elemanı CSS Eksikliği ve Ana Sayfa/Oluşturma Kategori Farkı:**
   - `src/stiller/genel.css` satır 28'de `button, input { font: inherit; color: inherit; }` kuralında `textarea` yer almaz (bileşen CSS'leri `.alan-girdi` üzerinden tanımlamaktadır).
   - Ana sayfa vitrini (`ozelGunlerVerisi.js`) 7 özel gün gösterirken, Adım 1 (`olusturmaVerisi.js`) 10 özel gün sunmaktadır.
6. **Sürüm Kontrolü (Git) Eksikliği:**
   - Proje klasöründe `.git` deposu bulunmamaktadır. Değişiklik takibi ve geri dönüş güvenliği için geliştirme öncesi `.git` başlatılması önerilir.

---

## 7. Supabase Altyapısının Mevcut Durumu

- **Kodlanan Altyapı Dosyaları (`supabase/`):**
  - `supabase/schema.sql`:
    - `public.hediye_siteleri`: Site kodu (`site_kodu`), seçimler, JSONB içerikler, PBKDF2 özet/tuz (`sifre_ozeti`, `sifre_tuzu`), tek kullanımlık yayınlama anahtarı özeti (`yayinlama_anahtari_ozeti`) ve `durum` (`hazirlaniyor` / `yayinda`).
    - `public.hediye_medyalari`: `site_id` referanslı medya meta verileri (`fotograf` / `video`, `dosya_yolu`, `mime_turu`, `boyut <= 52428800`, `sira`).
    - `public.erisim_denemeleri`: Hatalı şifre denemelerini `sha256(siteKodu:ip)` anahtarıyla takip eden hız sınırlama tablosu (15 dakikalık pencere, 5 hatalı denemede 15 dakika kilit).
    - **RLS ve Yetkiler:** Üç tabloda da `enable row level security` aktiftir ve `anon` ile `authenticated` rolleri için `revoke all` uygulanmıştır. İstemciden doğrudan tablo sorgusu yapılamaz.
    - **Storage Bucket:** `hediye-medyalari` adlı private (`public = false`) bucket, dosya başı 50 MB limit ve izinli görsel/video MIME türleriyle tanımlanmıştır.
  - `supabase/functions/site-yayinla/index.ts`:
    - `islem: 'baslat'`: Seçimleri, şifre uzunluğunu (6-128) ve medya listesini doğrular; kriptografik `site_kodu` üretir, şifreyi PBKDF2-SHA256 ile özetler, tek kullanımlık `yayinlamaAnahtari` üretir ve her medya için Signed Upload URL döner.
    - `islem: 'tamamla'`: `yayinlamaAnahtari`nı doğrular, Storage'da dosyaların gerçekten yüklendiğini `list()` ile kontrol eder, ardından siteyi `'yayinda'` durumuna geçirir.
  - `supabase/functions/site-erisim/index.ts`:
    - Brute-force kilidini kontrol eder, yalnızca `durum = 'yayinda'` olan siteleri sorgular, zaman sabit karşılaştırma ile şifreyi doğrular, sahte hash çalıştırarak zamanlama saldırılarını azaltır ve medyalar için 1 saatlik (`3600` sn) Signed URL üretir.
  - `supabase/config.toml`:
    - Hem `site-yayinla` hem `site-erisim` için `verify_jwt = false` ayarlıdır (kullanıcı oturumu olmadan anonim kullanım ve yeni `sb_publishable_...` anahtarlarıyla uyumluluk için).
- **Uzak Sunucu Durumu (Doğrulanmadı):**
  - Yerel makinede `supabase` CLI kurulu değildir ve `supabase/.temp` bulunmamaktadır.
  - Bu nedenle `schema.sql` dosyasının uzak Supabase projesinde çalıştırılıp çalıştırılmadığı, `hediye-medyalari` bucket'ının oluşturulup oluşturulmadığı ve Edge Function'ların deploy edilip edilmediği **bilinmemektedir**. Canlıya veya uçtan uca teste geçmeden önce Supabase Dashboard veya CLI üzerinden mutlaka doğrulanmalıdır.

---

## 8. Güvenlik ve Ortam Değişkenleri Hakkında Notlar

- **Ortam Dosyaları:**
  - `.env.example`: `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` değişkenlerini belgelemektedir.
  - `.env.local`: Projede mevcuttur ve her iki değişken de yer tutucu olmayan değerlerle tanımlanmıştır. `.gitignore` içinde `.env`, `.env.local` ve `.env.*.local` hariç tutulmuştur.
- **Anahtar Güvenliği:**
  - `VITE_` ön ekli değişkenler istemci paketine (`dist/`) gömülür. Bu nedenle `service_role` / gizli sunucu anahtarı **kesinlikle** `.env.local` içine veya frontend koduna yazılmamalıdır.
  - `SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` yalnızca Supabase Edge Functions çalışma ortamında (`Deno.env.get`) kullanılır.
- **Kriptografi ve İstek Güvenliği:**
  - Şifreler `PBKDF2` (`SHA-256`, 120.000 iterasyon, 16 bayt rastgele tuz) ile özetlenir ve zaman sabit karşılaştırma (`zamanSabitEsitMi`) ile doğrulanır.
  - CORS için `supabase/functions/_shared/guvenlik.ts` şu anda `ALLOWED_ORIGIN` ortam değişkeni boşsa gelen `Origin` başlığını geri döndürmektedir; üretim ortamında `ALLOWED_ORIGIN` tanımlanmalıdır.
  - `site-erisim` fonksiyonu hatalı denemelerde IP bilgisini `x-forwarded-for`, `cf-connecting-ip` veya `x-real-ip` başlıklarından okumaktadır.
- **Dikkat Edilmesi Gereken Ek Nokta:**
  - `yayinlamaServisi.js` medya yüklerken `fetch(hedef.signedUrl, { method: 'PUT', headers: { 'Content-Type': kaynak.mimeTuru }, body: kaynak.blob })` kullanmaktadır. Uzak Supabase Storage ile ilk testte Signed Upload URL'in `PUT` yöntemini ve `Content-Type` başlığını sorunsuz kabul ettiği fiilen test edilmelidir.
  - `site-yayinla` akışında `baslat` aşamasından sonra medya yüklemesi başarısız olursa veritabanında `durum = 'hazirlaniyor'` olan yetim kayıtlar kalabilir (Edge Function içi erken hatalarda cleanup olsa da istemci yükleme hatasında kalır); ileride periyodik temizlik düşünülebilir.

---

## 9. Geliştirmeye Devam Etmek İçin Önerilen Adımlar

1. **Git Deposu ve Başlangıç Yedeği:** Çalışmaya başlamadan önce proje kökünde mevcut hali kaydedecek bir sürüm kontrolü oluşturmak.
2. **Uzak Supabase Altyapısını Doğrulama:**
   - Supabase Dashboard'da `hediye_siteleri`, `hediye_medyalari`, `erisim_denemeleri` tablolarının ve `hediye-medyalari` private bucket'ının varlığını kontrol etmek; yoksa `supabase/schema.sql` içeriğini çalıştırmak.
   - `site-yayinla` ve `site-erisim` Edge Function'larının **`verify_jwt = false` (`--no-verify-jwt`)** ayarıyla deploy edildiğinden emin olmak.
3. **Adım 04 (Şifre & Gizlilik) Sayfasını Oluşturma:**
   - Örnek rota: `/olustur/guvenlik` (veya `/olustur/sifre`).
   - `OlusturmaBaglami` (`hazirlananSifre`, `sifreTekrari`) ve `metinler.js` (`guvenlikAdimi`) kullanılarak şifre uzunluğu (`6-128`) ve eşleşme doğrulaması yapmak.
   - `IcerikEklemeSayfasi`, `SonOnizlemeSayfasi` ve `OlusturUstCubuk` geçişlerini Adım 4'e bağlamak.
4. **Adım 05 (Yayınla & Paylaş) Sayfasını Oluşturma:**
   - Örnek rota: `/olustur/yayinla`.
   - `yayinlamaServisi.js` içindeki `siteYayinla` ile yayınlamayı başlatmak, `onIlerleme` callback'i ile yükleme aşamalarını ve `hatalar` sözlüğü ile hata mesajlarını göstermek.
   - Başarılı yayınlama sonrasında `yayinlananSite` bilgisini tutup site kodu ve paylaşılabilir URL kopyalama / paylaşma arayüzünü sunmak.
5. **Alıcı Erişim Sayfasını Oluşturma ve Ana Sayfa Girişini Düzeltme:**
   - Paylaşılabilir bir rota (ör. `/s/:siteKodu` veya `/hediye/:siteKodu`) ekleyip `aliciErisim` metinleriyle şifre doğrulama ekranı oluşturmak; doğrulama başarılı olduğunda `KisiselWebSitesi` bileşenini alıcı modunda göstermek.
   - `OzelSayfaGirisBolumu.jsx` bileşenini `siteKodu` + `sifre` alanlarıyla güncelleyip `siteKoduBicimle`, `siteKoduGecerliMi` ve `siteErisimDogrula` ile bağlamak (böylece `onizlemeBildirimiBos/Dolu` kaynaklı kırık mesaj da giderilir).
6. **Son Cilalama ve Tutarlılık:**
   - Adım 3 medya yükleyicilerine 20 fotoğraf / 3 video / 120 MB ön kontrolleri eklemek.
   - `KisiselWebSitesi.jsx` içindeki boş durum bağlantısını alıcı modunda gizlemek.
   - `yasalSayfalar` metinlerini canlı veritabanı ve şifreli erişim yapısına göre güncellemek.
   - Kullanılmayan `SecimOzetiAdimi` ve eski `metinler.js` anahtarlarını temizlemek.

---

## 10. Test Edilmesi Gereken Senaryolar

- **Mevcut Arayüz ve Durum Kalıcılığı:**
  - TR/EN dil geçişinin tüm sayfalarda ve hata mesajlarında eksiksiz çalıştığı.
  - Ana sayfadan `?gun=...` ve `?tema=...` parametreleriyle `/olustur`a geçişte seçimlerin korunduğu.
  - Adım 3'te eklenen metinlerin, fotoğrafların (sıralama dahil), videoların ve ek bölümlerin sayfa yenileme (`F5`) sonrası `localStorage` + `IndexedDB` üzerinden geri yüklendiği.
  - Fotoğraf >10 MB, video >50 MB ve desteklenmeyen dosya formatı reddi.
- **Adım 4 ve 5 Yayınlama Senaryoları (Geliştirildikten Sonra):**
  - 6 karakterden kısa şifre veya uyuşmayan şifre tekrarında engelleme.
  - Medyasız (yalnızca metin) site yayınlama (`baslat` aşamasında doğrudan `yayinda` olma durumu).
  - Çoklu fotoğraf + video ile site yayınlama (Signed Upload URL `PUT` yüklemesi ve `tamamla` doğrulaması).
  - Toplam medya boyutu >120 MB, >20 fotoğraf veya >3 video durumlarında hata yönetimi.
  - Backend kapalı/deploy edilmemişken `BACKEND_HAZIR_DEGIL` uyarısının kullanıcıya düzgün gösterilmesi.
- **Alıcı Erişimi ve Güvenlik Senaryoları:**
  - Ana sayfadaki `Özel Sayfama Gir` formu ve doğrudan paylaşılan link üzerinden geçerli `siteKodu` + doğru şifre ile açılış.
  - Signed Read URL'ler üzerinden private bucket içindeki fotoğraf ve videoların alıcı tarayıcıda sorunsuz görüntülenmesi/oynatılması.
  - Yanlış şifre denemelerinde kalan deneme sayısının azalması, 5 hatalı denemede 15 dakikalık `429 COK_FAZLA_DENEME` kilidinin devreye girmesi ve doğru girişte sayacın sıfırlanması.
  - `hazirlaniyor` durumundaki (tamamlanmamış) bir sitenin `site-erisim` tarafından açılmaması.

---

## 11. Projeyi Devralacak Geliştirici İçin Önemli Uyarılar

1. **Değişken, Dosya ve Yorum Dili Türkçedir:** Kod tabanındaki tüm bileşen, fonksiyon, CSS sınıfı ve değişken adları Türkçe isimlendirme kuralını takip eder (`KisiselWebSitesi`, `yayinlamaServisi`, `siteKodu`, `ozelGun` vb.). Yeni eklenecek Adım 4, Adım 5 ve alıcı sayfalarında da aynı isimlendirme ve editoryal tasarım dili (`degiskenler.css`) korunmalıdır.
2. **Edge Function `verify_jwt = false` Zorunluluğu:** Yeni Supabase publishable anahtarları (`sb_publishable_...`) kullanıldığından ve kullanıcı girişi (Auth) olmadığından, `site-yayinla` ve `site-erisim` fonksiyonları JWT doğrulaması kapalı (`verify_jwt = false`) olarak deploy edilmelidir.
3. **Medya Blob'ları `localStorage`da Değil `IndexedDB`dedir:** `OlusturmaBaglami` state'indeki `fotograflar` ve `videolar` yalnızca geçici `ObjectURL` taşır; gerçek `Blob` verisi `medyaDeposu.js` (`medyaDosyasiGetir`) üzerinden okunur. Yayınlama sonrası eski taslak medya/state temizliği yapılıp yapılmayacağına karar verilmelidir.
4. **`metinler.js` İçinde Hazır Bekleyen Anahtarları Kullanın:** `guvenlikAdimi`, `yayinlamaAdimi`, `aliciErisim` ve `ozelSayfaGiris.hatalar` metinleri her iki dil için halihazırda yazılmıştır; yeni sayfalarda sıfırdan çeviri yazmak yerine bu mevcut anahtarlar kullanılmalıdır.
5. **Mevcut `OzelSayfaGirisBolumu.jsx` Hatalıdır:** Canlıya almadan önce bu bileşenin mutlaka yeni `siteKodu` + `sifre` + `siteErisimDogrula` yapısına geçirilmesi gerekir; mevcut hali boş bildirim metni basmaktadır.
6. **Uzak Supabase Doğrulaması Yapılmamıştır:** Projeyi devralan geliştiricinin ilk işi `.env.local` içindeki proje referansı ile uzak Supabase Dashboard'daki tablo, bucket ve Edge Function durumunu teyit etmek olmalıdır.
