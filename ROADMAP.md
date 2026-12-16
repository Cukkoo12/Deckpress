# Deckpress yol haritası

Aşamalar sırayla ilerler. Her aşamanın sonunda kısa bir özet verilir.

## 1. Minimal arayüz

- [x] Sade düzen, nötr renkler, aynı anda az panel, telefonda da temiz görünüm.
- [x] Bütün özellikler çalışmaya devam eder.

## 2. Gerçek kullanım testi

- [x] 50-100 kartlık örnek CSV ile baştan sona dene: yükle, tasarla, PDF, PNG ve TTS al.
- [x] Çıkan hataları düzelt.
- [x] Büyük destede performansı ölç.

Sonuçlar (başsız Chrome, `npm run perf`):

| Deste | Kart | Arayüz (yükle / Kartlar / Tasarım) | PDF 300 dpi | PNG zip | TTS |
| --- | --- | --- | --- | --- | --- |
| 90 satır | 174 | 33 / 118 / 72 ms | 1,0 s, 5,7 MB | 1,4 s | 0,7 s |
| 300 satır | 588 | 26 / 160 / 143 ms | 4,8 s, 19 MB | 3,8 s | 2,1 s |
| 1000 satır | 2003 | 17 / 62 / 28 ms | 11,5 s, 65 MB | 11,6 s, 85 MB | 6,2 s |

- Süreler kart sayısıyla doğrusal artıyor, arayüz 1000 satırda bile anlık.
- Sayfa, dosya ve sayfa sayıları her boyutta beklenenle eşleşti. Türkçe harf, emoji, tırnak, çok satırlı hücre, boşluksuz uzun kelime, boş ve geçersiz adet doğru işleniyor.
- `npm test` içine gerçek desteli bir test eklendi (`tests/big-deck.test.mjs`).
- Bulgu: Her kartın kendi resmi olan 90 kartlık deste 11 MB tutuyor ve tarayıcı kotasını (yaklaşık 5 MB) aşıyor, otomatik kayıt başarısız oluyor. Çözüm Aşama 3'te.
- Bulgu: Resimli 300 kartlık destede PNG zip yaklaşık 200 MB ve bellek 700 MB'a çıkıyor. Çok büyük resimli desteler için uyarı ya da parçalı çıktı düşünülebilir.

## 3. Kayıt ve çevrimdışı

- [x] Projeyi tek dosya olarak kaydet ve aç. Dosya (`.deck.json`) tablo, tasarım, kurallar ve görselleri içerir. Veri sayfasına sürüklenen ya da seçilen `.json` artık tablo gibi değil, proje olarak açılır.
- [x] Tarayıcıda otomatik kaydet. Kayıt IndexedDB'de tutulur (resimli desteler için 5 MB'lık localStorage yetmiyordu). Sayfa kapanırken ya da gizlenirken hemen yazılır, kalıcı depolama istenir. Eski sürümün localStorage kaydı bulunur ve ilk düzenlemede taşınır. IndexedDB yoksa localStorage'a düşer. Kaydedilemezse uyarı çıkar.
- [x] İnternetsiz açılsın (PWA). Manifest, simgeler ve derlemeye göre üretilen service worker. Sayfa önce ağdan, olmazsa kayıtlı kopyadan açılır; kart yazı tipleri de saklanır. Kurulabilir. Tek dosyalı derleme (`build:single`) zaten çevrimdışıdır ve service worker kullanmaz.

Doğrulama: `npm run build` sonra `npm run check:offline` (başsız Chrome). 11 MB'lık resimli bir deste yeniden yüklemede korunuyor, ağ ve tarayıcı önbelleği kapalıyken uygulama kayıtlı destesiyle ve yazı tipleriyle açılıyor, service worker olmadan açılmıyor (negatif kontrol).

## 4. Cilalama

