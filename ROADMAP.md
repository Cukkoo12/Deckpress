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

- [ ] Projeyi tek dosya olarak kaydet ve aç.
- [ ] Tarayıcıda otomatik kaydet. Resimli desteler için 5 MB'lık localStorage yetmiyor, IndexedDB'ye geç (Aşama 2 bulgusu).
- [ ] İnternetsiz açılsın (PWA).

## 4. Cilalama

- [ ] 2-3 hazır örnek deste ve şablon.
- [ ] İlk açılışta kısa yönlendirme.
- [ ] İngilizce ve Türkçe metinleri kontrol et.
- [ ] Erişilebilirlik ve klavye kısayolları.

## 5. Yayın hazırlığı

- [ ] README'ye ekran görüntüleri ve kısa kullanım.
- [ ] GitHub Pages ile canlı demo.
- [ ] v1.0.0 sürümü.
- [ ] itch.io sayfası için metin ve görseller.
- Yayınlamayı proje sahibi yapar.
