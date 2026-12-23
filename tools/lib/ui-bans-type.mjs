// Typography and Arabic detectors (4sd, 4se A5, 4sh 21-40).
import {
  blockOf, declarations, lineIndex, ruleBlocks,
} from './ui-bans-css.mjs';

const TYPE = new Set(['letter-spacing', 'font-size', 'line-height',
  'font-family']);
const AR_SEL = new RegExp([':lang\\(ar\\)', '\\[lang\\^?=["\']?ar',
  '\\[dir=["\']?rtl', '\\.ar\\b', '\\.rtl\\b', 'arabic'].join('|'), 'i');
const AR_DOC = /<html[^>]*(?:lang=["']ar|dir=["']rtl)/i;
const EN_SEL = /lang\(en\)|lang=["']?en|\.en\b|latin|not\(:lang\(ar\)\)/i;
export const HEADISH = new RegExp(['\\bh[1-6]\\b', 'title',
  'heading', 'display',
  'hero', 'eyebrow', 'label', 'badge', 'caption', 'btn', 'button', 'nav',
  'tab', 'pill', 'tag', 'chip'].join('|'), 'i');
const allow = (text, id) => new RegExp(`ui-bans-allow:\\s*${id}`).test(text);

const spacing = (v) => !/^\s*(0(px|em|rem)?|normal|inherit|initial|unset)?\s*$/
  .test(v);

function arabicBlock(b, arDoc) {
  if (!b) return false;
  if (AR_SEL.test(b.selector)) return !EN_SEL.test(b.selector);
  return arDoc && !EN_SEL.test(b.selector);
}

// 4sd, 4sh 26: never any letter-spacing on Arabic (it breaks the joins).
export function arabicTracking({ text }) {
  const out = [];
  const blocks = ruleBlocks(text);
  const arDoc = AR_DOC.test(text);
  for (const d of declarations(text, TYPE)) {
    if (d.prop !== 'letter-spacing' || !spacing(d.value)) continue;
    if (arabicBlock(blockOf(blocks, d.index), arDoc)) {
      out.push({ line: d.line, why: 'letter-spacing on Arabic' });
    }
  }
  const lines = text.split('\n');
  lines.forEach((l, i) => {
    const ar = /[\u0600-\u06FF]/.test(l)
      || /\b(?:lang=["']ar|dir=["']rtl)/.test(l);
    const tw = /\b(?:rtl:|ar:)tracking-(?!normal)\S/.test(l);
    const st = /letter-?spacing\s*[:=]\s*['"]?\s*[-\d.]*[1-9]/i.test(l);
    if (tw || (ar && st && !blocks.length)) {
      out.push({ line: i + 1, why: 'letter-spacing on Arabic' });
    }
  });
  return out;
}

function px(v, basis = 16) {
  const m = /^\s*([\d.]+)\s*(px|rem|em|%)?\s*$/.exec(v);
  if (!m) return null;
  const n = +m[1];
  if (m[2] === 'rem' || m[2] === 'em') return n * 16;
  return m[2] === '%' ? n / 100 * basis : n;
}

// 4sh 25, 37: Arabic body text at least 16 px, line-height at least 1.6.
export function arabicBody({ text }) {
  const out = [];
  const blocks = ruleBlocks(text);
  const arDoc = AR_DOC.test(text);
  for (const d of declarations(text, TYPE)) {
    const b = blockOf(blocks, d.index);
    if (!arabicBlock(b, arDoc) || HEADISH.test(b.selector)) continue;
    if (d.prop === 'font-size') {
      const n = px(d.value);
      if (n !== null && n < 16) {
        out.push({ line: d.line, why: `Arabic body at ${n} px, under 16` });
      }
    } else if (d.prop === 'line-height') {
      const raw = /^\s*([\d.]+)\s*(%)?\s*$/.exec(d.value);
      const n = raw ? (raw[2] ? +raw[1] / 100 : +raw[1]) : null;
      if (n !== null && n < 1.6) {
        out.push({ line: d.line, why: `Arabic line-height ${n}, under 1.6` });
      }
    }
  }
  return out;
}

const ALWAYS = new RegExp(['roboto', 'comic sans', 'papyrus',
  'brush script', 'lobster', 'pacifico', 'jokerman', 'curlz', 'chiller',
  'kristen'].join('|'), 'i');
const UNSTYLED = new Set(['arial', 'helvetica', 'times new roman', 'times',
  'verdana', 'tahoma', 'calibri', 'system-ui', '-apple-system',
  'blinkmacsystemfont', 'segoe ui', 'sans-serif', 'serif']);
const first = (v) =>
  v.split(',')[0].replace(/['"`;]/g, '').trim().toLowerCase();

// 4sd, 4se A5, 4sh 22: banned and unstyled fonts. Roboto only for a
// government client, marked `ui-bans-allow: gov-roboto`.
export function bannedFonts({ text }) {
  const out = [];
  const govOk = allow(text, 'gov-roboto');
  for (const d of declarations(text, new Set(['font-family']))) {
    if (/^\s*(inherit|var\(|initial|unset)/i.test(d.value)) continue;
    const hit = ALWAYS.exec(d.value);
    if (hit && !(govOk && /roboto/i.test(hit[0]))) {
      out.push({ line: d.line, why: `banned font ${hit[0]}` });
    } else if (UNSTYLED.has(first(d.value))) {
      out.push({ line: d.line, why: `unstyled font ${first(d.value)}` });
    }
  }
  const at = lineIndex(text);
  const gf = /fonts\.googleapis\.com[^"')\s]*(roboto)/gi;
  for (const m of text.matchAll(gf)) {
    if (!govOk) out.push({ line: at(m.index), why: 'banned font Roboto' });
  }
  return out;
}
