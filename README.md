# Property of Nobody

**Canlı site:** https://omeroneal.github.io/property-of-nobody/
**Depo:** https://github.com/OmerOneal/property-of-nobody

YÖBİ2213 Web Tasarım Laboratuvarı, Hafta 12 projesi. Bireysel çalışma.

Property of Nobody, kurgusal Zeytin Apartmanı'nda geçen, tamamen İngilizce bir dedektiflik oyunudur. Oyuncu apartmanın gece kapıcısıdır. Giriş katındaki kayıp eşya kutusunda sahibi olmayan eşyalar bekler. Oyuncu her eşyayı gece boyunca doğru dairenin kapısına götürmeye çalışır. Eşyalar teslim edildikçe apartmanda unutulmuş bir gecenin hikâyesi ortaya çıkar.

## Fikir

Oyunun ana sorusu şudur: "Bu eşyaların sahibi kim?" Her eşyanın üzerinde elle yazılmış bir tamir fişi vardır. Fişteki ipucu (perde rengi, saat, kat) oyuncuya hangi dairenin penceresine bakması gerektiğini söyler. Üç gece sürer. Her gece ipucu türü zorlaşır:

- **1. gece:** perde rengi.
- **2. gece:** perde rengi çifti ve saat. Pencere ışıkları bu gece titrer ve söner.
- **3. gece:** bütün perdeler küle döner, ipucu yalnızca kat ve saattir.

Kapıda kiracılarla konuşulur. Her kiracının kendine özgü bir konuşma biçimi vardır (biri son sözcüğü tekrar eder, biri yalnızca soru sorar, biri fısıldar, biri bağırır). Söyledikleri **Defter**'e (Casebook) kaydedilir ve bazı ifadeler birbiriyle çelişir. Üç gecenin sonunda oyuncu defteri açar, bir suçlu seçer ve defterdeki kanıtlardan üçünü masaya koyar. Seçime göre üç farklı son vardır:

- **The Night Shift Ends:** doğru suçlu ve doğru kanıtlar. Gerçek hikâye anlatılır.
- **Another Night:** yanlış suçlama. Gece 1'e dönülür.
- **Property of Nobody:** defteri kapatmak ya da çok fazla yanlış teslim. Kimse suçlanmaz.

Hikâyenin gerçeği gerçekçi de, doğaüstü de okunabilecek şekilde bilerek belirsiz bırakılmıştır.

**Açılış akışı.** Oyun bir başlık ekranıyla açılır. "Begin" ile üç panelli bir prolog oynar (ilk panelin arkasında kısa, sessiz bir video vardır), "Skip the prologue" ile doğrudan oyuna geçilir. Her gece başlamadan önce o geceyi tanıtan kısa bir kart gösterilir. Başlık ekranı ve prolog yalnızca sayfa ilk açıldığında çıkar, "Begin again" sonrasında tekrar etmez.

## İmza etkileşim

**Zaman çubuğu ve büyüteç.**

- Ekrandaki zaman çubuğu 18:00 ile 06:00 arasında gezdirilir. Cephe görseli gündüz, akşam ve gece arasında yumuşakça geçiş yapar ve dairelerin pencereleri saate göre yanıp söner.
- Eşya fişindeki ipucu gözle okunamaz. Büyüteç fişin üstüne getirilince metin görünür. Büyüteç, imleç ya da odak ayrıldığında son konumunda kalır.
- Oyuncu fişi okur, çubuğu doğru saate çeker, o saatte yanan pencereyi bulur ve tıklar.

Yani oyunun asıl eylemi, "saati ayarla, ışığı bul, kapıyı çal" döngüsüdür.

## Görsel dil

- Tema: kasvetli, gotik, hafif kaotik bir apartman gecesi. Eskitilmiş, suluboya hissi veren, elle boyanmış bir görünüm.
- Kiracılar yalnızca zincirli kapının aralığından, elle boyanmış portreler olarak görünür. Gerçek yüz yoktur. Kapıcı hiçbir zaman yüzüyle gösterilmez.
- Görsellerde yazı yoktur. Tüm metin HTML/CSS ile eklenir ve yazı daktilo efektiyle belirir.
- Yazı tipleri: başlıklar için **Pirata One**, gövde metni için **IM Fell English**, tamir fişleri için **Special Elite** (daktilo hissi). Rakamlar, Pirata One'da okunaksız çıktığı için IM Fell English ile yazılır.
- Dört iç ses, defterde ve kapı konuşmalarında farklı renklerle ayrılır: DUTY (kehribar), DREAD (çelik mavisi), TALLY (zeytin), HOUSE (pas rengi, küçük harf).
- Renk paleti: kirli yeşil, pas, kehribar ve soluk mavi.
- **Ses:** ses tamamen kapalı başlar, başlık ekranındaki ya da üst çubuktaki "Sound" düğmesiyle açılır. Ortam sesi ağır, bunaltıcı bir alt frekans uğultusu, uyumsuz tonlar ve düzensiz aralıklarla gelen tedirgin edici sesler (metal sürtünmesi, gümbürtü, vınlama, kesik kesik glitch) üzerine kuruludur. Her düğme tıklaması her seferinde farklı, bozuk ve metalik bir ses çıkarır. Doğru ve yanlış teslim, kapı vurma ve gece çanı ayrı seslerdir.

