// English and Turkish interface text.
import { createContext, useContext } from 'react'

const en = {
  tagline: 'Spreadsheet in, print-ready cards out.',
  tab_data: 'Data', tab_design: 'Design', tab_cards: 'Cards', tab_export: 'Export',
  new: 'New', open: 'Open', save: 'Save', undo: 'Undo', redo: 'Redo',
  confirm_new: 'Start a new deck? Unsaved changes will be lost.', yes: 'Yes', cancel: 'Cancel',
  project_name: 'Deck name',
  // data
  data_title: 'Your cards come from a table',
  data_intro: 'Each row is one card and each column is a field you can place on the card, like name, cost or rules text.',
  drop_here: 'Drop a CSV or Excel (.xlsx) file here',
  choose_file: 'Choose file', paste_cells: 'Paste cells', try_sample: 'Try the sample deck',
  paste_hint: 'Copy cells from Excel or Google Sheets (with the header row) and paste them here.',
  use_pasted: 'Use these rows', rows_count: '{n} rows', cards_count: '{n} cards',
  qty_column: 'Copies column', qty_none: 'One of each', name_column: 'Card name column',
  replace_data: 'Replace data', showing_first: 'Showing the first {n} rows.',
  images_title: 'Images', images_intro: 'Add art and icons. An image layer can show a fixed image, or pick one per card from a column: a card whose value is "Ember Fox" uses the image named Ember Fox.png.',
  add_images: 'Add images', no_images: 'No images yet.', remove: 'Remove',
  err_format: 'This file type is not supported. Save it as .xlsx or .csv and try again.',
  err_empty: 'That table looks empty.', err_read: 'Could not read that file.',
  data_loaded: 'Loaded {n} rows.',
  // design
  front: 'Front', back: 'Back', card_of: 'Card {i} of {n}', prev: 'Previous card', next: 'Next card',
  add_text: 'Text', add_image: 'Image', add_rect: 'Box', add_ellipse: 'Circle',
  layers: 'Layers', no_layers: 'Add a text, image or shape layer to start your design.',
  up: 'Move up', down: 'Move down', duplicate: 'Duplicate', delete: 'Delete', show: 'Show', hide: 'Hide',
  card_settings: 'Card', card_size: 'Size', custom: 'Custom', width: 'Width', height: 'Height',
  bleed: 'Bleed', background: 'Background', mm: 'mm',
  layer: 'Layer', name: 'Name', x: 'X', y: 'Y', w: 'W', h: 'H', opacity: 'Opacity',
  text: 'Text', insert_field: 'Insert field', font: 'Font', size_pt: 'Size (pt)', bold: 'Bold', italic: 'Italic',
  color: 'Colour', align: 'Align', valign: 'Vertical', autofit: 'Shrink to fit', line_height: 'Line height',
  left: 'Left', center: 'Centre', right: 'Right', top: 'Top', middle: 'Middle', bottom: 'Bottom',
  image_source: 'Image', from_column: 'From column', fixed_image: 'Fixed image', choose: 'Choose…',
  fit: 'Fit', cover: 'Fill (crop)', contain: 'Fit inside', radius: 'Corner radius',
  fill: 'Fill', no_fill: 'No fill', stroke: 'Outline', stroke_w: 'Outline width',
  rules: 'Rules', rules_intro: 'Change a layer for some cards, for example a red gem on every Fire card.',
  add_rule: 'Add rule', when: 'When', then_set: 'set', to: 'to',
  op_eq: 'is', op_neq: 'is not', op_contains: 'contains', op_empty: 'is empty', op_notempty: 'is not empty',
  prop_fill: 'fill', prop_stroke: 'outline', prop_color: 'text colour', prop_text: 'text', prop_hidden: 'hidden', prop_src: 'image',
  needs_data: 'Load a table first so there are cards to design.',
  back_note: 'The back is the same for every card.',
  editor_hint: 'Drag a layer to move it, drag its corner to resize. Arrow keys nudge.',
  // cards
  cards_title: 'All cards', click_to_edit: 'Tap a card to edit it.', show_more: 'Show more',
  // export
  pdf_title: 'Print PDF', pdf_intro: 'Cards laid out on pages, ready to print and cut.',
  page: 'Page', gap: 'Gap', with_bleed: 'Include bleed', crop_marks: 'Crop marks', backs_pages: 'Add back pages (double-sided)',
  quality: 'Quality', dpi_150: 'Draft (150 dpi)', dpi_300: 'Print (300 dpi)',
  layout_info: '{per} cards per page, {pages} pages', make_pdf: 'Make PDF', too_big: 'The card does not fit on this page.',
  png_title: 'PNG images', png_intro: 'One image per card, plus the back, in a zip file.', make_png: 'Make PNG zip',
  tts_title: 'Tabletop Simulator', tts_intro: 'Deck sheets of up to 69 cards with the back in the hidden slot, plus how to import them.', make_tts: 'Make TTS deck',
  project_title: 'Project file', project_intro: 'Everything in one .json file: table, design, rules and images. Open it later to keep working.',
  save_project: 'Save project', open_project: 'Open project',
  working: 'Working… {done} of {total}', saved_ok: 'Saved {name}', declined: 'Save cancelled.',
  err_busy: 'Another save is still waiting for your answer.', err_host: 'This app cannot save files. Open the page in a browser to save.',
  err_wait: 'Getting ready, try again in a moment.', err_generic: 'Something went wrong: {msg}',
  no_cards: 'There are no cards yet.', err_project: 'That is not a deck project file.',
  autosave_off: 'This deck is too big to keep in the browser. Save the project file.',
  local_note: 'Your files never leave this device.',
  sample_note: 'Sample deck',
}

