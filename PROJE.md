# Property of Nobody

## Fikir
Zeytin Apartmanı'nın gece kapıcısısın. Her gece lobide yeni eşyalar beliriyor: kimse getirdiğini görmemiş. Eşyaları büyüteçle incelersin, ipuçları ve zaman çubuğuyla doğru kapıyı bulursun ve kapıdan kiracılarla konuşursun. Herkes bir şey saklıyor; hepsinin ucu 7. daireye, bir gece iz bırakmadan giden eski kiracıya çıkıyor. Üç gece sonunda suçlamayı yaparsın. Büyük kıvrım: suçlu kapıcının, yani senin kendin. Ton hem doğaüstü hem gerçekçi; oyun hangisi olduğunu söylemez.
Hikâyenin tamamı (gerçek, karakterler, kanıtlar, sonlar) HIKAYE.md'de. O dosya spoiler içerir; oyun hiçbir yerde gerçeği erken söylemez.

## Kimin için
Sınıf jürisi ve arkadaşlar. Telefonda ya da bilgisayarda 15-20 dakikalık, atmosferik bir bulmaca oyunu.

## Dil
Oyundaki bütün metinler İngilizce (arayüz, eşya notları, defter, sonlar). Metinler kodun içine dağılmasın: tek bir dosyada (texts.js) dursun. Rapor (README.md) ders gereği Türkçe yazılır.

## His
Gece yarısı terk edilmiş bir lobi: kasvetli, dağınık, tekinsiz; üstüne dedektiflik merakı. Yavaş yavaş huzursuzluk veren, kaotik bir apartman. Kan ya da şiddet yok; korku ortamdan, sessizlikten ve ima edilenden geliyor. Karakterlerin yüzü yok: yalnızca kapıdan gelen ses ve yazı.

## İmza etkileşimi
Zaman çubuğunu kaydırdıkça bina gündüzden geceye döner ve pencereler sırayla yanar; fareyle gezdirilen büyüteç eşyanın etiketindeki gizli ipucunu gösterir.
Tek cümle: "Eşyayı büyüteçle incele, saati bul, o saatte hangi pencere yanıyorsa eşya oranın."

## Oyun yapısı ve süre
Hedef: 3 gece x 4 eşya = 12 eşya, toplam 20-25 dakika. Eşyalar, daireler, ipuçları ve diyaloglar kod yerine veri dosyalarında tutulur (items.js, flats.js, dialogues.js, texts.js); yeni eşya ya da replik eklemek sadece veri eklemek olsun.

Daireler (pencere ızgarası, soldan sağa): Flat 1 ve 2 zemin kat, Flat 3 ve 4 birinci kat, Flat 5 ve 6 ikinci kat. Her dairenin perde rengi ve ışığının yandığı saat aralıkları vardır. Gizli bir 7. daire (binanın arka tarafı, bodrum merdiveninin yanı) cephede görünmez.

**Bir eşyanın turu:** (1) lobide kutudan eşyayı seç, (2) büyüteçle etiketi incele, ipucunu oku, (3) binaya dön, zaman çubuğuyla doğru pencereyi bul, (4) pencereye tıklayıp o dairenin kapısına git, (5) kiracıyla konuş: 3 sorudan seç (eşya, komşular, 7. daire), (6) "Deliver" de: doğruysa ek bir ifade açılır, yanlışsa hata sayacı artar. Her ifade deftere (dosyaya) yazılır.

- **Gece 1: Öğretici.** İpucu: renk. Eşyadaki renkli parça bir dairenin perde rengiyle eşleşir. Her daire kendi renginde.
- **Gece 2: Perdeler değişti.** Altı daire üç renge dağıtılır: mor {1, 5}, turuncu {3, 6}, yeşil {2, 4}. İpucu: renk + saat; aynı renkteki iki daireden yalnızca biri o saatte yanıyor. Işıklar titreyip söner. Gece sonunda Daire 4 ve 6 boşalır.
- **Gece 3: Pencereler yalan söylüyor.** Bütün perdeler aynı renk. İpucu: kat + saat. Boşalan Daire 4 ve 6'nın ışıkları yine de yanar (yalancı pencereler). Bir eşya (cerceve) hiçbir daireye ait değil: doğru hamle onu "Property of Nobody" kutusunda tutmak. Son eşya fener kapıcının kendisinin.
- **Hata sayacı:** Her gecede 3 yanlış teslim hakkı ("The building is watching"). Dolarsa gece baştan başlar. Toplam hata sayısı sonların son paragrafını değiştirir.
- **Suçlama (Gece 3 sonu):** şüpheli seç (altı kiracı, "The caretaker" ya da "The building") + defterden 3 kanıt kartı ekle. Üç son: doğru, yanlış, sessizlik. Ayrıntılar HIKAYE.md'de.

