# Property of Nobody

@PROJE.md

Hikâye, karakterler, kanıtlar ve sonlar HIKAYE.md'de (spoiler içerir). Metin yazarken ya da diyalog ve eşya verisini kurarken oku; onu her oturumda başa yükleme.

## Proje
Tarayıcıda oynanan, hayali Zeytin Apartmanı'nda geçen atmosferik bir bulmaca. GitHub Pages'te yayınlanacak; bu yüzden yalnızca HTML, CSS, JavaScript ve medya dosyaları kullanılır, sunucu kodu yok.

## Tarz
- Karanlık, kasvetli, dağınık ve tekinsiz bir atmosfer; yavaş ve ağır geçişler, hafif titreyen ışıklar
- Renkler: kömür siyahı-laciverti #0E1020, soluk çelik mavisi #2B3350, hastalıklı zeytin #5E6A45, pas kızılı #8C3B2A, tek sıcak vurgu #FFB347. Resimler klasöründeki görsellere bakıp gerekirse bu renkleri görsellere göre ayarla ve ayarladığın renkleri bu dosyaya yaz.
- Görsellere göre ayarlanan renkler (css/style.css :root): kurum siyahı #12161C (gece gökyüzü #181D20'ye yakın), gri çelik mavisi #2E3640, duvar zeytini #5A5A42, sönük pas #7A3B2C, tek sıcak vurgu #FFB347 (değişmedi)
- Yazı tipleri (Google Fonts): Playfair Display (başlıklar), Nunito (metin)

## Teknolojiler
GSAP ve Howler.js (jsDelivr CDN ile), düz JavaScript. Başka kütüphane ekleme.

## Dil ve veri
- Oyundaki bütün görünen metinler İngilizce olacak
- Metinler tek bir dosyada (texts.js), eşyalar, daireler ve diyaloglar veri dosyalarında (items.js, flats.js, dialogues.js) dursun; oyun mantığına metin gömme
- Kapıcının suçlu olduğu kıvrımı hiçbir arayüz metninde, kod yorumunda görünür metinde ya da ipucunda erken açma; gerçek yalnızca Gece 3 ve suçlama ekranında ortaya çıkar

## Yasaklar
- Gerçek kişi yüzü yok. Kiracılar yalnızca portre görsellerinde, zincirli kapının aralığında, yüzünün bir kısmı gölgede görünür; kapıcı (oyuncu) hiç yüz göstermez, en fazla yüzsüz siluet ya da gölge
- Emoji yok, hazır fotoğraf yok; görsel olarak yalnızca resimler ve videolar klasörlerindeki dosyalar kullanılır
- Dosya ve klasör adlarında boşluk, büyük harf ve Türkçe harf yok
- Dosya yolları göreli olsun (örneğin resimler/cephe-gece.png); index.html klasörün en üstünde dursun

## Her değişiklikte
- İstenmeyen hiçbir şeyi değiştirme
- Sayfa telefonda da düzgün görünsün
- Hareketi azaltmayı seçenlerde (prefers-reduced-motion) animasyon olmasın
- Yalnızca istenen adımı yap; bitince PROJE.md'de o adımın başına [x] koy ve neyi değiştirdiğini iki cümleyle yaz
- Adım tam çalışmıyorsa [x] koyma; neyin eksik olduğunu yaz
- Bitince sayfayı tarayıcıda aç