const tr = {
  tagline: 'Tablo girer, baskıya hazır kartlar çıkar.',
  tab_data: 'Veri', tab_design: 'Tasarım', tab_cards: 'Kartlar', tab_export: 'Dışa aktar',
  new: 'Yeni', open: 'Aç', save: 'Kaydet', undo: 'Geri al', redo: 'Yinele',
  confirm_new: 'Yeni deste başlatılsın mı? Kaydedilmemiş değişiklikler kaybolur.', yes: 'Evet', cancel: 'Vazgeç',
  project_name: 'Deste adı',
  data_title: 'Kartların bir tablodan gelir',
  data_intro: 'Her satır bir kart, her sütun karta yerleştirebileceğin bir alandır: ad, maliyet ya da kural metni gibi.',
  drop_here: 'CSV ya da Excel (.xlsx) dosyasını buraya bırak',
  choose_file: 'Dosya seç', paste_cells: 'Hücre yapıştır', try_sample: 'Örnek desteyi dene',
  paste_hint: 'Excel ya da Google E-Tablolar\'dan hücreleri başlık satırıyla birlikte kopyalayıp buraya yapıştır.',
  use_pasted: 'Bu satırları kullan', rows_count: '{n} satır', cards_count: '{n} kart',
  qty_column: 'Adet sütunu', qty_none: 'Her karttan bir tane', name_column: 'Kart adı sütunu',
  replace_data: 'Veriyi değiştir', showing_first: 'İlk {n} satır gösteriliyor.',
  images_title: 'Görseller', images_intro: 'Çizim ve ikon ekle. Görsel katmanı sabit bir görsel gösterebilir ya da her kart için bir sütundan seçebilir: değeri "Ember Fox" olan kart Ember Fox.png adlı görseli kullanır.',
  add_images: 'Görsel ekle', no_images: 'Henüz görsel yok.', remove: 'Kaldır',
  err_format: 'Bu dosya türü desteklenmiyor. .xlsx ya da .csv olarak kaydedip yeniden dene.',
  err_empty: 'Tablo boş görünüyor.', err_read: 'Dosya okunamadı.',
  data_loaded: '{n} satır yüklendi.',
  front: 'Ön yüz', back: 'Arka yüz', card_of: 'Kart {i} / {n}', prev: 'Önceki kart', next: 'Sonraki kart',
  add_text: 'Metin', add_image: 'Görsel', add_rect: 'Kutu', add_ellipse: 'Daire',
  layers: 'Katmanlar', no_layers: 'Tasarıma başlamak için metin, görsel ya da şekil katmanı ekle.',
  up: 'Yukarı taşı', down: 'Aşağı taşı', duplicate: 'Çoğalt', delete: 'Sil', show: 'Göster', hide: 'Gizle',
  card_settings: 'Kart', card_size: 'Boyut', custom: 'Özel', width: 'Genişlik', height: 'Yükseklik',
  bleed: 'Taşma payı', background: 'Arka plan', mm: 'mm',
  layer: 'Katman', name: 'Ad', x: 'X', y: 'Y', w: 'G', h: 'Y', opacity: 'Opaklık',
  text: 'Metin', insert_field: 'Alan ekle', font: 'Yazı tipi', size_pt: 'Boyut (pt)', bold: 'Kalın', italic: 'İtalik',
  color: 'Renk', align: 'Hizalama', valign: 'Dikey', autofit: 'Sığmazsa küçült', line_height: 'Satır aralığı',
  left: 'Sol', center: 'Orta', right: 'Sağ', top: 'Üst', middle: 'Orta', bottom: 'Alt',
  image_source: 'Görsel', from_column: 'Sütundan', fixed_image: 'Sabit görsel', choose: 'Seç…',
  fit: 'Yerleşim', cover: 'Doldur (kırp)', contain: 'İçine sığdır', radius: 'Köşe yuvarlaklığı',
  fill: 'Dolgu', no_fill: 'Dolgu yok', stroke: 'Kenar', stroke_w: 'Kenar kalınlığı',
  rules: 'Kurallar', rules_intro: 'Bazı kartlarda bir katmanı değiştir, örneğin her Ateş kartında kırmızı taş.',
  add_rule: 'Kural ekle', when: 'Eğer', then_set: 'ise', to: 'değeri',
  op_eq: 'eşittir', op_neq: 'eşit değil', op_contains: 'içerir', op_empty: 'boş', op_notempty: 'boş değil',
  prop_fill: 'dolgu', prop_stroke: 'kenar', prop_color: 'yazı rengi', prop_text: 'metin', prop_hidden: 'gizli', prop_src: 'görsel',
  needs_data: 'Tasarlanacak kart olması için önce bir tablo yükle.',
  back_note: 'Arka yüz bütün kartlarda aynıdır.',
  editor_hint: 'Katmanı taşımak için sürükle, boyutlandırmak için köşesinden çek. Ok tuşları ince ayar yapar.',
  cards_title: 'Bütün kartlar', click_to_edit: 'Düzenlemek için karta dokun.', show_more: 'Daha fazla göster',
  pdf_title: 'Baskı PDF\'i', pdf_intro: 'Kartlar sayfalara dizilir, yazdırıp kesmeye hazır.',
  page: 'Sayfa', gap: 'Boşluk', with_bleed: 'Taşma payını ekle', crop_marks: 'Kesim işaretleri', backs_pages: 'Arka yüz sayfaları ekle (çift taraflı)',
  quality: 'Kalite', dpi_150: 'Taslak (150 dpi)', dpi_300: 'Baskı (300 dpi)',
  layout_info: 'Sayfa başına {per} kart, {pages} sayfa', make_pdf: 'PDF oluştur', too_big: 'Kart bu sayfaya sığmıyor.',
  png_title: 'PNG görseller', png_intro: 'Her kart için bir görsel ve arka yüz, zip dosyasında.', make_png: 'PNG zip oluştur',
  tts_title: 'Tabletop Simulator', tts_intro: 'En fazla 69 kartlık deste sayfaları, gizli yuvada arka yüz ve içe aktarma notu.', make_tts: 'TTS destesi oluştur',
  project_title: 'Proje dosyası', project_intro: 'Tablo, tasarım, kurallar ve görseller tek bir .json dosyasında. Sonra açıp devam edebilirsin.',
  save_project: 'Projeyi kaydet', open_project: 'Proje aç',
  working: 'Hazırlanıyor… {done} / {total}', saved_ok: '{name} kaydedildi', declined: 'Kaydetme iptal edildi.',
  err_busy: 'Başka bir kaydetme hâlâ cevabını bekliyor.', err_host: 'Bu uygulama dosya kaydedemiyor. Kaydetmek için sayfayı tarayıcıda aç.',
  err_wait: 'Hazırlanıyor, birazdan tekrar dene.', err_generic: 'Bir sorun çıktı: {msg}',
  no_cards: 'Henüz kart yok.', err_project: 'Bu bir deste proje dosyası değil.',
  autosave_off: 'Bu deste tarayıcıda saklanamayacak kadar büyük. Proje dosyasını kaydet.',
  local_note: 'Dosyaların bu cihazdan hiç çıkmaz.',
  sample_note: 'Örnek deste',
}

export const DICTS = { en, tr }

export function makeT(lang) {
  const d = DICTS[lang] || en
  return (key, vars) => {
    let s = d[key] ?? en[key] ?? key
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
    return s
  }
}

export const LangContext = createContext({ lang: 'en', t: makeT('en') })
export const useT = () => useContext(LangContext).t