## Eşya dağılımı (sahipleri HIKAYE.md'de)
- **Gece 1 (renk):** semsiye (kırmızı, Daire 1), anahtarlik (mavi, Daire 2), kitap (sarı, Daire 3), tencere-kapagi (yeşil, Daire 4)
- **Gece 2 (renk + saat):** atki (mor, Daire 1), tavsan (mor, Daire 5), gozluk-kutusu (turuncu, Daire 6), muzik-kutusu (yeşil, Daire 4)
- **Gece 3 (kat + saat; perdeler aynı renk):** saat (Daire 2, 22:10), eldiven (Daire 3), cerceve (sahibi yok), fener (kapıcının kendi)

## Diyalog tarzı ve ara sahneler
Kapıdan konuşma metin ağırlıklı ve iç seslidir (ilham: Disco Elysium; yapı ilham, isimler, karakterler, görseller ve hikâye tamamen özgün, birebir kopya yok).
- **Kapı ekranı:** zincirli kapının aralığından kiracı portresi (görsel), yanında metin paneli, altta numaralı seçenekler. Kiracının replikleri kendi renginde.
- **İç sesler:** kapıcının kafasındaki dört ses ifadeler arasına kısa satırlar sokar, her birinin kendi rengi ve adı var: DUTY (kurallara bağlı, amber), DREAD (korku, çelik mavisi), TALLY (sayar, saatleri ve sayıları hatırlar, olgu ipuçları verir, zeytin), HOUSE (bina konuşuyor, kısa ve tekinsiz, pas rengi). DREAD ve HOUSE kıvrımı ima eder.
- **Ara sahneler:** yatay panel dizileri, yazı makinesi metni, kod animasyonu (yavaş yakınlaşma, titreyen ışık) ve en çok 3 video. Prolog (elektrik kesilen gece, belirsiz), gece başı kartları, gece sonu vinyetleri, sonların kapanış sahneleri ve doğru sondaki tekrar sahnesi. Ayrıntılar HIKAYE.md'de.

## Animasyonlar
Oyun animasyon içerir; hepsi kodla (GSAP ve CSS) yapılır, video gerekmez: gündüzden geceye geçiş, pencere ışıklarının yanıp sönmesi ve titremesi, cephenin üstünde süzülen sis, büyüteç, ekran geçişleri, yazı makinesi efekti, yanlış teslimde zil sarsıntısı, gece sonunda gün doğumu. Hareketi azaltmayı seçenlerde animasyonlar durur. Ara sahnelerde en çok 3 kısa Flow videosu kullanılır (prolog, final tekrarı, sabah kapanışı); her biri 5-8 saniye, H.264 MP4, 720p, 3 MB altı, sessiz; her videonun durağan bir yedeği olur ve video yüklenmezse sahne durağan oynar.

## Dosya (Casebook)
Oyuncunun öğrendiklerini yazan defter paneli, artık bir vaka dosyası: gözlemlenen perde renkleri, hangi dairenin hangi saatlerde yandığı, teslim edilen eşyalar, her kiracının ifadeleri, çelişkiler ve kanıt kartları. Çelişkili iki ifadeyi işaretleyebilir. Gece 3'ün çözümü ve suçlama ekranının kaynağı. Kodla çizilir, görsel gerektirmez.

## Bölümler
1. Title screen: kapıcı kulübesi, "Start the shift" düğmesi.
2. Building: cephe, zaman çubuğu (18:00 - 06:00), pencerelere tıklama.
3. Lobby: lobi görseli, "lost property box" paneli.
4. Inspection: eşyayı tam ekran inceleme ve büyüteç.
5. Door: kiracıyla kapıdan konuşma ve "Deliver".
6. Casebook: defter, ifadeler, kanıtlar.
7. Night summary: gece sonu özeti ve sabah ekranı.
8. Accusation ve final: şüpheli + 3 kanıt, üç son.

