# KUTLA — Kişisel Dijital Hediye ve Kutlama Web Sitesi Platformu

> **Bir kutlama, iki tıklama.**
>
> Sevdikleriniz için özel günlere özel tasarım temalarıyla, şifre korumalı, medya destekli ve giriş törenli kişisel dijital kutlama web siteleri oluşturma platformu.

**Canlı Proje:** [https://kardelenbilgin15-del.github.io/dijital-hediye-platformu/](https://kardelenbilgin15-del.github.io/dijital-hediye-platformu/)

**GitHub Deposu:** [https://github.com/kardelenbilgin15-del/dijital-hediye-platformu](https://github.com/kardelenbilgin15-del/dijital-hediye-platformu)

---

## İçindekiler

- [A. Proje Hakkında](#a-proje-hakkında)
- [B. Projenin Amacı ve Fikri](#b-projenin-amacı-ve-fikri)
- [C. Görsel Dil ve Tasarım Yaklaşımı](#c-görsel-dil-ve-tasarım-yaklaşımı)
- [D. Özel Günler ve Etkileşimler](#d-özel-günler-ve-etkileşimler)
- [E. Görsel ve Medya Üretimi](#e-görsel-ve-medya-üretimi)
  - [Görsel Kaynakları ve Lisanslar](#görsel-kaynakları-ve-lisanslar)
- [F. Kullanılan Teknolojiler ve Kütüphaneler](#f-kullanılan-teknolojiler-ve-kütüphaneler)
- [G. Teknik Mimari](#g-teknik-mimari)
- [H. Yayınlama](#h-yayınlama)
- [I. Projenin Geliştirilme Süreci](#i-projenin-geliştirilme-süreci)
- [J. Gelecekte Geliştirilebilecek Özellikler](#j-gelecekte-geliştirilebilecek-özellikler)

---

## A. Proje Hakkında

**KUTLA**, kullanıcıların hiçbir üyelik hesabı açmadan veya teknik kodlama bilgisine ihtiyaç duymadan sevdikleri için kişiselleştirilmiş, şifre korumalı birer dijital kutlama web sitesi hazırlamasına olanak tanıyan web tabanlı bir dijital hediye platformudur.

Geleneksel fiziksel kartpostallar, anlık mesajlaşma tebrikleri veya sosyal medya paylaşımları çoğu zaman tek anlık ve standartlaşmış kalırken; standart web sitesi kurma araçları ise karmaşık arayüzler ve kullanıcıyı yoran boş sayfa tasarımları gerektirmektedir. KUTLA bu iki uç arasında duran problemi hedefler:

- **Tasarımsal tutarlılık:** Kullanıcıya serbest düzen bozucu sürükle-bırak araçları yerine editoryal ve sanat yönü önceden kurgulanmış **şablon-yuva (template-slot)** mimarisi sunar. Böylece hazırlayan kişi yalnızca anılarını (fotoğraf, video, özel tarih, mektup ve notlar) yerleştirir; sayfa tipografisi, oranlar ve renk dengesi bozulmaz.
- **Sahiplenilmiş ve mahrem deneyim:** Oluşturulan her hediye sayfası 12 karakterlik benzersiz bir **site kodu (`xxxx-xxxx-xxxx`)** ve hazırlayanın belirlediği **özel bir şifre** ile korunur. Fotoğraf ve videolar herkese açık indekslerde yer almaz; yalnızca doğru şifreyi giren alıcıya geçici imzalı bağlantılarla sunulur.
- **Duygusal açılış deneyimi:** Alıcı şifreyi girdikten sonra doğrudan statik bir sayfayla değil, seçilen özel güne göre kurgulanmış tam ekran bir **giriş töreni** ve sayfada içeriğe zarar vermeden dolaşan **ortam animasyonlarıyla** karşılanır.

---

## B. Projenin Amacı ve Fikri

Projenin temel amacı, *"dijital bir hediyeyi fiziksel bir mektup veya özel hazırlanmış bir kutu açar gibi deneyimletmek"* fikrini bütüncül bir kullanıcı yolculuğuna dönüştürmektir. Hazırlayan kullanıcının uçtan uca deneyimi altı net adımdan oluşur:

1. **Özel Gün Seçimi (`/olustur`):** Doğum Günü, Yıldönümü, Sevgililer Günü, Anneler Günü, Babalar Günü, Arkadaşlık, Mezuniyet, Yeni İş / Başarı, Teşekkür ve Sana Özel olmak üzere **10 özel gün** arasından seçim yapılır. Seçilen özel gün, hem sayfa şablonundaki sabit açılış metinlerini hem de ortam animasyonu ve giriş törenini otomatik belirler.
2. **Tasarım Teması Seçimi (`/olustur` — Adım 2):** Yeni site oluşturmada aktif **4 tasarım teması** (Minimalist, Vintage Baroque, Romantic, Enerjik Editorial) canlı minyatür ön izleme kartları ve büyütülebilir modal inceleme penceresiyle sunulur.
3. **Kişisel İçerik ve Medya Ekleme (`/olustur/icerik`):** Seçilen tema-gün şablonunun gerektirdiği fotoğraf, dikey/yatay video, not, şiir ve tarih yuvaları (`slot`) doldurulur. Yüklenen fotoğraflar etkileşimli **kadraj düzenleme penceresinde** odak noktası (`odakX`, `odakY`) ve yakınlaştırma (`yakinlastirma`) açısından ayarlanabilir. Taslaklar tarayıcıda yerel olarak saklanır.
4. **Canlı Son Ön İzleme (`/olustur/onizleme`):** Kullanıcı hediyesini masaüstü ve mobil oranlarda gerçek şablon bileşeniyle görür, eksik zorunlu yuvalar varsa yönlendirilir; dil tercihini (Türkçe / İngilizce) ön izlemede test edebilir.
5. **Erişim Koruması Belirleme (`/olustur/guvenlik`):** En az 6, en fazla 128 karakter uzunluğunda kişisel hediye şifresi belirlenir. Parola düz metin olarak saklanmaz; sunucu tarafında tuzlanmış **PBKDF2-SHA256** özetine dönüştürülür.
6. **Yayınlama ve Paylaşım (`/olustur/yayinla`):** Sunucuda site kaydı oluşturulur, medya dosyaları imzalı yükleme bağlantılarıyla özel depolama alanına aktarılır ve kullanıcıya alıcıyla paylaşabileceği **`/hediye/<site_kodu>`** bağlantısı ile tek tıkla kopyalanabilir erişim özeti verilir.

Alıcı tarafında ise `/hediye/:siteKodu` (veya ana sayfadaki "Hediye Sayfanı Aç" alanı) üzerinden site kodu ve şifre doğrulanır; şifre doğruysa önce ilgili özel güne ait giriş töreni oynatılır, ardından kişisel hediye web sitesi açılır.

---

## C. Görsel Dil ve Tasarım Yaklaşımı

### KUTLA Marka Kimliği

Platformun kendi arayüzü ([`degiskenler.css`](src/stiller/degiskenler.css), [`markaAyari.js`](src/veri/markaAyari.js)), sergilenen kullanıcı temalarının önüne geçmeyecek biçimde sakin, editoryal ve kâğıt hissi uyandıran bir görsel dile sahiptir:

- **Marka adı ve slogan:** **Kutla** — *"Bir kutlama, iki tıklama."*
- **Ana yüzey renkleri:** Kırık beyaz (`#faf8f5`), fildişi (`#fffdf9`), krem (`#f4efea`), bej (`#e7dfd5`), koyu bej (`#d4c8ba`)
- **Metin ve vurgu tonları:** Antrasit (`#22201e`), yumuşak antrasit (`#3f3b37`), soluk antrasit (`#6d665f`) ve soluk gül kurusu (`#b58a86`, koyu `#855b57`)
- **Ana tipografi:** Başlıklarda **Cormorant Garamond** (`serif`), arayüz metinlerinde **Plus Jakarta Sans** (`sans-serif`).

### Dört Aktif Tasarım Teması

Yeni bir dijital hediye hazırlanırken kullanıcıya dört farklı estetik dünyada dört aktif tema sunulur ([`tasarimTemalariVerisi.js`](src/veri/tasarimTemalariVerisi.js)):

| Tema | Kod Anahtarı | Renk Paleti ve Atmosfer | Tipografi Dili | Şablon Mimarisi & İçerik Yapısı |
| :--- | :--- | :--- | :--- | :--- |
| **Minimalist** | `minimalist` | Saf beyaz (`#ffffff`), kırık beyaz (`#faf8f5`), keskin siyah (`#111111`) çizgiler ve siyah-beyaz fotoğraf/video filtresi | `Plus Jakarta Sans` (geniş harf aralıklı editoryal düzen) | **14 zorunlu/editöryal yuva** (`*-minimalist-editoryal-v2`): 7 fotoğraf, 3 video (sessiz otomatik döngü + ses düğmesi) ve 4 metin/tarih alanı. |
| **Vintage Baroque** | `vintage` | Koyu bordo (`#4b0910`, `#2d060b`), damask duvar kâğıdı dokusu, antik altın (`#e0ba63`), parşömen ve toz pembe vurgular | `Cormorant Garamond`, `Lora`, `Pinyon Script` | **13 zorunlu içerik ögesi** (`*-vintage-arsiv-v1`): 7 fotoğraf (oval/kare/yatay altın varaklı çerçeveler), 1 video, 1 özel tarih ve 4 not. 5 ardışık bölümden oluşur. |
| **Romantic** | `romantik` | Sıcak krem (`#fbf7f2`), pudra gül (`#f3e5e3`), suluboya arka plan dokusu, bordo mürekkep (`#4b0910`) ve Polaroid katmanları | `Dancing Script`, `Great Vibes`, `Cormorant Garamond` | **12 zorunlu içerik ögesi** (`*-romantik-mektup-v1`): 5 fotoğraf (kıvrımlı bordo zaman çizgisiyle bağlanan Polaroid düzeni), 1 video kartpostalı ve 6 metin/mektup yuvası (özel tarih alanı içermez). |
| **Enerjik Editorial** | `eglenceli` | Kremsi vanilya (`#fff8e7`), lila (`#d7b4e8`), pembe (`#ffc7da`), canlı turuncu (`#ff6b00`, `#d84315`) ve kayan moda dergisi şeritleri (*marquee*) | `Playfair Display` + `Plus Jakarta Sans` | **20 zorunlu yuva** (`*-eglenceli-kutlama-v2`): Harici görsel varlık kullanmadan tamamen CSS/HTML/inline SVG renk bloklarıyla kurulur; 7 fotoğraf, 1 video ve 12 metin/tarih yuvası içerir. |

> **Arşiv uyumluluk notu:** Sistemin erken sürümlerinde yer alan `glamour` ve `editorial` temaları yeni site oluşturma seçim ekranlarından kaldırılmıştır; ancak geçmişte bu temalarla yayınlanmış sitelerin sorunsuz görüntülenmeye devam etmesi için render tanımları ve veri çözümleyicileri projede korunmaktadır.

### Tasarım İlkeleri ve Temaya Uyarlanan Ortam Animasyonları

KUTLA'nın sayfa içi animasyon altyapısı tek bir temel kurala dayanır ([`ozelGunAnimasyonlari.js`](src/veri/ozelGunAnimasyonlari.js)):

> **"Özel gün NEYİN nasıl hareket edeceğini belirler. Tasarım teması ise BUNUN nasıl görüneceğini belirler."**

Böylece 10 özel gün × 4 aktif tema için **40 ayrı kopya animasyon** yazmak yerine, 10 hareket koreografisi ve 4 tema görsel profili paylaşılan [`OrtamAnimasyonMotoru.jsx`](src/bilesenler/onizleme/OrtamAnimasyonMotoru.jsx) içinde birleştirilir. Aynı özel günün hareketi her temada aynı anlamı korur; ancak renk paleti, çizgi kalınlığı, saydamlık ve hız temaya uyum sağlar:
- **Minimalist** temada monokrom ve ince konturlu,
- **Vintage Baroque** temada sıcak altın ve bordo tonlu klasik,
- **Romantic** temada yumuşak pudra/gül kurusu tonlu akışkan,
- **Enerjik Editorial** temada kontrastlı ve enerjik.

Ayrıca motordaki `MEDYA_KORUMA_SECICI` ve yerleşim hesaplayıcısı sayesinde dekoratif animasyon elemanları fotoğraf ve video kaplarını, başlıkları ve okuma alanlarını kapatmaz; yalnızca sayfa boşluklarında ve kenar şeritlerinde konumlanır ve `prefers-reduced-motion` tercihine saygı duyar.

---

## D. Özel Günler ve Etkileşimler

Platform tüm aktif temalarda aşağıdaki **10 özel günü** destekler. Her özel gün, şablon açılışında sistem tarafından otomatik atanan (kullanıcının bozamayacağı) özgün başlık/etiket setine, sayfa içi ortam animasyon konseptine ve **alıcı şifreyi girdikten hemen sonra** hediye sayfasından önce çalışan bağımsız bir **giriş törenine** sahiptir ([`AliciSayfasi.jsx`](src/sayfalar/AliciSayfasi.jsx), [`dogumGunuToreniVerisi.js`](src/veri/dogumGunuToreniVerisi.js), [`girisTorenleriVerisi.js`](src/veri/girisTorenleriVerisi.js), [`faz35TorenleriVerisi.js`](src/veri/faz35TorenleriVerisi.js)). Tüm törenlerde kullanıcı deneyimini kilitlemeyen sağ üst **`Atla`** düğmesi ve erişilebilir `prefers-reduced-motion` desteği yer alır.

| # | Özel Gün | Ortam Animasyonu (Sayfa İçi) | Giriş Töreni Deneyimi (Şifre Doğrulama Sonrası) |
| :--- | :--- | :--- | :--- |
| **01** | **Doğum Günü** (`dogumGunu`) | Konfeti yağmuru, mini patlamalar ve parıldayan yıldızlar | **Dilek & Mum Üfleme Töreni** ([`DogumGunuPastaToreni.jsx`](src/bilesenler/erisim/DogumGunuPastaToreni.jsx)): Çok katlı pasta ve yanan mumlar belirir, *"Bir dilek tut..."* mesajıyla 5 saniyelik geri sayım başlar; mumlar söner, duman ve kutlama konfetisi ardından *"Dileğin gerçek olsun..."* ile hediye sayfasına geçilir. |
| **02** | **Yıldönümü** (`yildonumu`) | Süzülen gül yaprakları, çizilen kalp hatları ve ışık yansımaları | **Mühürlü Aşk Mektubu** (`7.2s`, [`YildonumuMektupToreni.jsx`](src/bilesenler/erisim/YildonumuMektupToreni.jsx)): Kapalı zarftaki balmumu mühür ışık yakalar ve ikiye kırılır; kapak açılır, iç mektup kâğıdı yükselir, yapraklar eşliğinde *"Birlikte yazdığımız hikâyenin yeni bir sayfası..."* belirir. |
| **03** | **Sevgililer Günü** (`sevgililerGunu`) | Farklı derinliklerden yükselen kalpler, nabız vurguları ve ışık izleri | **Kalp Atışı** (`6.8s`, [`SevgililerGunuKalpToreni.jsx`](src/bilesenler/erisim/SevgililerGunuKalpToreni.jsx)): Merkezde temaya uygun konturlu kalp ritmik nabızlarla atar, her atışta ışık halkaları yayılır, yukarı süzülen küçük kalpler ve *"Sana söylemek istediğim küçük bir şey var..."* mesajı ardından kalp ekranı doldurarak sayfayı açar. |
| **04** | **Anneler Günü** (`annelerGunu`) | Katmanlı açılan çiçekler, kelebek uçuşu ve dönen yapraklar | **Açan Çiçek** (`7.0s`, [`AnnelereGunuCicekToreni.jsx`](src/bilesenler/erisim/AnnelereGunuCicekToreni.jsx)): Kapalı botanik goncadan önce dış taç yapraklar, ardından iç taç yapraklar ve çiçek özü açılır; kanat çırpan iki kelebek ve süzülen yapraklarla *"Sevginle büyüyen her şey için teşekkürler."* görünür. |
| **05** | **Babalar Günü** (`babalarGunu`) | Yapılandırılmış geometrik hatlar ve metalik çizgi vurguları | **Asimetrik Yıldızlar & Parlayan Vurgu** (`7.1s`, [`BabalarGunuIzToreni.jsx`](src/bilesenler/erisim/BabalarGunuIzToreni.jsx)): Karanlık zeminde dağınık, simetrik olmayan yıldızlar yanıp söner; ekranın ortasında **"Bize kattığın her şey için..."** cümlesi belirir ve **`her şey`** ifadesi diğer kelimelerden belirgin biçimde daha parlak ışık saçar. |
| **06** | **Arkadaşlık** (`arkadaslik`) | Çizim yıldızlar ve neşeli hareket izleri | **Yakınlaşan Anı Defteri** (`7.3s`, [`ArkadaslikAnilarToreni.jsx`](src/bilesenler/erisim/ArkadaslikAnilarToreni.jsx)): Üzerinde yazı bulunmayan kapalı bir anı defterinin kapağı sol sırtından açılır ve defter kullanıcıya doğru yaklaşır (`scale`). İç sayfalarda arkadaşlık çizimleri ve yazı hissi veren okunmayan çizgiler ile altta **"Biriktirdiğimiz güzel anlar..."** mesajı yer alır. |
| **07** | **Mezuniyet** (`mezuniyet`) | Yukarı süzülen ışık parçacıkları ve yükselme çizgileri | **Kiraz Çiçeği Başarı Ağacı** (`7.5s`, [`MezuniyetAgacToreni.jsx`](src/bilesenler/erisim/MezuniyetAgacToreni.jsx)): Kalın organik gövdeden çıkıp ekranın kenarlarına uzanan dallar yoğun kiraz çiçekleriyle açar; havada süzülen ve yere dökülen çiçekler eşliğinde **"Benim gözümde emeklerin..."** mesajı görünür (kep, diploma veya çam ağacı figürü içermez). |
| **08** | **Yeni İş / Başarı** (`yeniIsBasari`) | Alttan yükselen altın ışık taneleri ve parıltılar | **Kıvılcım Akışı & Apaydınlık Açılış** (`6.8s`, [`YeniIsBasariYildizToreni.jsx`](src/bilesenler/erisim/YeniIsBasariYildizToreni.jsx)): HTML5 Canvas üzerinde merkezden izleyiciye doğru çoğalarak ve hızlanarak akan sıcak kıvılcımlar ortadaki **"Işığın daha da parlasın."** yazısını çevreler; finalde tüm ekran apaydınlık bir ışığa bürünerek hediyeyi açar. |
| **09** | **Teşekkür** (`tesekkur`) | Kaligrafi hissi veren hatlar, açılan çiçekler ve yapraklar | **Katlanmış Çok Dilli Tipografi Sayfası** (`7.2s`, [`TesekkurNotToreni.jsx`](src/bilesenler/erisim/TesekkurNotToreni.jsx)): Dikey ve yatay iki kez katlanmış kâğıt açıldığında sayfanın tamamı farklı dillerdeki teşekkür ifadeleriyle dolar. Sitenin dili Türkçe ise merkezde büyük fontla **Teşekkür Ederim**, İngilizce ise **Thank You** öne çıkar; en altta **"Her şey için..."** yer alır. |
| **10** | **Sana Özel** (`sanaOzel`) | Yıldız tozu, bağlanıp ayrılan takımyıldız hatları ve ışık halkaları | **Orion (Avcı) Takımyıldızı & Kozmik Portal** (`7.5s`, [`SanaOzelEvrenToreni.jsx`](src/bilesenler/erisim/SanaOzelEvrenToreni.jsx)): Yıldızlar Orion takımyıldızının gerçek astronomik konumlarında belirip kendi aralarında yanıp söner, ardından ince çizgilerle birleşerek Orion silüetini ve **"Sana ayırdığım küçük dünyam..."** mesajını oluşturur; kozmik halkalarla hediye sayfası açılır. |

---

## E. Görsel ve Medya Üretimi

Platformdaki görsel katmanlar iki ayrı kaynaktan beslenir:

1. **Tema ve Arayüz Varlıkları:**
   - **Minimalist** tema fotoğraf/video alanlarında monokrom (siyah-beyaz) CSS görsel işleme uygular; ekstra süsleme görseli yüklemez.
   - **Enerjik Editorial** tema tamamen kod içinde üretilen tipografik şeritler, yuvarlatılmış renk pilleri ve inline SVG şekilleriyle çalışır; harici resim dosyasına bağımlı değildir.
   - **Vintage Baroque** ve **Romantic** temaları ise Pinterest üzerinden temin edilen parşömen, çerçeve, damask zemin, suluboya doku ve mektup/kartpostal gibi görselleri kullanır (`public/images/vintage/` ve `public/images/romantik/`); bu görsellerin bir bölümü doğrudan, bir bölümü ise arka planı temizlenerek projeye uyarlanmıştır.
   - KUTLA logosu (`public/images/brand/kutla-logo.png`), KUTLA favicon ana görseli (`public/images/brand/kutla-favicon-master.png` ile bundan türetilen `favicon-32x32.png`, `favicon-16x16.png` ve `apple-touch-icon.png` dosyaları) ve ana sayfa destek görselleri (`src/varliklar/kahraman-mektup.jpg`, `src/varliklar/ani-defteri.jpg`) yapay zekâ ile üretilmiştir; Pinterest veya başka bir harici görsel kaynağından indirilmemiştir.
   - **Ortam animasyonları ve giriş törenleri**, dış görsel dosyası indirmeden doğrudan bileşen içinde yazılmış ölçeklenebilir **inline SVG yolları**, CSS `keyframes` ve HTML5 **2D Canvas** kıvılcım motoru ile üretilir.
2. **Kullanıcı Tarafından Yüklenen Medya ve Doğrulama:**
   - [`icerikLimitleri.js`](src/veri/icerikLimitleri.js) ve sunucu tarafı [`guvenlik.ts`](supabase/functions/_shared/guvenlik.ts) eşgüdümlü çalışır.
   - Kabul edilen fotoğraf türleri: `image/jpeg`, `image/png`, `image/webp`, `image/gif` (dosya başı en fazla **10 MB**, en fazla **20** fotoğraf).
   - Kabul edilen video türleri: `video/mp4`, `video/webm`, `video/quicktime` (dosya başı en fazla **50 MB**, en fazla **3** video).
   - Site başına toplam medya sınırı **120 MB**'tır.

### Görsel Kaynakları ve Lisanslar

Projede yer alan tüm statik görsel dosyaları ve yazı tipleri kaynak kodunda incelenmiştir. Marka logosu, marka favicon ana görseli (ve türetilen favicon sürümleri) ile ana sayfa görselleri yapay zekâ üretimi; Vintage ve Romantic tema görselleri Pinterest kaynaklı (bazılarının arka planı temizlenerek kullanılmış); web yazı tipleri ise Google Fonts CDN üzerinden yüklenen **SIL Open Font License 1.1 (OFL-1.1)** lisanslı aileler olarak doğrulanmıştır. Üçüncü taraf görseller açık lisanslı veya serbest kullanıma uygun kabul edilmez; telif ve yeniden kullanım izinleri çözümlenmemiş varlıklar aşağıda açıkça **`DOĞRULANMALI`** olarak işaretlenmiştir:

| Varlık / Kategori | Dosya Yolu | Projedeki Kullanım Yeri | Kaynak / Lisans Durumu |
| :--- | :--- | :--- | :--- |
| **Kutla Ana Logo** | `public/images/brand/kutla-logo.png` | Üst menü (`MarkaAlani.jsx`), oluşturma üst çubuğu ve alt bilgi | Yapay zekâ ile üretilmiştir (Pinterest/harici kaynaktan alınmamıştır) — Araç/ticari kullanım koşulları: `DOĞRULANMALI` |
| **Kutla Favicon Ana Görseli** | `public/images/brand/kutla-favicon-master.png` | Tarayıcı favicon setinin kaynak PNG dosyası | Yapay zekâ ile üretilmiştir (Pinterest/harici kaynaktan alınmamıştır) — Araç/ticari kullanım koşulları: `DOĞRULANMALI` |
| **Favicon & Apple Touch İkonları** | `public/favicon-32x32.png`, `public/favicon-16x16.png`, `public/apple-touch-icon.png` | `index.html` tarayıcı sekme ve mobil kısayol simgeleri | Yapay zekâ ile üretilen `kutla-favicon-master.png` görselinden türetilmiştir (Pinterest/harici kaynaktan alınmamıştır) — Araç/ticari kullanım koşulları: `DOĞRULANMALI` |
| **Yedek SVG Simge** | `public/favicon.svg` | Proje kökündeki önceki bağımsız vektör mektup simgesi (`kutla-favicon-master.png` türevi değildir) | Depo içi erken dönem SVG simgesi (Pinterest kaynaklı değildir) — Tasarımcı/lisans kaydı: `DOĞRULANMALI` |
| **Ana Sayfa Kahraman Görseli** | `src/varliklar/kahraman-mektup.jpg` | Ana sayfa açılış (`KahramanBolumu.jsx`) görseli | Yapay zekâ ile üretilmiştir — Araç/kullanım koşulları: `DOĞRULANMALI` |
| **Ana Sayfa "Nasıl Çalışır?" Görseli** | `src/varliklar/ani-defteri.jpg` | Ana sayfa "Nasıl Çalışır?" (`NasilCalisirBolumu.jsx`) görseli | Yapay zekâ ile üretilmiştir — Araç/kullanım koşulları: `DOĞRULANMALI` |
| **Vintage Damask Arka Plan** | `public/images/vintage/damask-bg.jpeg` | `VintageEditorialSite.jsx` & `TemaVitrinMinyatur.jsx` arka plan dokusu | Pinterest kaynaklı (doğrudan veya arka planı temizlenerek kullanıldı) — Telif ve kullanım izni: `DOĞRULANMALI` |
| **Vintage Çerçeveler (1–3)** | `public/images/vintage/cerceve1.png`, `cerceve2.png`, `cerceve3.png` | Vintage Barok tema fotoğraf & tarih çerçeveleri ve vitrin minyatürü | Pinterest kaynaklı (arka plan temizliği / doğrudan kullanım) — Telif ve kullanım izni: `DOĞRULANMALI` |
| **Vintage Parşömenler** | `public/images/vintage/parsomensol.png`, `parsomensag.png` | Vintage Barok Bölüm 3 mektup & video çevresi parşömen katmanları | Pinterest kaynaklı (arka plan temizliği / doğrudan kullanım) — Telif ve kullanım izni: `DOĞRULANMALI` |
| **Vintage Kapanış Manzarası** | `public/images/vintage/landspace.jpeg` | Vintage Barok Bölüm 5 kapanış bandı görseli | Pinterest kaynaklı — Telif ve kullanım izni: `DOĞRULANMALI` |
| **Romantik Suluboya Arka Plan** | `public/images/romantik/arkaplan 65 saydamlıkla kullandım.jpeg` | `RomanticEditorialSite.jsx` & `TemaVitrinMinyatur.jsx` Bölüm 1–3 arka planı | Pinterest kaynaklı (doğrudan veya düzenlenerek kullanıldı) — Telif ve kullanım izni: `DOĞRULANMALI` |
| **Romantik Açılış & Kapanış Mektubu** | `public/images/romantik/giriş yazısı yazılacak mektup.png`, `yazı5 alanı kopyası.png` | Romantik tema Bölüm 1 açılış mektubu ve Bölüm 5 kapanış mektubu | Pinterest kaynaklı (arka plan temizliği / doğrudan kullanım) — Telif ve kullanım izni: `DOĞRULANMALI` |
| **Romantik Kartpostal & Polaroid Çerçeveler** | `public/images/romantik/kartpostal video konulacak.png`, `cercevesoldakullanılacak.png`, `cercevesagdakullanılacak.png` | Romantik tema video çerçevesi, alternatif Polaroid fotoğraf çerçeveleri ve vitrin minyatürü | Pinterest kaynaklı (arka plan temizliği / doğrudan kullanım) — Telif ve kullanım izni: `DOĞRULANMALI` |
| **Proje İçi Vektör & Canvas Çizimler** | `OrtamAnimasyonMotoru.jsx`, `OzelGunGorseli.jsx`, `bilesenler/erisim/*.jsx` | 10 özel gün giriş törenleri, ortam animasyon silüetleri ve ana sayfa minyatür çizimleri | Bu projede kaynak kodu (inline SVG, CSS, HTML5 2D Canvas) olarak yazılmıştır |
| **Web Yazı Tipleri (Google Fonts)** | `index.html` (Google Fonts CDN) | *Cormorant Garamond*, *Plus Jakarta Sans*, *Lora*, *Playfair Display*, *Dancing Script*, *Great Vibes*, *Pinyon Script* | Doğrulanan resmî lisans: **SIL Open Font License 1.1 (OFL-1.1)** (ayrıntılı bağlantılar aşağıdadır) |

#### Kullanılan Google Fonts Aileleri ve Resmî Lisansları

`index.html` üzerinden Google Fonts CDN aracılığıyla yüklenen tüm yazı tipleri **SIL Open Font License 1.1 (OFL-1.1)** kapsamında lisanslıdır:

| Yazı Tipi Ailesi | Kullanıldığı Temalar / Alanlar | Resmî Lisans & Kaynak Bağlantısı |
| :--- | :--- | :--- |
| **Cormorant Garamond** | Platform ana/alt başlıkları (`--yazi-serif`), Vintage Baroque, Romantic, vitrin ve giriş törenleri | [SIL OFL-1.1 (`OFL.txt`)](https://github.com/google/fonts/blob/main/ofl/cormorantgaramond/OFL.txt) |
| **Plus Jakarta Sans** | Platform ana gövde metni (`--yazi-duz`), Minimalist, Enerjik Editorial, Romantic gövde ve törenler | [SIL OFL-1.1 (`OFL.txt`)](https://github.com/google/fonts/blob/main/ofl/plusjakartasans/OFL.txt) |
| **Lora** | Vintage Baroque ana gövde ve not alanları, Romantic yedek yığını | [SIL OFL-1.1 (`OFL.txt`)](https://github.com/google/fonts/blob/main/ofl/lora/OFL.txt) |
| **Playfair Display** | Enerjik Editorial başlıkları, `eglenceli` tema törenleri ve Teşekkür çok dilli tipografi katmanı | [SIL OFL-1.1 (`OFL.txt`)](https://github.com/google/fonts/blob/main/ofl/playfairdisplay/OFL.txt) |
| **Dancing Script** | Romantic açılış/imza metinleri, vitrin minyatürü ve `romantik` tema törenleri | [SIL OFL-1.1 (`OFL.txt`)](https://github.com/google/fonts/blob/main/ofl/dancingscript/OFL.txt) |
| **Great Vibes** | Romantic el yazısı yığını ve `romantik` tema törenlerinde `Dancing Script` yedeği | [SIL OFL-1.1 (`OFL.txt`)](https://github.com/google/fonts/blob/main/ofl/greatvibes/OFL.txt) |
| **Pinyon Script** | Vintage Baroque kaligrafi vurguları (`.vin-script-vurgu`) ve Romantic el yazısı yedeği | [SIL OFL-1.1 (`OFL.txt`)](https://github.com/google/fonts/blob/main/ofl/pinyonscript/OFL.txt) |

> **Sistem yedek yazı tipleri:** CSS yığınlarında yer alan `Georgia`, `Times New Roman`, `-apple-system`, `BlinkMacSystemFont`, `'Segoe UI'`, `ui-monospace`, `SFMono-Regular`, `Menlo`, `Monaco`, `Consolas` ve genel CSS aile adları yalnızca işletim sistemi/tarayıcı yerleşik yedekleridir; projeye indirilen veya CDN'den yüklenen harici varlıklar değildir.

---

## F. Kullanılan Teknolojiler ve Kütüphaneler

Projenin `package.json` dosyasında yer alan gerçek bağımlılıklar ve sistem bileşenleri aşağıdadır:

| Teknoloji / Paket | Sürüm / Tür | Projedeki Görevi |
| :--- | :--- | :--- |
| **React** (`react`, `react-dom`) | `^19.0.0` | Bileşen tabanlı kullanıcı arayüzü, Context API (`OlusturmaBaglami`, `DilBaglami`) ile durum yönetimi |
| **React Router DOM** (`react-router-dom`) | `^7.1.0` | İstemci tarafı yönlendirme (`BrowserRouter`, alt dizin uyumlu `basename`), oluşturma akışı ve alıcı sayfaları (`/hediye/:siteKodu`) |
| **Vite** (`vite`) & **`@vitejs/plugin-react`** | `^6.0.0` / `^4.3.4` | Hızlı geliştirme sunucusu, üretim derlemesi (`dist/`) ve Türkçe karakterli varlıklar için özel Unicode NFC/NFD middleware eklentisi |
| **Node.js Test Runner** (`node --test`) | Dahili Node modülü (`node:test`) | `tests/*.test.mjs` altındaki 146 otomatik birim, doğrulama, güvenlik ve şablon eşlik testi |
| **HTML5 / CSS3 / SVG / 2D Canvas** | Tarayıcı Web API | Özel gün giriş törenleri (3D CSS perspektif, SVG yol çizimleri, Canvas kıvılcım motoru) ve tema stilleri |
| **LocalStorage & IndexedDB** | Tarayıcı Depolama API | Metin taslaklarının (`localStorage`) ve fotoğraf/video `Blob` dosyalarının (`dijital_hediye_medya_db_v1` IndexedDB deposu) tarayıcıda tutulması |
| **Supabase (PostgreSQL + Private Storage + Deno Edge Functions)** | Backend Altyapısı | `hediye_siteleri`, `hediye_medyalari` ve hız sınırı tabloları; `site-yayinla` ve `site-erisim` sunucu işleyicileri; özel medya kasası (`hediye-medyalari`) |
| **GitHub Actions & GitHub Pages** | CI/CD ve Statik Barındırma | `main` dalına her gönderimde otomatik test, üretim derlemesi ve statik site dağıtımı |

---

## G. Teknik Mimari

Proje sunumu sırasında 5 dakikada anlaşılır biçimde aktarılabilecek ana mimari yapı şu beş katmandan oluşur:

### 1. İstemci Yapısı ve Durum Yönetimi
Uygulama giriş noktası [`src/Uygulama.jsx`](src/Uygulama.jsx) üzerinden tüm platformu iki temel sağlayıcı ile sarar:
- **`DilBaglami` ([`src/baglam/DilBaglami.jsx`](src/baglam/DilBaglami.jsx)):** Türkçe (`tr`) ve İngilizce (`en`) çeviri sözlüklerini ([`src/ceviriler/metinler.js`](src/ceviriler/metinler.js)) yönetir.
- **`OlusturmaBaglami` ([`src/baglam/OlusturmaBaglami.jsx`](src/baglam/OlusturmaBaglami.jsx)):** Kullanıcının seçtiği özel günü, temayı, slot metinlerini, medya listesini ve fotoğraf kadraj verilerini yönetir. Metin taslakları `localStorage` üzerinde (`dijital_hediye_olusturma_durumu_v1`), büyük boyutlu fotoğraf ve video dosyaları ise tarayıcı sekmesi yenilense bile kaybolmaması için **IndexedDB**'de (`dijital_hediye_medya_db_v1`, [`medyaDeposu.js`](src/veri/medyaDeposu.js)) saklanır. Yayınlama başarıyla tamamlandığında hem `localStorage` hem IndexedDB taslağı otomatik temizlenir.

### 2. Şablon-Yuva (Template-Slot) Sistemi ve İstemci–Sunucu Eşliği
KUTLA her özel gün × tema ikilisini `sablonTanimlari.js` içinde tanımlı bir şablona bağlar ve görsel bileşene (`MinimalistEditorialSite`, `VintageEditorialSite`, `RomanticEditorialSite`, `EnerjikEditorialSite`) bu sözlük üzerinden içerik aktarır. Aynı şablon ve slot kuralları sunucudaki [`supabase/functions/_shared/sablonDogrulama.ts`](supabase/functions/_shared/sablonDogrulama.ts) içinde de tanımlıdır; böylece istemcide engellenen eksik veya geçersiz bir medya/metin yüklemesinin sunucuyu aşması önlenir.

### 3. Ortam Animasyon Motoru ve Bağımsız Giriş Törenleri
- **Sayfa İçi Motor ([`OrtamAnimasyonMotoru.jsx`](src/bilesenler/onizleme/OrtamAnimasyonMotoru.jsx)):** Aktif şablonun bölümlerine yerleştirilen dekoratif katmanları çalıştırır; DOM üzerindeki gerçek medya/metin kutularını `getBoundingClientRect()` ve `ResizeObserver` ile ölçerek görsellerin üzerine denk gelen parçacıkları güvenli kenar boşluklarına taşır.
- **Giriş Törenleri (`src/bilesenler/erisim/*`):** Ortam motorundan tamamen bağımsız olarak yalnızca [`AliciSayfasi.jsx`](src/sayfalar/AliciSayfasi.jsx) içinde **şifre doğrulama geçildikten sonra** çalıştırılır. Tek seferlik `useGirisToreniKontrolu` kancasıyla zamanlayıcıları yönetir, tören sırasında sayfa kaydırmasını (`body.style.overflow = 'hidden'`) kilitler ve tören bitiminde ya da `Atla` tıklamasında kilidi temizler.

### 4. Veritabanı, Erişim Güvenliği ve Hız Sınırı
Veritabanı şeması ([`supabase/schema.sql`](supabase/schema.sql) ve `supabase/migrations/*.sql`) dört ana tablo üzerine kuruludur:
- `hediye_siteleri`: Yayınlanan sitenin meta verisi, şablon kimliği, slot metinleri ve şifre özeti (`sifre_ozeti`, `sifre_tuzu`, `yayinlama_anahtari_ozeti`)
- `hediye_medyalari`: Sitenin `id`'sine `ON DELETE CASCADE` ile bağlı fotoğraf/video kayıtları, MIME/boyut/kadraj/slot bilgileri
- `erisim_denemeleri` ve `yayinlama_istekleri`: Kötüye kullanım önleme tabloları.

Tarayıcıdan doğrudan Supabase tablolarına okuma/yazma RLS (Row Level Security) politikalarıyla kapalıdır; tüm hassas işlemler `service_role` yetkisiyle çalışan iki Edge Function üzerinden gerçekleşir ([`supabase/config.toml`](supabase/config.toml) içinde `verify_jwt = false` ayarlıdır çünkü kullanıcı hesabı olmadan anonim yayın ve şifreli erişim desteklenir; güvenlik fonksiyon içi parola/token doğrulaması ile sağlanır):
- Parolalar **120.000 iterasyonlu PBKDF2-SHA256** ile özetlenir ve zaman-sabit (`zamanSabitEsitMi`) karşılaştırmayla doğrulanır ([`guvenlik.ts`](supabase/functions/_shared/guvenlik.ts)).
- İstemci IP adresleri düz metin saklanmaz; **SHA-256** özetine çevrilerek hız sınırlamada kullanılır:
  - Yayınlama başlatmada 15 dakikada en fazla **10 istek**
  - Şifre doğrulamada site kodu + IP özeti başına 15 dakikada **5 hatalı deneme** (aşılırsa **15 dakika** kilit; başarılı girişte deneme kaydı sıfırlanır)
- Medya dosyaları özel (`private`) **`hediye-medyalari`** kovasında tutulur; yalnızca şifre doğrulamasını geçen alıcıya **1 saat (`3600` saniye)** geçerli imzalı bağlantı (`createSignedUrls`) döndürülür ([`site-erisim/isleyici.ts`](supabase/functions/site-erisim/isleyici.ts)).

### 5. İki Aşamalı Yayınlama Akışı (`site-yayinla`)
1. **`islem: 'baslat'` ([`site-yayinla/isleyici.ts`](supabase/functions/site-yayinla/isleyici.ts)):** Hız sınırı, şablon slot bütünlüğü, içerik ve medya meta verileri doğrulanır; benzersiz 12 karakterli `siteKodu` ve tek kullanımlık `yayinlamaAnahtari` üretilir. Medyalı siteler `hazirlaniyor` durumunda açılır ve her dosya için imzalı yükleme adresi (`createSignedUploadUrl`) döndürülür.
2. **Doğrudan Depo Yüklemesi:** İstemci (`yayinlamaServisi.js`) medya `Blob`'larını doğrudan özel depolamaya yükler.
3. **`islem: 'tamamla'`:** Sunucu, tek kullanımlık yayınlama anahtarını kontrol eder ve beklenen tüm dosyaların Storage'da gerçek `mimetype` ve boyut sınırlarıyla mevcut olduğunu `storage.list(...)` üzerinden doğruladıktan sonra sitenin durumunu `yayinda` olarak günceller. Herhangi bir aşamada hata olursa eksik `hazirlaniyor` kaydı ve yetim kalan dosyalar sunucu tarafından geri temizlenir.

---

## H. Yayınlama

Proje **GitHub Pages** üzerinde statik tek sayfa uygulaması (SPA) olarak yayınlanmaktadır:

- **Canlı Adres:** [https://kardelenbilgin15-del.github.io/dijital-hediye-platformu/](https://kardelenbilgin15-del.github.io/dijital-hediye-platformu/)
- **Alt Dizin (`base`) Yapılandırması:** [`vite.config.js`](vite.config.js) geliştirme modunda `/` kullanırken, `build` / `production` modunda GitHub Pages proje yoluna uygun olarak `/dijital-hediye-platformu/` taban yolunu ayarlar. Ayrıca macOS APFS diskindeki NFD kodlu Türkçe dosya adlarıyla Linux/tarayıcı NFC URL isteklerinin uyumsuzluk yaşamaması için özel `unicodeStatikVarlikEklentisi` eklentisini içerir.
- **SPA Alt Rota Yönlendirmesi:** `BrowserRouter` (`basename={uygulamaTabanYoluAl()}`) kullanıldığı için `/olustur` veya `/hediye/<site_kodu>` gibi adreslere doğrudan girildiğinde veya sayfa yenilendiğinde GitHub Pages'in sunduğu [`public/404.html`](public/404.html) devreye girer; yolu `?/` sorgusuna kodlayarak köke yönlendirir ve [`index.html`](index.html) içindeki betik bu yolu `window.history.replaceState` ile tarayıcı geçmişine geri yazar.
- **Otomatik CI/CD (`.github/workflows/deploy.yml`):** `main` dalına yapılan her push veya manuel tetiklemede GitHub Actions üzerinde iki iş çalışır:
  1. **Test and Build:** Node.js 24 ile `npm ci`, `npm test` (tüm otomatik testler), GitHub Secrets üzerinden `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` doğrulaması, `npm run build` ve `dist/` + `404.html` üretimi doğrulanıp `actions/upload-pages-artifact@v4` ile yüklenir.
  2. **Deploy to GitHub Pages:** Test ve derleme hatasız tamamlanırsa `actions/deploy-pages@v4` ile yayınlanır.
- **Geliştirme QA Yollarının Hariç Tutulması:** Yalıtılmış geliştirme önizleme kum havuzları yalnızca `import.meta.env.DEV` altında etkindir; üretim derlemesinde Vite tree-shaking ile paketten tamamen çıkarılır.

---

## I. Projenin Geliştirilme Süreci

Proje kademeli ve test güdümlü bir yöntemle geliştirilmiştir:

1. **Temel Platform, Taslak ve Güvenlik Mimarisi:** Ana sayfa, 6 adımlı oluşturma sihirbazı, IndexedDB + `localStorage` taslak senkronizasyonu, Supabase PostgreSQL şeması, Edge Function hız limitleri, PBKDF2-SHA256 parola özetleme ve geçici imzalı URL erişim akışı kuruldu.
2. **Şablon-Yuva Sistemi ve 4 Aktif Tema:** Minimalist (editöryal siyah-beyaz Kanva v2), Vintage Baroque (5 bölümlü parşömen & altın çerçeveli tasarım), Romantic (suluboya & Polaroid katmanlı tasarım) ve Enerjik Editorial (CSS renk bloğu & marquee dergi düzeni) temaları istemci/sunucu slot eşliğiyle tamamlandı ve kullanılmayan eski tema seçenekleri arşivlendi.
3. **Marka Kimliği ve Responsive Kalite:** Kutla logosu, favicon/Apple touch ikonları, iki dilli (`tr`/`en`) arayüz metinleri, fotoğraf kadraj/yakınlaştırma düzenleyicisi ve tüm ekran boyutlarına uyumlu responsive kırılımlar uygulandı.
4. **Özel Gün Ortam Animasyonları ve Giriş Törenleri:** 10 özel gün × 4 tema için ortak ortam animasyon motoru (medya ve metin çakışma koruma kancasıyla), Doğum Günü dilek & mum üfleme töreni (Faz 33), Yıldönümü / Sevgililer Günü / Anneler Günü törenleri (Faz 34) ve kalan 6 özel gün için revize edilmiş giriş törenleri (Faz 35 / 35.1) eklendi.
5. **Dağıtım ve Doğrulama:** GitHub Actions + GitHub Pages altyapısı devreye alındı. Proje deposunda `npm test` ile çalışan **146 otomatik test** (güvenlik, şablon eşliği, tema izolasyonu, marka/favicon, GitHub Pages/Actions ve tüm tören kuralları) bulunmaktadır. Geliştirme sürecinde tüm sahneler ve alıcı akışı masaüstü (`1440×900`) ve mobil (`390×844`) çözünürlüklerde canlı tarayıcı (headless Chromium) denetimlerinden geçirildi ve uçtan uca üretim denemelerinin ardından geçici test verileri temizlendi.

---

## J. Gelecekte Geliştirilebilecek Özellikler

Şu anda projede **yer almayan**, ancak platformu bir sonraki aşamada büyütebilecek gerçekçi geliştirme alanları:

- **İsteğe Bağlı Arka Plan Müziği / Ses Tasarımı:** Hediye açılışında veya sayfa gezintisinde kullanıcı kontrollü, hafif arka plan melodisi veya ortam sesi seçimi eklenmesi.
- **Özel Alan Adı ve Kısa Bağlantı Desteği:** `/hediye/<site_kodu>` yerine alıcı adına özel kısa bağlantılar veya QR kod kartı çıktısı (yazdırılabilir hediye kartı PDF/PNG) üretimi.
- **Hediye Süresi ve Erişim Yönetimi:** Hazırlayan kişinin belirlediği bir tarihte açılan *"zaman kapsülü"* modu veya isteğe bağlı geçerlilik süresi / yeniden düzenleme anahtarı mekanizması.
- **Otomatik Medya Sıkıştırma (İstemci Ön İşleme):** 10 MB / 50 MB yükleme sınırına yaklaşan fotoğraf veya videolar için yükleme öncesinde tarayıcıda kalite dostu boyut küçültme.
- **Alıcı Tepki / Teşekkür Notu:** Alıcının hediyeyi gördükten sonra hazırlayana tek seferlik şifreli bir geri yanıt bırakabilmesi.
