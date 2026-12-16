# Changelog

## 1.0.0

First public release.

- Turn a table (CSV, TSV, Excel or pasted cells) into cards: one row per card, a copies column, text and image fields bound with `{{column}}`, rules that change a layer for some cards, and a card back.
- Template editor with text, image, box and circle layers, drag, resize and arrow-key nudging, undo and redo, and touch support.
- Export a print PDF (A4, Letter or A3, bleed, crop marks, mirrored back pages), a zip of PNG images, or Tabletop Simulator deck sheets.
- Three finished example decks and a short first-visit guide.
- Calm, minimal interface for desktop and phone, with a light, dark or system theme and an English and Turkish interface.
- Work is kept in the browser (IndexedDB, so decks with a picture on every card fit) and as a single project file you can save, open or drop on the Data page.
- Works offline and can be installed from the browser menu.
- Keyboard shortcuts (press `?`) and accessibility work: skip link, tab keys, dialogs that manage focus, named controls, and checked contrast.
- Tested with decks of up to 1000 rows (about 2000 cards): the interface stays instant and every export scales linearly with the number of cards.