## Diğer etkileşimler
- Pencereye tıklayıp "deliver here"
- Eşya seçme ve kutuya geri koyma
- Titreyen ışıklar ve kesintiler (Gece 2 ve 3)
- Ses düğmesi (kapalı başlar)
- Sonuçlar ve en iyi sonuç tarayıcıda saklanır

## Görsel dil
- Tarz: karanlık, kirli ve dokulu gouache illüstrasyon; kalın kâğıt tanesi, mürekkep lekeleri; çürümüş bir 1970'ler Türkiye apartmanı.
- Renkler (başlangıç önerisi; görsellerden netleşecek): kömür siyahı-laciverti #0E1020, soluk çelik mavisi #2B3350, hastalıklı zeytin #5E6A45, pas kızılı #8C3B2A, tek sıcak vurgu pencere ışığı #FFB347.
- Yazı tipleri (Google Fonts): Playfair Display (başlıklar), Nunito (metin). Metinler İngilizce olduğu için başka bir kasvetli yazı tipi de seçilebilir.
- Stil cümlesi: "Dark moody gouache illustration with heavy paper grain and ink-like smudges, desaturated indigo, soot black and sickly olive palette with a single warm amber accent, oppressive uncanny atmosphere, decaying 1970s Turkish apartment block, no people, no text, no logos."
- Kural: görsellerde yazı yok, yazılar kodla basılır. Gerçek kişi yüzü yok; çizilen karakterler hayalidir. Kiracılar yalnızca zincirli kapının aralığından, yüzünün bir kısmı gölgede görünür (portre). Kapıcı (oyuncu) hiç yüz göstermez: en fazla yüzsüz bir siluet ya da gölge. Apartmanın kedisi tekrar eden bir tanıktır.

## Üretilecek görseller
| Dosya | Oran | Ne işe yarayacak | Durum |
|---|---|---|---|
| cephe-gunduz.png | 16:9 | Binanın gündüz hali; 6 pencere | üretildi |
| cephe-aksam.png | 16:9 | Aynı bina, gün batımı | üretildi |
| cephe-gece.png | 16:9 | Aynı bina, gece; ışıklar kodla | üretildi |
| lobi.png | 16:9 | Lobi arka planı | üretildi |
| sabah.png | 16:9 | Sabah, bitiş ekranı | üretildi |
| semsiye.png, anahtarlik.png, kitap.png | 16:9 | Eşyalar 1-3 | üretildi |
| atki.png, gozluk-kutusu.png, tencere-kapagi.png | 16:9 | Eşyalar 4-6 | üretildi |
| tavsan.png | 16:9 | Eşya 7 (Gece 2); mor kurdele | üretildi |
| muzik-kutusu.png | 16:9 | Eşya 8 (Gece 2); yeşil boya detayı | üretildi |
| saat.png | 16:9 | Eşya 9 (Gece 3); çalar saat | üretildi |
| eldiven.png | 16:9 | Eşya 10 (Gece 3) | üretildi |
| cerceve.png | 16:9 | Eşya 11 (Gece 3); boş, kırık çerçeve, sahibi yok | üretildi |
| fener.png | 16:9 | Eşya 12 (Gece 3); kapıcının kendi feneri | üretildi |
| bos-daire.png | 16:9 | Gece 3'teki boş daire sahnesi | üretildi |
| portre-hatice.png, portre-cemil.png, portre-nermin.png | 16:9 | Kapı aralığından kiracı portreleri (Daire 1, 2, 3); özne ortada, kenarlar karanlık | üretildi |
| portre-demir.png, portre-perihan.png, portre-sabri.png | 16:9 | Kapı aralığından kiracı portreleri (Daire 4, 5, 6) | üretildi |
| prolog-cephe.png, prolog-lobi.png, prolog-arka.png | 16:9 | Prolog panelleri: elektrik kesilen gece (belirsiz) | üretildi |
| final-zil.png, final-bodrum.png | 16:9 | Doğru sondaki tekrar sahnesi | üretildi |
| gece1-sonu.png, gece2-sonu.png | 16:9 | Gece sonu vinyetleri (kapı altından not, merdivende valiz); isteğe bağlı | üretilecek |
| prolog.mp4, final-zil.mp4, sabah-kapanis.mp4 | 16:9 | 3 kısa video (her biri 4 sn, 1280x720, H.264, 3-4 MB; kendi ses kanalı var, ses düğmesi açıkken kullanılabilir, varsayılan sessiz oynat); her birinin durağan yedeği olur | üretildi |

