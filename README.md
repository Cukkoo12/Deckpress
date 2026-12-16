# Deckpress

Turn a spreadsheet into print-ready playing cards, right in the browser.
*Tabloyu baskıya hazır oyun kartlarına çevir, doğrudan tarayıcıda.*

**[Open the live demo · Canlı demoyu aç](https://cukkoo12.github.io/Deckpress/)** · free · no account · works offline

![Deckpress design view with a card, its layers and the layer settings](docs/screenshots/design.png)

**[English](#english)** · **[Türkçe](#türkçe)**

---

## English

Deckpress is a prototyping tool for people designing their own card and board games. Each row of your table is a card. You design one card template, bind its text and images to your columns, and Deckpress lays out every card for printing or for Tabletop Simulator.

No server, no account, no upload: everything runs on your device.

### Quick start

1. **Load a table.** Choose a CSV or Excel file, paste cells from a spreadsheet, or start from one of the three examples. The first row is the header; each row is a card.
2. **Design one card.** Add text, image, box and circle layers. Write `{{name}}` or `{{cost}}` in a text layer and every card shows its own value.
3. **Check the cards.** The Cards tab shows every card at once. Click one to edit it.
4. **Export.** Print a PDF with bleed and crop marks, save one PNG per card, or make deck sheets for Tabletop Simulator.

A table can be as simple as this:

```csv
name,type,cost,text,qty
Ember Fox,Fire,1,"When played, deal 1 damage to any card.",3
Reef Guard,Water,3,Blocks first.,2
```

| Column | What it does |
| --- | --- |
| any column | use it in a text layer as `{{column}}` |
| a copies column (for example `qty`) | repeats each card that many times; choose it on the Data page |
| a column holding picture names | an image layer set to `{{type}}` shows `Fire.png` on a card whose `type` is `Fire` |

Rules change a layer for some cards, for example a red gem on every Fire card or an icon that hides when a column is empty.

<p>
  <img src="docs/screenshots/data.png" width="49%" alt="The Data page with a table of cards">
  <img src="docs/screenshots/cards.png" width="49%" alt="Every card shown in a grid">
</p>
<p>
  <img src="docs/screenshots/export.png" width="49%" alt="The Export page with PDF, PNG and Tabletop Simulator options">
  <img src="docs/screenshots/design-dark.png" width="49%" alt="The design view in the dark theme">
</p>
<p>
  <img src="docs/screenshots/mobile-design.png" width="24%" alt="The design view on a phone">
  <img src="docs/screenshots/mobile-cards.png" width="24%" alt="The card grid on a phone">
</p>

### Features

- **Data in:** CSV, TSV, Excel (.xlsx), or cells pasted straight from Excel or Google Sheets.
- **Copies:** pick a quantity column and each card is repeated that many times.
- **Template editor:** text, image, box and circle layers. Drag to move, drag the corner to resize, arrow keys to nudge. Works with touch.
- **Field binding:** `{{name}}` in any text layer.
- **Text that fits:** long text wraps and shrinks to stay inside its box.
- **Images per card:** an image layer can take its file name from a column.
- **Rules:** change a layer for some cards.
- **Card back** with its own design.
- **Print PDF:** A4, Letter or A3; poker, bridge, euro, mini, tarot, square or custom card sizes; bleed, crop marks, and mirrored back pages for double-sided printing.
- **PNG export:** one image per card plus the back, in a zip.
- **Tabletop Simulator export:** deck sheets of up to 69 cards with the back in the hidden slot, plus the numbers to type into TTS.
- **Project file:** the table, design, rules and images saved in one `.json` file. Open it from the File menu, or drop it on the Data page.
- **Kept in your browser:** your work is saved between visits, even decks with a picture on every card.
- **Works offline:** after the first visit the app opens without internet, and it can be installed from the browser menu.
- **Examples:** three finished decks to start from (creature cards, flashcards, quest cards).
- **Keyboard:** Ctrl+S saves the project, Ctrl+O opens one, `[` and `]` step through cards, arrow keys move a layer, and `?` lists them all.
- Light, dark or system theme, English and Turkish interface, usable on a phone.

### Printing tips

- Print the PDF at 100% (no "fit to page"). With **Include bleed** on, cut along the crop marks.
- For double-sided cards turn on **Add back pages** and print on both sides; backs are mirrored so they line up.
- **Print (300 dpi)** is for paper, **Draft (150 dpi)** is smaller and quicker for checks.
- In Tabletop Simulator use *Objects > Components > Custom > Deck* and type the width, height and number from `tabletop-simulator.txt` in the zip.

### Run it yourself

```bash
npm install
npm run dev
```

Open the address Vite prints. Pick an example on the Data page to see a finished deck.

```bash
npm run build          # static site in dist/, installable and works offline
npm run build:single   # one self-contained dist-single/index.html that also works offline
```

The `dist/` folder can be served from any static host, including a sub-folder, because all paths are relative.

### Tests

```bash
npm test
```

The tests draw real cards with a headless canvas, export a PDF, PNG zip and Tabletop Simulator deck, check the examples and the English and Turkish text, and click through the whole interface in jsdom.

With Chrome installed there are two more checks. Start with `npm run dev` for the first one.

```bash
npm run perf -- 90 300 1000   # timings for decks of that many rows
npm run build && npm run check:offline   # saving big decks, and opening with the network off
```

### How it works

| Part | File |
| --- | --- |
| Data model, card sizes, rules, sample deck | `src/model.js` |
| Finished example decks | `src/examples.js` |
| Reading CSV and Excel | `src/data.js` |
| Canvas renderer used by the editor, the grid and every export | `src/render.js` |
| PDF, PNG and Tabletop Simulator export | `src/export.js` |
| Saving in the browser (IndexedDB) | `src/store.js` |
| Interface and text | `src/App.jsx`, `src/components/`, `src/i18n.js` |
| Offline worker (written by the build) | `vite.config.js` |

Built with React, Vite, pdf-lib, JSZip, Papa Parse and read-excel-file.

---

## Türkçe

Deckpress, kendi kart ve masa oyunlarını tasarlayanlar için bir prototip aracıdır. Tablonun her satırı bir karttır. Tek bir kart şablonu tasarlar, yazı ve görselleri sütunlara bağlarsın; Deckpress bütün kartları baskı ya da Tabletop Simulator için dizer.

Sunucu yok, hesap yok, yükleme yok: her şey cihazında çalışır. Arayüz, sağ üstteki **TR / EN** düğmesiyle Türkçe ve İngilizce arasında geçiş yapar.

### Hızlı başlangıç

1. **Bir tablo yükle.** CSV ya da Excel dosyası seç, bir e-tablodan hücreleri yapıştır ya da üç örnekten biriyle başla. İlk satır başlıktır; her satır bir karttır.
2. **Tek bir kart tasarla.** Metin, görsel, kutu ve daire katmanları ekle. Bir metin katmanına `{{name}}` ya da `{{cost}}` yaz, her kart kendi değerini gösterir.
3. **Kartlara bak.** Kartlar sekmesi bütün kartları tek ekranda gösterir. Düzenlemek için birine tıkla.
4. **Dışa aktar.** Taşma payı ve kesim işaretli bir PDF yazdır, her kart için bir PNG kaydet ya da Tabletop Simulator için deste sayfaları üret.

Bir tablo şu kadar basit olabilir:

```csv
name,type,cost,text,qty
Ember Fox,Fire,1,"When played, deal 1 damage to any card.",3
Reef Guard,Water,3,Blocks first.,2
```

| Sütun | Ne yapar |
| --- | --- |
| herhangi bir sütun | bir metin katmanında `{{sütun}}` olarak kullanılır |
| bir adet sütunu (örneğin `qty`) | her kartı o kadar kez tekrarlar; Veri sayfasından seçilir |
| görsel adları taşıyan bir sütun | `{{type}}` olarak ayarlanmış bir görsel katmanı, `type` değeri `Fire` olan kartta `Fire.png` görselini gösterir |

Kurallar, bazı kartlarda bir katmanı değiştirir: örneğin her Fire kartında kırmızı bir taş ya da bir sütun boşken gizlenen bir simge.

<p>
  <img src="docs/screenshots/design-tr.png" width="49%" alt="Tasarım ekranı: kart, katmanlar ve katman ayarları">
  <img src="docs/screenshots/cards-tr.png" width="49%" alt="Bütün kartlar bir ızgarada">
</p>

### Özellikler

- **Veri girişi:** CSV, TSV, Excel (.xlsx) ya da doğrudan Excel veya Google E-Tablolar'dan yapıştırılan hücreler.
- **Adet:** bir adet sütunu seç, her kart o kadar kez tekrarlansın.
- **Şablon düzenleyici:** metin, görsel, kutu ve daire katmanları. Taşımak için sürükle, köşesinden çekerek boyutlandır, ok tuşlarıyla ince ayar yap. Dokunmatik ekranda da çalışır.
- **Alan bağlama:** her metin katmanında `{{name}}`.
- **Sığan metin:** uzun metin satırlara bölünür ve kutusuna sığacak kadar küçülür.
- **Kart başına görsel:** bir görsel katmanı dosya adını bir sütundan alabilir.
- **Kurallar:** bazı kartlarda bir katmanı değiştir.
- **Kendi tasarımı olan kart arkası.**
- **Baskı PDF'i:** A4, Letter ya da A3; poker, bridge, euro, mini, tarot, kare veya özel kart boyutları; taşma payı, kesim işaretleri ve çift taraflı baskı için aynalanmış arka sayfalar.
- **PNG dışa aktarma:** her kart için bir görsel ve arka yüz, zip dosyasında.
- **Tabletop Simulator dışa aktarma:** en fazla 69 kartlık deste sayfaları, gizli yuvada arka yüz ve TTS'e yazılacak sayılar.
- **Proje dosyası:** tablo, tasarım, kurallar ve görseller tek bir `.json` dosyasında. Dosya menüsünden aç ya da Veri sayfasına bırak.
- **Tarayıcında saklanır:** çalışman ziyaretler arasında korunur; her kartında görsel olan desteler de.
- **Çevrimdışı çalışır:** ilk ziyaretten sonra internetsiz açılır, tarayıcı menüsünden kurulabilir.
- **Örnekler:** başlamak için üç hazır deste (yaratık kartları, bilgi kartları, görev kartları).
- **Klavye:** Ctrl+S projeyi kaydeder, Ctrl+O açar, `[` ve `]` kartlar arasında gezer, ok tuşları bir katmanı taşır, `?` hepsini listeler.
- Açık, koyu ya da sistem teması, Türkçe ve İngilizce arayüz, telefonda kullanım.

### Baskı ipuçları

- PDF'i %100 ölçekte yazdır ("sayfaya sığdır" kapalı). **Taşma payını ekle** açıksa kesim işaretlerinden kes.
- Çift taraflı kartlar için **Arka yüz sayfaları ekle**'yi aç ve iki yüze de yazdır; arka yüzler aynalandığı için tam üst üste gelir.
- **Baskı (300 dpi)** kâğıt içindir, **Taslak (150 dpi)** kontrol için daha küçük ve hızlıdır.
- Tabletop Simulator'da *Objects > Components > Custom > Deck* yolunu kullan; zip içindeki `tabletop-simulator.txt` dosyasındaki genişlik, yükseklik ve sayıyı gir.

### Kendin çalıştır

```bash
npm install
npm run dev
```

Vite'ın yazdığı adresi aç. Hazır bir deste görmek için Veri sayfasından bir örnek seç.

```bash
npm run build          # dist/ klasöründe statik site; kurulabilir ve çevrimdışı çalışır
npm run build:single   # çevrimdışı da çalışan tek dosyalık dist-single/index.html
```

`dist/` klasörü, tüm yollar göreli olduğu için bir alt klasör dahil herhangi bir statik barındırmadan sunulabilir.

### Testler

```bash
npm test
```

Testler başsız bir tuvalle gerçek kartlar çizer, PDF, PNG zip ve Tabletop Simulator destesi üretir, örnekleri ile İngilizce ve Türkçe metinleri denetler ve bütün arayüzü jsdom içinde tıklayarak dener.

Chrome kuruluysa iki kontrol daha var. Birincisi için önce `npm run dev` çalıştır.

```bash
npm run perf -- 90 300 1000   # o kadar satırlık desteler için süre ölçümü
npm run build && npm run check:offline   # büyük deste kaydı ve ağ kapalıyken açılış
```

### Nasıl çalışır

| Parça | Dosya |
| --- | --- |
| Veri modeli, kart boyutları, kurallar, örnek deste | `src/model.js` |
| Hazır örnek desteler | `src/examples.js` |
| CSV ve Excel okuma | `src/data.js` |
| Düzenleyicinin, ızgaranın ve her dışa aktarmanın kullandığı tuval çizici | `src/render.js` |
| PDF, PNG ve Tabletop Simulator dışa aktarma | `src/export.js` |
| Tarayıcıda saklama (IndexedDB) | `src/store.js` |
| Arayüz ve metinler | `src/App.jsx`, `src/components/`, `src/i18n.js` |
| Çevrimdışı çalışma betiği (derleme tarafından yazılır) | `vite.config.js` |

React, Vite, pdf-lib, JSZip, Papa Parse ve read-excel-file ile yapıldı.

---

## License

MIT · *Lisans: MIT*
