// Card gates for the two screen surfaces of the kit (LEDGER 4tb, the
// standard's ruling 1): the digital card page and the email signature.
// They read the records the generators make (packages/business-kit/src/
// surface-rec.ts: lines and boxes in px) and return faults as
// "ban-<item> <code>: <why>". Print-only items (mm margins, pt sizes,
// ink share, QR millimetres, CMYK, the two faces) do not fit a screen;
// org/card-bans.json maps each item to the surfaces it binds.
import { arabicFaults, contrast, detailFaults, typeFaults } from
  './card-ban-text.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
export const MIN_INSET_PX = 20;
export const MIN_CONTRAST = 4.5;
const DEFAULT_RGB = { '#ff0000': 80, '#0000ff': 80, '#00ff00': 80,
  '#000000': 93 };
const AR_PREFIX = new RegExp('^(\\u0627\\u0644\\u0647\\u0627\\u062a'
  + '\\u0641|\\u0647\\u0627\\u062a\\u0641|\\u0627\\u0644\\u0628'
  + '\\u0631\\u064a\\u062f|\\u0627\\u0644\\u0645\\u0648\\u0642'
  + '\\u0639|\\u062c\\u0648\\u0627\\u0644)\\s*[:\\uff1a]');

const dedupe = (a) => [...new Set(a)];
const details = (r) => r.lines.filter((l) => l.role === 'detail');

/** Items 33 to 37, 41, 42, 43, 44, 49, 50, 51, 55, 58, 71, 72 (the text
 * rules of the print gate, read off a screen record). A WhatsApp number
 * is a messaging link, not a second phone line (item 42). */
export function textFaults(r, store = false) {
  const plain = { ...r, lines: r.lines.filter((l) => l.kind !== 'whatsapp') };
  const wa = r.lines.filter((l) => l.kind === 'whatsapp');
  const out = [...typeFaults(r), ...detailFaults(plain, store),
    ...arabicFaults(r),
    ...wa.flatMap((l) => detailFaults({ lines: [l] }, store))];
  for (const l of details(r)) {
    if (AR_PREFIX.test(l.text)) out.push(fault(36, 'prefix',
      `"${l.text}" has a prefix`));
  }
  return dedupe(out);
}

/** Items 63 and 72: on a right-to-left surface numbers, mail and web
 * addresses sit in left-to-right islands, so +971 stays on the left. */
export function islandFaults(r) {
  if (r.dir !== 'rtl') return [];
  return details(r).flatMap((l) => {
    if (l.island) return [];
    if (l.kind === 'phone' || l.kind === 'whatsapp') return [fault(63,
      'rtl-phone', `"${l.text}" is not set left to right`)];
    return l.kind === 'email' || l.kind === 'web' ? [fault(72,
      'handle-island', `"${l.text}" is not set left to right`)] : [];
  });
}

/** Item 62: English on a left-to-right grid, Arabic on a right-to-left
 * one, and the markup says the same as the content. */
export function directionFaults(r) {
  const want = r.lang === 'ar' ? 'rtl' : 'ltr';
  return r.dir !== want || r.htmlDir !== want || r.htmlLang !== r.lang
    ? [fault(62, 'direction', `${r.lang} content is ${r.dir}, markup `
      + `${r.htmlLang} ${r.htmlDir}; it must be ${want}`)] : [];
}

/** Items 80, 93: no colour-picker red, green or blue, no pure black. */
export function defaultColourFaults(r) {
  return dedupe(r.hexes.map((h) => h.toLowerCase()).filter((h) =>
    DEFAULT_RGB[h]).map((h) => fault(DEFAULT_RGB[h], 'default-colour',
    `${h} off the colour picker (use a deep near-black or the client `
    + 'colour)')));
}

/** Items 52, 79, 88: every text pair holds 4.5:1 (screen type, ruling 5). */
export function contrastFaults(r) {
  return r.pairs.filter(([a, b]) => contrast(a, b) < MIN_CONTRAST).map(
    ([a, b]) => fault(52, 'low-contrast', `${a} on ${b} is `
      + `${contrast(a, b).toFixed(1)}:1 (${MIN_CONTRAST}:1 at least)`));
}

/** Items 53, 91: the QR is one ink on one ground, with no picture in the
 * middle, and carries no "Scan me" label. */