## Görsel notları (üretilen görsellere göre)
Koordinatlar görselin sol üst köşesine göre yüzdedir ve yaklaşıktır. Kodlamadan önce her görseli açıp gerçek konumları kontrol et.

**Cepheler (cephe-gunduz, cephe-aksam, cephe-gece):** Üçü birbirinin birebir aynısı: bina, kadraj ve pencere konumları aynı. Altı pencere temiz bir ızgarada; her pencerede perde var. Giriş kapısının üstündeki ampul üç görselde de yanıyor; sabit sıcak ışık olarak kalabilir, hafifçe titretilebilir.
- Sol sütun pencereleri: x yaklaşık %34.4 - %43.2; sağ sütun: x yaklaşık %56.9 - %65.6
- İkinci kat (üst): y yaklaşık %17.6 - %29.0; birinci kat (orta): y yaklaşık %41.4 - %52.6; zemin kat: y yaklaşık %65.4 - %76.7
- Pencere ışıkları ve perde renkleri bu dikdörtgenlerin üzerine kodla bindirilecek (örneğin mix-blend-mode ve sıcak parlama).

**Lobi (lobi.png):** Masanın üst yüzeyi sığ ve perspektifli, bu yüzden eşyalar masanın üstüne konmayacak. Eşyalar "lost property box" panelinden seçilecek. Görselin sol üçte biri karanlık ve sade; arayüz metinleri buraya gelebilir.

**Eşyalar:** Hepsi 16:9; tam ekran inceleme paneli olarak kullanılacak. Her birinde boş, sararmış bir kâğıt etiket var; ipucu metni bu etiketin üzerine büyüteçle belirecek. Etiket konumları ve eğimleri:

| Eşya | Renk ipucu | Etiketin yaklaşık merkezi | Eğim |
|---|---|---|---|
| semsiye.png | kırmızı kurdele | x %43, y %82 | saat yönünde hafif |
| anahtarlik.png | mavi püskül | x %27, y %39 | sola eğik |
| kitap.png | sarı ayraç | x %24, y %73 | hafif sola |
| atki.png | mor çizgi | x %65, y %56 | sağa eğik |
| gozluk-kutusu.png | turuncu astar | x %70, y %75 | sağa eğik |
| tencere-kapagi.png | yeşil sap | x %73, y %74 | sağa belirgin eğik |
| tavsan.png | mor kurdele | x %56, y %82 | saat yönünde hafif |
| muzik-kutusu.png | yeşil boya | x %73, y %80 | saat yönünde hafif |
| saat.png | (renk yok, Gece 3) | x %60, y %55 | saat yönünde hafif |
| eldiven.png | (renk yok, Gece 3) | x %76, y %73 | sağa belirgin eğik |
| cerceve.png | (renk yok, Gece 3) | x %73, y %67 | sola eğik |
| fener.png | (renk yok, Gece 3) | x %68, y %52 | sağa eğik |

**Yeni eşyalar hakkında notlar:**
- saat.png: akrep ve yelkovan yaklaşık 10:10'u gösteriyor, kadranda rakam yok. Bu eşyanın ipucu saati 22:10 olsun; görsel ve ipucu birbirini doğrulasın.
- cerceve.png: çerçevenin içi kırık cam ve siyah bir boşluk; "sahibi yok" eşyası için uygun.
- fener.png: fener yanıyor (sıcak parıltı); kapıcının kendi eşyası olan final eşyası için uygun.
- bos-daire.png: sol üçte bir karanlık, pencereden soluk yeşil ışık geliyor, tavandan ampul sarkıyor (kodla titretilebilir), duvarda solgun bir kâğıt dikdörtgen var. Gece 3'te "yanıyor ama boş" bir pencereye tıklayınca gösterilecek.

