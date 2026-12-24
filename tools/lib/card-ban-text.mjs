// Card gate: what the lines say and how they are coloured (LEDGER 4tb;
// owner items 29, 33 to 37, 41, 42, 43, 44, 49, 50, 51, 52, 55, 58, 63,
// 71, 72, 76, 79, 80, 88, 93, 98). Reads the record of one face.
import { lineBox } from './card-ban-layout.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
const ARABIC = /[\u0600-\u06ff]/;
const FREE = new RegExp('@(gmail|googlemail|hotmail|outlook|live|yahoo|ymail'
  + '|icloud|me|aol|msn|proton|protonmail)\\.', 'i');
const PHONE = /^\+971 \d{1,2} \d{3} \d{4}$/;
const PHONEISH = /^[+\d][\d\s()-]{6,}$/;
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PREFIX = new RegExp('^(e-?mail|tel|mob|mobile|phone|web|fax|[tmwfe])'
  + '\\s*[:.]', 'i');
const STREET = new RegExp('\\b(street|road|st\\.|floor|building|po box)\\b'
  + '|\\u0634\\u0627\\u0631\\u0639', 'i');

const details = (r) => r.lines.filter((l) => l.role === 'detail');

/** Items 33, 34, 35, 36, 37, 44: caps, underline, prefixes, separators,
 * long titles. */
export function typeFaults(r) {
  const out = [];
  for (const l of r.lines) {
    const letters = l.text.replace(/[^A-Za-z]/g, '');
    if (letters.length >= 4 && letters === letters.toUpperCase()
      && l.tracking < 0.1) out.push(fault(33, 'caps-no-tracking', `"${l.text}"`
      + ' is all capitals with no 0.10 em tracking'));
    if (MAIL.test(l.text) && l.text !== l.text.toLowerCase()) {
      out.push(fault(34, 'caps-email', `"${l.text}" has capital letters`));
    }
    if (l.underline) out.push(fault(35, 'underline', `"${l.text}" underlined`));
    if (l.role === 'detail' && PREFIX.test(l.text)) out.push(fault(36,
      'prefix', `"${l.text}" has a prefix`));
    if (/[|\u2022\u00b7]/.test(l.text) || (l.role === 'detail'
      && l.text.includes(' / '))) out.push(fault(37, 'separator',
      `"${l.text}" has a separator`));
    if (l.role === 'title' && (l.text.match(/[/|,&]|\band\b/gi) ?? [])
      .length >= 2) out.push(fault(44, 'many-titles', `"${l.text}"`));
  }
  return out;
}

/** Items 41, 42, 43, 49, 50, 51, 55, 63, 71, 72: phone, address, mail
 * and web lines. `store`: the client runs a shop or clinic (item 43). */
export function detailFaults(r, store = false) {
  const out = [];
  const phones = details(r).filter((l) => PHONEISH.test(l.text));
  if (phones.length > 1) out.push(fault(42, 'many-phones', `${phones.length} `
    + 'phone numbers; one direct line is enough'));
  for (const l of phones) {
    if (!PHONE.test(l.text)) out.push(fault(41, 'phone-format',
      `"${l.text}" is not grouped like +971 50 123 4567`));
  }
  for (const l of details(r)) {
    if (FREE.test(l.text)) out.push(fault(49, 'free-mail', `"${l.text}"`));
    if (/https?:\/\/|\bwww\./i.test(l.text)) out.push(fault(51, 'long-url',
      `"${l.text}" carries https:// or www.`));
    if (/[?#=]|\/.+\//.test(l.text.replace(/^\w+:\/\//, ''))) {
      out.push(fault(50, 'tracking-url', `"${l.text}"`));
    }
    if (/[a-z0-9-]+\.[a-z]{2,}/i.test(l.text) && ARABIC.test(l.text)) {
      out.push(fault(72, 'arabic-handle', `"${l.text}" is a Latin handle `
        + 'set with Arabic letters'));
    }
    if (/\[.*\]|xxx|lorem|\.\.\.|0000 0000|000 0000/i.test(l.text)) {
      out.push(fault(55, 'placeholder', `"${l.text}"`));
    }
    if (/\u0647\u0640|\bAH\b|hijri/i.test(l.text)) out.push(fault(71,
      'hijri', `"${l.text}" carries a Hijri date`));
    if (!store && STREET.test(l.text)) out.push(fault(43, 'postal-address',
      `"${l.text}"`));
  }
  return out;
}

/** Item 58: no tracking on Arabic, and no letters set apart. */
export function arabicFaults(r) {
  return r.lines.filter((l) => ARABIC.test(l.text)).flatMap((l) => (l.tracking
    > 0 || /(?:[\u0621-\u064a] ){4,}/.test(`${l.text} `) ? [fault(58,
      'arabic-tracking', `"${l.text}" is spaced apart`)] : []));
}

const lin = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92
  : ((s + 0.055) / 1.055) ** 2.4; };
const lum = (h) => [1, 3, 5].reduce((a, i, k) => a + lin(parseInt(h.slice(i,
  i + 2), 16)) * [0.2126, 0.7152, 0.0722][k], 0);
export const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05)
  / (Math.min(lum(a), lum(b)) + 0.05);

/** Items 52, 79, 88: every line holds 7:1 on the ground. */
export function contrastFaults(r) {
  return r.lines.filter((l) => contrast(l.hex, r.ground) < 7).map((l) => fault(
    52, 'low-contrast', `"${l.text}" is ${contrast(l.hex, r.ground)
      .toFixed(1)}:1 on the ground (7:1 for small type)`));
}

/** Items 29, 76, 80, 93, 98: two weights, two colours, no pure black
 * or default primary, CMYK set, vector, no alpha. */
export function colourFaults(r) {
  const out = [];
  if (new Set(r.lines.map((l) => l.font)).size > 2) out.push(fault(29,
    'weights', 'more than two weights'));
  const hexes = new Set([r.ground, ...r.lines.map((l) => l.hex),
    ...r.boxes.flatMap((b) => (b.hex ? [b.hex] : []))]
    .map((h) => h.toLowerCase()));
  const logo = new Set(r.boxes.filter((b) => b.role === 'logo' && b.hex)
    .map((b) => b.hex.toLowerCase()));
  const own = [...hexes].filter((h) => !logo.has(h));
  if (own.length > 2) out.push(fault(76, 'colours', `${own.length} colours `
    + `on one face (${own.join(' ')})`));
  for (const h of hexes) {
    if (['#000000', '#ff0000', '#0000ff', '#00ff00'].includes(h)) {
      out.push(fault(h === '#000000' ? 93 : 80, 'default-colour', `${h} off `
        + 'the colour picker (use a deep near-black or the client colour)'));
    }
    if (!r.cmyk?.[h.toUpperCase()] && !r.cmyk?.[h]) out.push(fault(98,
      'no-cmyk', `${h} has no CMYK value`));
  }
  if (!r.vector) out.push(fault(98, 'raster', 'the master is not vector'));
  if (r.alpha) out.push(fault(98, 'alpha', 'RGB transparency in the master'));
  return out;
}

export { lineBox };
/** Every text and colour fault of one face. */
export const textFaults = (r, store = false) => [...typeFaults(r),
  ...detailFaults(r, store), ...arabicFaults(r), ...contrastFaults(r),
  ...colourFaults(r)];
