# Deckpress

Turn a spreadsheet into print-ready playing cards, right in the browser.

**[Open the live demo](https://cukkoo12.github.io/Deckpress/)** · free · no account · works offline

![Deckpress design view with a card, its layers and the layer settings](docs/screenshots/design.png)

Deckpress is a prototyping tool for people designing their own card and board games. Each row of your table is a card. You design one card template, bind its text and images to your columns, and Deckpress lays out every card for printing or for Tabletop Simulator.

No server, no account, no upload: everything runs on your device.

## Quick start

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

## Features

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

## Printing tips

- Print the PDF at 100% (no "fit to page"). With **Include bleed** on, cut along the crop marks.
- For double-sided cards turn on **Add back pages** and print on both sides; backs are mirrored so they line up.
- **Print (300 dpi)** is for paper, **Draft (150 dpi)** is smaller and quicker for checks.
- In Tabletop Simulator use *Objects > Components > Custom > Deck* and type the width, height and number from `tabletop-simulator.txt` in the zip.

## Run it yourself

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

## Tests

```bash
npm test
```

The tests draw real cards with a headless canvas, export a PDF, PNG zip and Tabletop Simulator deck, check the examples and the English and Turkish text, and click through the whole interface in jsdom.

With Chrome installed there are two more checks. Start with `npm run dev` for the first one.

```bash
npm run perf -- 90 300 1000   # timings for decks of that many rows
npm run build && npm run check:offline   # saving big decks, and opening with the network off
```

## How it works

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

## License

MIT