**Portreler (portre-*.png):** Hepsi 16:9; her birinde zincirli kapı aralığı ve kiracının yüzünün bir kısmı gölgede. Özne kadrajın ortasında değil, kapı paneli olarak kullanılacağı için her portrede CSS `object-position` ile ayrı kırpılsın. Yüzün yaklaşık yatay merkezi (görsel genişliğinin yüzdesi): hatice %53, cemil %54, nermin %46, demir %54 (iki yüz üst üste), perihan %54 (nine, torun Elif aşağıda %52), sabri %48. Telefonda dikey kırpılırsa yüzler görünür kalmalı.

**Prolog ve final görselleri:** prolog-cephe.png: bütün pencereler karanlık, yalnızca kapının sağındaki küçük fener yanık ("son ışık"; kalsın). prolog-lobi.png: yanmamış fener zeminde, masada kedi; duvar saati yaklaşık 10:10'u gösteriyor gibi, gizli bir ipucu olarak kalabilir. prolog-arka.png: arka avlu, tek bir pencere solgun yeşil yanıyor (7. daire), çöp kovasında kedi. final-zil.png: sallanan zil, kapalı kapı, kapının altından ışık; ayak gölgeleri belirgin değil, ışık şeritleri gibi okunuyor (isteğe bağlı olarak yeniden üretilebilir). final-bodrum.png: aralık bodrum kapısı, sıcak ışık, öndeki fener bu kez yanık.

**Sabah (sabah.png):** Binayı yandan, farklı bir açıdan gösteriyor; bitiş ekranı olarak uygun. Soldaki üçte bir sisli ve boş: metin buraya gelecek. Tek bir pencere sıcak yanıyor.