export function qrFaults(r) {
  const q = r.boxes.find((b) => b.role === 'qr');
  if (!q) return [];
  const out = [];
  if (!q.hex || !q.bg) out.push(fault(91, 'qr-colour', 'the QR is not one '
    + 'ink on one ground'));
  if (q.logoInside) out.push(fault(91, 'qr-logo', 'a picture inside the QR'));
  if (r.lines.some((l) => l.kind === 'qr'
    && /scan\s*me|\u0627\u0645\u0633\u062d\u0646\u064a/i.test(l.text))) {
    out.push(fault(53, 'qr-label', 'a "Scan me" label on the QR'));
  }
  return out;
}

/** Every fault of one digital card page. `store`: a shop or clinic. */
export function digitalFaults(r, store = false) {
  const out = [...textFaults(r, store), ...islandFaults(r),
    ...directionFaults(r), ...defaultColourFaults(r), ...contrastFaults(r),
    ...qrFaults(r)];
  if (r.insetPx < MIN_INSET_PX) out.push(fault(2, 'inset', `content is `
    + `${r.insetPx} px from the screen edge (${MIN_INSET_PX} at least)`));
  return out;
}

/** Items 3, 12, 13, 16, 17, 22, 96, 97: a signature is the name, the
 * title, up to four contact lines and the logo, with nothing drawn. */
export function sigContentFaults(r) {
  const out = [];
  if (r.lines.some((l) => !['name', 'title', 'org', 'detail']
    .includes(l.role))) out.push(fault(17, 'extra-text', 'text that is '
    + 'not a name, title, company or contact line (a tagline or a slogan)'));
  if (details(r).length > 4) out.push(fault(3, 'brochure',
    `${details(r).length} contact lines`));
  const extra = r.boxes.filter((b) => b.role !== 'logo');
  const rules = extra.filter((b) => ['rule', 'band'].includes(b.role));
  if (rules.length) out.push(fault(12, 'no-rule', 'a rule or band is '
    + 'drawn in the signature'));
  if (rules.length >= 3) out.push(fault(22, 'dividers', `${rules.length} `
    + 'divider lines'));
  if (extra.some((b) => b.role === 'border')) out.push(fault(13, 'no-border',
    'a border is drawn around the signature'));
  if (extra.some((b) => ['icons', 'social'].includes(b.role))) {
    out.push(fault(16, 'social-row', 'a row of social icons'));
  }
  if (extra.some((b) => b.role === 'badge')) out.push(fault(97, 'badge',
    'an award badge, partner or client logo'));
  if (extra.some((b) => !['rule', 'band', 'border', 'icons', 'social',
    'badge'].includes(b.role))) out.push(fault(96, 'extra-art', 'art that '
    + 'is not the logo (a photo, a QR, an icon)'));
  return out;
}

/** Items 29, 76: two weights, two colours. */
export function sigStyleFaults(r) {
  const out = [], w = new Set(r.lines.map((l) => l.weight));
  const h = new Set(r.hexes.map((x) => x.toLowerCase()));
  if (w.size > 2) out.push(fault(29, 'weights', `${w.size} weights`));
  if (h.size > 2) out.push(fault(76, 'colours', `${h.size} colours `
    + `(${[...h].join(' ')})`));
  return out;
}

/** Every fault of one email signature block. */
export function signatureFaults(r, store = false) {
  return [...textFaults(r, store), ...islandFaults(r),
    ...directionFaults(r), ...defaultColourFaults(r), ...contrastFaults(r),
    ...sigContentFaults(r), ...sigStyleFaults(r)];
}

const hexKey = (r) => [...new Set(r.hexes.map((x) => x.toLowerCase()))]
  .sort().join(' ');
const named = (r, role) => r.lines.find((l) => l.role === role);

/** Items 60, 68, 69, 87: the English and the Arabic of one person. */
export function surfacePairFaults(en, ar) {
  if (!en || !ar) return [];
  const out = [], a = named(ar, 'name'), e = named(en, 'name');
  if (a && e && a.sizePx < e.sizePx) out.push(fault(60, 'arabic-smaller',
    `the Arabic name is ${a.sizePx} px, the English ${e.sizePx} px`));
  const la = ar.boxes.find((b) => b.role === 'logo');
  const le = en.boxes.find((b) => b.role === 'logo');
  if (la && le && la.hPx < le.hPx) out.push(fault(68, 'arabic-logo-smaller',
    `the Arabic logo is ${la.hPx} px high, the English ${le.hPx} px`));
  if (ar.insetPx !== en.insetPx) out.push(fault(69, 'margins-differ',
    `${en.insetPx} px and ${ar.insetPx} px from the edge`));
  if (hexKey(en) !== hexKey(ar)) out.push(fault(87, 'colours-differ',
    'the English and Arabic sides do not use the same colours'));
  return out;
}