- [x] 2-3 hazır örnek deste ve şablon. Elementler (görselli yaratık kartları), Bilgi kartları (küçük kelime kartları) ve Görev kartları (tarot boyunda, türe göre renkli). Veri sayfasındaki Örnekler menüsünden seçilir, açık desteyle yer değiştirir (Geri al çalışır). `tests/examples.test.mjs` her örneğin alanlarını, kurallarını ve metin okunabilirliğini denetler.
- [x] İlk açılışta kısa yönlendirme. Veri sayfasında üç adımlık, kapatılabilir bir ipucu; bir kez kapatılınca bir daha çıkmaz.
- [x] İngilizce ve Türkçe metinleri kontrol et. Bulunanlar düzeltildi: Türkçede iki ayrı "Y" etiketi (konum ve yükseklik), "1 rows" gibi çoğul hataları, masaüstünde "dokun" ifadesi, kullanılmayan metinler, kural alanlarının yalnızca İngilizce erişilebilir adları. `tests/i18n.test.mjs` iki dilin aynı anahtarlara ve yer tutuculara sahip olmasını ve koddaki her metin anahtarının var olmasını denetler.
- [x] Erişilebilirlik ve klavye kısayolları. Sekmelerde ok tuşları, "içeriğe geç" bağlantısı, odak yöneten ve Esc ile kapanan pencereler, renk alanlarında ve kural alanlarında adlar, klavyeyle açılan tablo satırları, kart önizlemesi için açıklama, uyarılar için `alert` rolü, belge başlığında deste adı. 16 görünümde (TR/EN, açık/koyu, 4 sekme) adsız denetim öğesi ve düşük kontrast kalmadı. Kısayollar: Ctrl+S kaydet, Ctrl+O aç, [ ve ] önceki/sonraki kart, `?` kısayol listesi (ayrıca Dosya menüsünde); mevcut Ctrl+Z/Y, ok tuşları, Ctrl+D, Delete, Esc korundu.

## 5. Yayın hazırlığı

Hazırlandı (hiçbiri yayınlanmadı, etiketlenmedi ya da gönderilmedi):

- [x] README'ye ekran görüntüleri ve kısa kullanım. Görseller `docs/screenshots/` içinde, `npm run screenshots` ile gerçek uygulamadan yeniden üretilir.
- [x] GitHub Pages ile canlı demo için iş akışı: `.github/workflows/pages.yml`. Demo adresi `https://cukkoo12.github.io/Deckpress/` olacak.
- [x] v1.0.0 sürümü: `package.json` ve kilit dosyası 1.0.0, altbilgide sürüm yazıyor, `CHANGELOG.md` hazır. Etiket (tag) atılmadı.
- [x] itch.io sayfası için metin ve görseller: `docs/itch/page.md`, `docs/itch/cover-630x500.png`, ekran görüntüleri. Paketler `npm run pack:itch` ile `release/` altına çıkar (git'e girmez). GitHub için sosyal önizleme görseli: `docs/social-preview.png`.
- Yayınlamayı proje sahibi yapar.

README'de İngilizce ve Türkçe bölümler ayrı ayrı yer alır (Türkçe bölümde Türkçe arayüzle çekilmiş ekran görüntüleri var). Yayınlar İngilizcedir: `CHANGELOG.md` (GitHub Release metni), `docs/itch/page.md`, GitHub depo açıklaması ve sosyal önizleme.

Görsel kalite turu (yayın adımlarından önce): üst çubukta marka işareti ve çerçevesiz deste adı (genel `input` stilinin özgüllüğü başlıktaki kuralı eziyordu, `:where` ile düzeltildi), Veri sayfasının boş hâlinde kart çizimi, mobil alt çubukta simgeler, dışa aktarma sayfasında daha net sayfa çizimi, daha büyük kart küçük resimleri ve üzerine gelince kalkma, düğme ve menülerde kısa geçişler, yükleme ekranı, paylaşım önizlemesi için Open Graph etiketleri ve `public/og-image.png`, yeniden çizilmiş kapak ve sosyal önizleme görselleri (ışık geçişi, biçim etiketleri). Minimal çizgi korundu.

Doğrulama: tek dosyalı derleme diskten ve `iframe` içinde açılıyor; `localStorage` ve `indexedDB` tamamen engellendiğinde bile uygulama çökmeden açılıyor, çalışıyor ve "kaydedilemedi" uyarısı gösteriyor.

Doğrulanamadı: Pages iş akışı GitHub'da hiç çalışmadı. Testler yalnızca Windows'ta çalıştırıldı (bu makinede Linux yok), bu yüzden `test` işi yayını engellemiyor. itch.io'nun gömülü çerçevesinde dosya indirme (PDF/zip) denenmedi.

### Yayın adımları (sen yapacaksın)

1. Yerel commit'leri `origin/main`'e gönder.
2. GitHub'da Settings > Pages > Source: **GitHub Actions**. İlk çalışmayı Actions sekmesinde izle, sonra demo adresini aç. `test` işi kırmızıysa bana söyle; yeşilse `deploy` işinin `needs` satırına `test` eklenebilir.
3. Settings > General > Social preview: `docs/social-preview.png` yükle.
4. Etiket ve sürüm: `git tag -a v1.0.0 -m "Deckpress 1.0.0"` ve `git push origin v1.0.0`. GitHub'da bu etiketten bir Release oluştur, metin olarak `CHANGELOG.md` içindeki 1.0.0 bölümünü kullan, `release/deckpress-1.0.0-offline.zip` dosyasını ekle.
5. itch.io: yeni proje oluştur, `docs/itch/page.md` içindeki alanları, kapak ve ekran görüntülerini kullan, `release/` altındaki iki zip'i yükle.
