# itch.io page for Deckpress

Everything to paste into the page, in the order the form asks for it.

## Details

- **Title:** Deckpress
- **Project URL:** deckpress (or any free name)
- **Short description or tagline:** Turn a spreadsheet into print-ready playing cards. Free, in your browser, works offline.
- **Classification:** Tools
- **Kind of project:** HTML (plays in the browser)
- **Release status:** Released
- **Pricing:** No payments, or "Pay what you want" with a minimum of 0 (your choice)
- **Tags** (up to 10): card-game, board-game, print-and-play, tabletop-simulator, prototyping, game-design, tool, offline, pdf, csv
- **Genre / category:** Tool for making card and board games

## Uploads

| File | How to mark it |
| --- | --- |
| `release/deckpress-1.0.0-html5.zip` | **This file will be played in the browser** |
| `release/deckpress-1.0.0-offline.zip` | Download, for **Windows, macOS, Linux** (it is one web page that runs on any of them) |

Make both with `npm run pack:itch`.

Embed options for the browser version:

- Viewport size: **1280 × 800**
- Enable **fullscreen button**; keep **mobile friendly** on
- Leave **SharedArrayBuffer** off; no "automatically start" needed
- If saving a PDF or zip does nothing inside the embedded frame, point people to the Download as well. The page text below already does.

## Images

- **Cover image (630 × 500):** `docs/itch/cover-630x500.png`
- **Screenshots**, in this order (all in `docs/screenshots/`):
  1. `design.png`: "Design one card. Every card follows it."
  2. `cards.png`: "See every card at once."
  3. `data.png`: "Cards come from a table."
  4. `export.png`: "Print a PDF, save images or make Tabletop Simulator sheets."
  5. `design-dark.png`: "Light and dark themes."
  6. `mobile-design.png`: "Works on a phone."

## Description

Paste this into the description box (itch.io accepts Markdown).

```markdown
**Turn a spreadsheet into print-ready playing cards. Free, in your browser, no account.**

Deckpress is a small tool for people who design their own card and board games. Each row of your table is a card. You design one card, tie its text and pictures to your columns, and Deckpress lays out every card for printing or for Tabletop Simulator.

### How it works

1. **Load a table.** A CSV or Excel file, or cells pasted from a spreadsheet. Or start from one of three finished examples.
2. **Design one card.** Text, image, box and circle layers. Write `{{name}}` or `{{cost}}` and each card shows its own value. Long text shrinks to fit.
3. **Add rules.** Change a layer for some cards: a red gem on every Fire card, an icon that hides when a column is empty.
4. **Export.** A print PDF with bleed, crop marks and mirrored back pages, a zip of PNG images, or deck sheets for Tabletop Simulator.

### Good to know

- **Private.** Everything runs on your device. Your table and pictures are never uploaded.
- **Works offline.** After the first visit it opens without internet. The download version is one file you can open any time.
- **Keeps your work.** Your deck is saved in the browser between visits, and as one project file you can save, open or drop onto the page.
- **Handles big decks.** Tested with 1000 rows (about 2000 cards).
- **Phone friendly,** with a light, dark or system theme and an English and Turkish interface.
- Press `?` inside the app for the keyboard shortcuts.

### Tips

- Print the PDF at 100%, with "fit to page" off.
- Turn on "Add back pages" for double-sided cards.
- In Tabletop Simulator use Objects > Components > Custom > Deck and type the numbers from the text file in the zip.

If saving a file does not work inside the embedded window on this page, use the download version or open the page in its own tab.

Free and open source (MIT). Feedback and ideas are welcome in the comments.
```

## Devlog post (optional)

> **Deckpress 1.0**
> Deckpress turns a spreadsheet into print-ready cards: design one card, and every row becomes a card. 1.0 adds three finished example decks, an installable offline version, a calm interface for desktop and phone, and keeps even big decks with a picture on every card in your browser. Try it above, or download the single-file version.

## Turkish short version (if you want a Turkish page too)

- **Tagline:** Tabloyu baskıya hazır oyun kartlarına çevir. Ücretsiz, tarayıcıda, internetsiz de çalışır.
- **Description:** Deckpress, kendi kart ve masa oyunlarını tasarlayanlar için küçük bir araç. Tablonun her satırı bir karttır. Tek bir kart tasarlarsın, yazı ve görselleri sütunlara bağlarsın; Deckpress bütün kartları baskı ya da Tabletop Simulator için dizer. CSV veya Excel yükle (ya da üç hazır örnekten biriyle başla), PDF, PNG ya da TTS sayfası al. Her şey cihazında çalışır, hiçbir şey yüklenmez.