## Teknolojiler

- HTML, CSS ve sade (vanilla) JavaScript. Derleme adımı ve framework yoktur.
- **GSAP 3.12.5** (CDN üzerinden): ekran geçişleri ve animasyonlar.
- **Web Audio API:** bütün sesler tarayıcıda, kod ile üretilir (osilatör, filtre, gürültü, bozucu ve limiter). Projede hiçbir ses dosyası ve ses kütüphanesi yoktur.
- Google Fonts: Pirata One, IM Fell English, Special Elite.
- Veri odaklı yapı: hikâye metinleri oyun mantığından ayrı dosyalarda tutulur (`flats.js`, `items.js`, `clues.js`, `dialogues.js`, `endings.js`, `scene-data.js`, `texts.js`). Oyun kuralları (`night.js`, `deliver.js`, `accusation.js`) bu verileri okur. Başlık ekranı (`title.js`), sahne motoru (`scenes.js`) ve ses (`sound.js`) ayrı modüllerdir.
- Erişilebilirlik: `prefers-reduced-motion` açıkken animasyonlar ve video kapanır, ekranlar klavyeyle (Enter, Space) kullanılabilir, düğmelerde `aria` nitelikleri vardır. Telefon ekranı için düzen uyarlanmıştır.
- Önbellek: tarayıcının eski dosyaları göstermesini önlemek için betik ve stil bağlantılarında sürüm numarası kullanılır.
- GitHub Pages ile yayınlanmıştır (yalnızca statik dosyalar).
- Tek bir dış kütüphane (GSAP) kullanılmıştır, ders sınırı olan üçün altındadır.

## Yapay zekâ kullanımı

- **Fikir, hikâye ve diyalog:** Claude ile sohbet ederek birlikte geliştirdim. Hikâyenin çatısını, kiracıların konuşma biçimlerini ve üç sonu bu süreçte kurduk.
- **Görseller ve video:** Google Flow ile üretildi. Her görselin istemini (prompt) yazdım, çıktıları seçtim ve düzenledim. Prolog videosu, yine Flow'da kendi ürettiğim bir görselden hareketlendirildi. İndirilmiş hazır görsel, video ya da stok içerik kullanılmadı.
- **Kod:** Antigravity IDE içinde Claude Code ile adım adım yazıldı. Her adımın istemini hazırlayıp çıktıyı tarayıcıda test ettim, hataları geri bildirdim ve düzelttirdim. Sesin sentez fikrini, referansını ve ne kadar rahatsız edici olacağını ben belirledim.
- **Kontrol:** Oyunun mantığını, hikâye ve ipuçlarının tutarlılığını ve her ekranın nasıl çalıştığını açıklayabilirim.

## Zorluklar

- **Fiş yazılarının taşması.** Tamir fişlerindeki metin, etiketin içine sığmıyor ya da ip deliğinin üstüne biniyordu. Etiket boyutlarını görsellerin üzerinde tek tek ölçüp etiket modeline genişlik, yükseklik, eğim ve delik konumu ekleyerek çözdüm.
- **Rakamların okunmaması.** Pirata One yazı tipinde "18:00" gibi rakamlar karışıyordu. Rakamlar için ayrı bir yazı tipi kullandım.
- **Büyüteç kaybolması.** Sekme değiştirince büyüteç kayboluyordu. Son konumunda kalacak şekilde düzelttirdim.
- **İpuçlarının adil olması.** Her gecede, ipucu saatinde yalnızca doğru dairenin yandığını doğrulayan bir kontrol yazdırdım.
- **Önbellek.** Siteyi yayınladıktan sonra, tarayıcı eski stil ve betik dosyalarını göstererek yeni ekranları bozuyordu. Dosya adlarına sürüm numarası ekleyerek çözdüm.
- **Ses.** Tarayıcılar sesin kendiliğinden başlamasına izin vermez, bu yüzden ses yalnızca bir düğmeye basılınca açılır ve varsayılan olarak kapalıdır. Ses hata verirse oyun sessizce devam eder.
- **Test ortamı.** Oyunun üç gecesini ve sonlarını hızlı denemek için küçük test kısayolları ekledim (`?night=2`, `?ending=truth` gibi). Normal giriş her zaman başlık ekranıyla ve 1. geceyle başlar.

## Kaynaklar ve lisanslar

- Görsellerin ve prolog videosunun tamamı Google Flow ile üretilmiştir (AI üretimi, özgün). Gerçek kişi, marka ve logo yoktur.
- Sesler tarayıcıda Web Audio API ile sentezlenir. Dış ses dosyası ya da örnek (sample) kullanılmamıştır.
- Yazı tipleri: [Pirata One](https://fonts.google.com/specimen/Pirata+One), [IM Fell English](https://fonts.google.com/specimen/IM+Fell+English), [Special Elite](https://fonts.google.com/specimen/Special+Elite). Hepsi Google Fonts üzerinden açık lisanslıdır (SIL Open Font License ya da Apache 2.0).
- [GSAP](https://gsap.com/) (standart GreenSock lisansı, ücretsiz kullanım).
- Hikâye, diyaloglar ve kod bu projeye özgüdür.