## Teknolojiler
- GSAP: gündüzden geceye geçiş, ışık animasyonları, ekran geçişleri.
- Howler.js: kapı zili, ayak sesi, lobi ambiyansı (açık lisanslı sesler, kaynakları README'de).
- Düz JavaScript: oyun mantığı, defter ve skor (localStorage).

## Yapım planı
1. [x] Cephe ve zaman çubuğu: üç cephe görselini üst üste koy, çubuk 18:00-06:00 arası geçiş yapsın, pencere ışıkları ve perde renkleri flats.js verisinden kodla çizilsin. Görselleri web için küçült (resimler/web).
   - Yapılan: index.html, css/style.css, js/texts.js, js/flats.js ve js/building.js eklendi; zaman çubuğu gündüz, akşam ve gece cephelerini GSAP ile yavaşça geçiriyor, altı pencerenin perde rengi ve yanma saatleri flats.js'teki Gece 1 verisinden çiziliyor ve ışıklar titreyerek sırayla yanıyor. Bütün görseller 1600 px genişliğinde JPEG olarak resimler/web klasörüne küçültüldü (yaklaşık 3.3 MB'tan 300 KB'a), CLAUDE.md'ye görsellere göre ayarlanan renkler yazıldı.
   - Revizyon: Gökyüzü geçişleri daha uzun ve yumuşak rampalarla yapılıyor ve sahne, çubuk sürüklenirken (bırakmayı beklemeden) yumuşak bir zaman değerini takip ediyor. Perdeler koyu gotik tonlara çevrildi; yanan pencereler artık her dairede farklı yerde duran lekeli, isli, titreyen ve arkasında karanlık bir kıvrım dolaşan bir ışık gösteriyor.
   - Açık düzeltmeler (adım 2'nin başında yapılacak): (a) yanan pencereler sönüklerden çok daha net ayrışsın (ışık parlaklığı artsın, sönük perde kararsın, halo görünür olsun); (b) sarı ve turuncu perde biraz daha canlı, yeşil biraz mavimsi olsun; (c) sayfada dikey kaydırma çubuğu çıkmasın.
   - Açık düzeltmeler yapıldı: sönük pencereler geceleri koyulaşan bir karartma katmanıyla kararıyor, yanan pencerelerin ışığı ve halosu belirgin; sarı (#C99A1E) ve turuncu (#C0561A) canlandı, yeşil mavimsi (#2C5240) oldu. Sayfa artık sabit tek ekran, kaydırma çubuğu çıkmıyor (yalnızca dosya paneli kendi içinde kayıyor).
2. [x] Lobi, kutu ve büyüteç: lobi ekranı, lost property box paneli, eşya inceleme ekranı, etiket (onarım fişi) üzerinde büyüteçle beliren ipucu, dosya (casebook) paneli iskeleti. Eşyalar items.js verisinden gelsin (id, görsel, etiket konumu ve eğimi, gece, doğru daire, clue, clueTime, note).
   - Yapılan: Üst çubuk (Lobby / Facade / Casebook), GSAP ile ağır geçişli ekranlar, items.js'ten dolan lost property box'lı lobi, fareyi ya da parmağı takip eden ve onarım fişini yalnızca etiketin üstündeyken HTML mürekkebi olarak gösteren büyüteçli inceleme ekranı ve okunan fişleri yazan dosya paneli iskeleti eklendi (js/game.js, lobby.js, inspect.js, casebook.js, items.js). Fiş metni ve iç ses clues.js'te varsa oradan, yoksa items.js'teki yer tutucudan gelir; portre, prolog ve final görselleri resimler/web'e küçültüldü.
   - Revizyon: Gece 1 eşyalarının items.js'teki yer tutucu metinleri kaldırıldı; fiş satırları window.CLUES[id].slip'ten, iç ses window.CLUES[id].note'tan geliyor. İç ses satırının tamamı (isim ve metin) sesin renginde gösteriliyor (DUTY amber, DREAD çelik mavisi, TALLY zeytin, HOUSE pas).
3. [x] Gece 1 oyun döngüsü: eşya seç, binaya dön, pencereye tıkla, teslim et, doğru/yanlış sonucu, hata sayacı, gece sonu özeti. Geliştirici doğrulaması: her eşyanın ipucu saatinde yalnızca sahibinin penceresi (Gece 2'de renk çiftinden yalnızca biri) yanıyor mu, konsolda test et.
   - Yapılan: Gece 1 baştan sona oynanıyor: inceleme ekranından "Take it to the building", tıklanabilir ve klavyeyle seçilebilir pencereler, "Deliver {item} to Flat {n}?" onay paneli, tek teslim fonksiyonu GAME.deliver(itemId, flat) (js/night.js), üst çubukta "The building is watching" göstergesi (3 yanlışta gece baştan başlar, teslimler sıfırlanır) ve sabah.jpg üstünde gece sonu özeti (js/summary.js). Onay paneli, mesajlar ve elde taşınan eşya satırı js/deliver.js'te; adım 4'te kapı ekranı bu paneli değiştirip aynı GAME.deliver'ı çağıracak, sayfa yüklenince konsolda eşya rengi ve sahibin perdesi ile ipucu saatinde yanan daireler kontrol ediliyor (şu an "all good").
4. [x] Kapıdan konuşma ve dosya: kapı ekranı (portre + metin paneli + numaralı seçenekler), 3 soru, iç ses satırları, "Deliver", ifadelerin dosyaya yazılması, çelişki işaretleme. Veri dialogues.js'ten gelir (HIKAYE.md'deki şema). Metinleri sohbette yazıp vereceğim; kod yalnızca motoru kurar.
   - Yapılan: Onay panelinin yerine kapı ekranı geldi (js/door.js): pencereye tıklayınca zincirli kapı aralığında portre açılıyor, greeting ve sorular dialogues.js'ten yazı makinesi etkisiyle geliyor, iç sesler kendi renginde ayrı satırda beliriyor, "Hand it over" aynı GAME.deliver'ı çağırıp reward ya da refuse gösteriyor; verisi olmayan kapılarda "Nobody answers." çıkıyor. Duyulan her ifade dosyaya kişi adıyla, evidence alanlıları Evidence bölümüne yazılıyor ve contradicts alanı olan ifade okununca çelişen iki ifade dosyada yan yana işaretleniyor.
   - Ön düzeltmeler: teslim mesajı (toast) kaldırıldı, yerine cephe ile zaman çubuğu arasında (lobide panelin içinde) hiçbir metnin üstüne binmeyen bir bildirim satırı geldi. Gece 1'de Daire 5 ve 6'nın flats.js'te ışık saatleri vardı; bunlar boş listeye çevrildi, perdeleri artık öteki sönük pencereler kadar koyu.
   - Not: dialogues.js'e dokunulmadığı için portrelerdeki yüz merkezleri (object-position) flats.js'e faceX olarak yazıldı.
5. [x] Gece 2 ve 3: perde değişimi, titreme ve kesintiler, kat ipucu, boşalan daireler ve yalancı pencereler, sahipsiz eşya ("keep it" hamlesi), 12 eşyanın verisi.
   - Durum: Gece 2 ve 3 yapıldı.
   - Yapılan (Gece 2): flats.js'e Gece 2 perdeleri ve ışık saatleri, gecenin kurallarını tutan NIGHT_RULES (Gece 2'de yanan pencerelerde rastgele kısa kesintiler; hareketi azaltınca yok) ve 4 ile 6'ya gece sonunda taşınma (leftAfter: 2) eklendi; items.js'te Gece 2 ipucu saatleri yazıldı, yer tutucu metinler silindi. Gece 1'in özetinde Continue artık GAME.startNight(2) ile Gece 2'yi başlatıyor (teslimler ve strikes sıfırlanıyor; okunan fişler, ifadeler, toplam hata ve önceki teslimler dosyada kalıyor); kapıda yalnızca o gecenin ifadeleri soruluyor, Gece 2 özeti taşınma satırını gösteriyor, Continue "Night 3 is not ready yet." diyor ve Gece 3'te Daire 4 ile 6'da "Nobody answers." çıkacak.
   - Not: dialogues.js'teki accept satırı kiracı başına tek; Hatice ve Demirler'inki Gece 1 eşyasından söz ettiği için Gece 2'de söylenmiyor, yerine teşekkürü içeren Gece 2 reward ifadesi geliyor (NIGHT_RULES[2].thanksInReward).
   - Yapılan (Gece 3): flats.js'e "ash" perdeler, Gece 3 ışık saatleri (boş 4 ve 6 yine yanıyor), daha sık kesintiler ve "kat + saat" kuralı (NIGHT_RULES[3].clue: "floor"; devCheck kat çiftlerini kontrol ediyor) eklendi; çerçeve inceleme ekranında "Keep it in the box" ile kutuda kalıyor (elde taşınıp verilirse hata), fener diğer üçü bitene kadar kutuda kilitli ("Not yet"), sonra "Light the lantern" şimdilik "The accusation is not ready yet." diyor. Fişteki evidence okununca dosyaya ekleniyor, Gece 3 ifadeleri soruluyor, boş 4 ve 6'nın kapısında bos-daire görseli ve "Nobody answers." çıkıyor, Gece 2'nin Continue'ı artık Gece 3'ü başlatıyor ve ?night=3 kısayolu fişlerin kanıtlarını da kaydediyor.
   - Not (Gece 3): Cemil ve Nermin'in accept satırı Gece 1 eşyasından söz ettiği için Gece 3'te de söylenmiyor, reward ifadesi konuşuyor (NIGHT_RULES[3].thanksInReward). Çerçevenin tek düğmesi "Keep it in the box" olduğu için oyuncu onu pencereye taşıyamıyor; taşınırsa hata sayılır kuralı kodda var ama arayüzden bu yola girilemiyor. Fenerin "Light the lantern" düğmesi lantern-lit olayını yayıyor; adım 6 suçlamayı buna bağlayacak.
6. [x] Suçlama ve sonlar: şüpheli + 3 kanıt ekranı, üç son, sabah ekranı, gece sonu özetleri.
   - Yapılan: "Light the lantern" artık suçlama ekranını açıyor (js/accusation.js; hata toplamı ENDINGS.SILENCE_AT'e ulaştıysa doğrudan forced satırıyla silence sonu geliyor): 8 şüpheli tek seçimli, dosyadaki kanıtlardan tam 3 kart seçiliyor, kurallar endings.js'ten, üç son resim üstüne yazı makinesiyle satır satır oynuyor (truth iki panel + finale), byMistakes paragrafı ve başlıktan sonra "Begin again" G.restart ile her şeyi sıfırlayıp sayfa yenilemeden Gece 1 lobisini açıyor. Geliştirici için ?ending=truth|wrong|silence (isteğe bağlı &mistakes=N) Gece 3'ü bitmiş sayıp defteri o sona göre seçilmiş açıyor; metinler endings.js ve texts.js'te, hareketi azaltınca yazılar anında çıkıyor.
7. [ ] Ara sahneler: sahne motoru (panel listesi, metin, geçişler, video varsa video yoksa durağan yedek), prolog, gece başı kartları, gece sonu vinyetleri, sonların kapanış sahneleri, doğru sondaki tekrar sahnesi.
   - Yapılan (kısmen): js/scenes.js sahne motoru eklendi; scene-data.js'ten görsel, daktilo satırları ve tek düğmeyle prologu (ilk panelin arkasında sessiz prolog.mp4, yüklenmezse ya da hareket azaltılınca durağan görsel) yalnızca sayfa ilk açıldığında, gece giriş kartlarını da her gece başında (Gece 2 ve 3, 3 yanlışla yeniden başlama, Begin again) lobi ya da cepheden önce oynatıyor. ?night= ve ?ending= sahneleri atlıyor; metinler HTML/CSS, geçişler GSAP çapraz solma.
   - Eksik: gece sonu vinyetleri (gece1-sonu, gece2-sonu görselleri üretilmedi), sonların kapanış sahnelerinde final-zil.mp4 ve sabah-kapanis.mp4 videoları ve doğru sondaki tekrar sahnesinin video hali; bunlar istenmediği için yapılmadı.
8. [ ] Ses, title screen ve cilalama: Howler.js, açılış ekranı, İngilizce metinlerin gözden geçirilmesi, telefon uyumu, hareketi azalt desteği, performans.
   - Yapılan (1. parça): js/title.js başlık ekranı eklendi; sayfa ilk açıldığında prologdan önce cephe-gece.jpg üstünde "Property of Nobody", alt satır, "Begin" (prolog) ve "Skip the prologue" (doğrudan Gece 1 kartı) çıkıyor, Begin again ve ?night= / ?ending= sonrasında çıkmıyor. index.html'deki bütün yerel CSS ve JS bağlantılarına önbellek sürümü ?v=20261217a eklendi.
   - Yapılan (2. parça): js/sound.js bütün sesleri dosyasız, Web Audio API ile üretiyor (Howler.js yerine, kullanıcının isteğiyle): nabız gibi atan ve hafifçe bozulmuş sub-bas uğultu, altında sürüklenen uyumsuz tonlar, 60-90 saniyelik bir gerilim döngüsü (yükseldikçe ses açılıyor ve bozuluyor, kalp atışı yaklaşıyor, bina sesleri sıklaşıyor), 4-14 saniyede bir on bir çeşit bina sesi (metal sürtünmesi, gümbürtü, vınlama, kekeleme, boru, üst kattan adımlar, fısıltı, bozuk radyo, ters şişme, uzak çan, elektrik cızırtısı), ekrana göre ruh hâli (kapıda boğuk, incelemede titrek, cephede açık ve gergin), Gece 2'de cızırtı ve titreme, Gece 3'te daha karanlık ve alçak oda; hepsini tek bir kontrol döngüsü yönetiyor ve ses kapanınca ya da sekme gizlenince duruyor, her düğmede rastgele bozuk metalik tıklama, hepsi limitleyiciden geçiyor; doğru teslimde zil, yanlışta tok darbe, kapı açılırken üç vuruş, gece başında uzak çan, sonlara göre zil / kararma / susma. Ses her açılışta kapalı, AudioContext yalnızca başlık ekranındaki ya da üst çubuktaki Sound düğmesine basılınca kuruluyor, tercih localStorage'da tutuluyor ama sesi kendiliğinden açmıyor.
   - Eksik: İngilizce metinlerin gözden geçirilmesi, genel telefon ve performans cilası.

## Takvim (teslim: 17 Aralık Perşembe 23.59; sunum 18 Aralık)
- Cumartesi - Pazar (12-13 Aralık): adım 2; hikâye ve diyalog metinleri (sohbette)
- Pazartesi (14 Aralık): adım 3 ve 4 (kapıdan konuşma dahil oynanabilir Gece 1, GitHub'a yükle)
- Salı (15 Aralık): adım 5
- Çarşamba (16 Aralık): adım 6 ve 7
- Perşembe (17 Aralık): adım 8 (yalnızca kalan), README, telefonda test, sergiye ekleme
- Taşarsa önce kesilecekler: ses, title screen süsü, Gece 2 titreme efektleri, gece sonu vinyetleri, videolar (durağan yedek kalır); en sona kadar korunacaklar: kapıdan konuşma ve iç sesler, dosya, suçlama, prolog ve doğru son.

## Sonra
- Daire içi sahneler ve Flow ile kısa videolar
- 12'den fazla eşya, dördüncü gece
- Paylaşım kartı
