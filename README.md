# Deckpress

Turn a spreadsheet into print-ready playing cards, right in the browser.

Deckpress is a prototyping tool for people designing their own card and board games. Each row of your table is a card. You design one card template, bind its text and images to your columns, and Deckpress lays out every card for printing or for Tabletop Simulator.

No server, no account, no upload: everything runs on your device.

## Features

- **Data in:** CSV, TSV, Excel (.xlsx), or cells pasted straight from Excel or Google Sheets. The first row is the header.
- **Copies:** pick a quantity column and each card is repeated that many times.
- **Template editor:** text, image, box and circle layers. Drag to move, drag the corner to resize, arrow keys to nudge. Works with touch.
- **Field binding:** write `{{name}}` or `{{cost}}` in any text layer and each card shows its own value.
- **Text that fits:** long text wraps and shrinks to stay inside its box.
- **Images per card:** an image layer can take its file name from a column, so a card whose `type` is `Fire` uses `Fire.png`.
- **Rules:** change a layer for some cards, for example a red gem on every Fire card, or hide an icon when a column is empty.
- **Card back** with its own design.
- **Live grid** of every card.
- **Print PDF:** A4, Letter or A3, poker, bridge, euro, mini, tarot, square or custom card sizes, bleed, crop marks, and mirrored back pages for double-sided printing.
- **PNG export:** one image per card plus the back, in a zip.
- **Tabletop Simulator export:** deck sheets of up to 69 cards with the back in the hidden slot, plus the numbers to type into TTS.
- **Project file:** the table, design, rules and images saved in one `.json` file. Open it from the File menu, or drop it on the Data page. Your work is also kept in the browser between visits, even decks with a picture on every card.
- **Works offline:** after the first visit the app opens without internet, and it can be installed from the browser menu.
- **Examples:** three finished decks to start from (creature cards, flashcards, quest cards).
- **Keyboard:** Ctrl+S saves the project, Ctrl+O opens one, `[` and `]` step through cards, arrow keys move a layer, and `?` lists them all.
- Light, dark or system theme.
- English and Turkish interface.

## Getting started

```bash
npm install
npm run dev
```

Open the address Vite prints. Press **Try the sample deck** to see a finished example.

## Building

```bash
npm run build          # static site in dist/
npm run build:single   # one self-contained dist-single/index.html that also works offline
```

## Tests

```bash
npm test
```

The tests draw real cards with a headless canvas, export a PDF, PNG zip and Tabletop Simulator deck, and click through the whole interface in jsdom.

## How it works

| Part | File |
| --- | --- |
| Data model, card sizes, rules, sample deck | `src/model.js` |
| Reading CSV and Excel | `src/data.js` |
| Canvas renderer used by the editor, the grid and every export | `src/render.js` |
| PDF, PNG and Tabletop Simulator export | `src/export.js` |
| Interface | `src/App.jsx`, `src/components/` |

Built with React, Vite, pdf-lib, JSZip, Papa Parse and read-excel-file.

## License

MIT
