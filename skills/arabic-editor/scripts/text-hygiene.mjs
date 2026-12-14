// Step 1 of the Arabic gate: deterministic text hygiene, with positions.
// Usage: node text-hygiene.mjs <file> [--json]   (or text on stdin)
// Finds what a machine can see. Spelling, grammar, register and meaning
// stay with the readers. Positions are UTF-16 indexes, line and column
// counted from 1. Exit 1 when any finding has severity "error".
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const AR = 'ؠ-يٮ-ۓۺ-ۿݐ-ݿ';
const ARL = new RegExp(`[${AR}]`, 'u');
const LATIN = /[A-Za-z]/;
// Letters that never join to the letter after them (tatweel cannot
// follow them) [S2].
const NO_JOIN_AFTER = /[اأإآٱدذرزوؤءةى]/u;
const BIDI = {
  '‎': 'LRM', '‏': 'RLM', '؜': 'ALM',
  '‪': 'LRE', '‫': 'RLE', '‬': 'PDF',
  '‭': 'LRO', '‮': 'RLO',
  '⁦': 'LRI', '⁧': 'RLI', '⁨': 'FSI', '⁩': 'PDI',
};
// Word-final ya against alef maqsura, per spelling-agreement-grammar.
const MUST_MAQSURA = ['على', 'إلى', 'حتى', 'متى', 'مستشفى', 'لدى', 'سوى'];
const MUST_YA = ['في', 'الذي', 'التي', 'الذين', 'اللذين'];
const SWAPPED_YA = MUST_YA.map((w) => w.replace(/ي$/u, 'ى'));
const SWAPPED_MAQ = MUST_MAQSURA.map((w) => w.replace(/ى$/u, 'ي'));
const CHECK_PAIRS = new Set(['علي', 'إلي', 'هدي']);

export function lineCol(text, index) {
  const before = text.slice(0, index).split('\n');
  return { line: before.length, col: before[before.length - 1].length + 1 };
}

function add(out, text, code, severity, index, len, detail) {
  out.push({
    code, severity, index, ...lineCol(text, index),
    text: text.slice(index, index + len), detail,
  });
}

function regexRule(out, text, re, code, severity, detail) {
  for (const m of text.matchAll(re)) {
    add(out, text, code, severity, m.index, m[0].length, detail);
  }
}

function inLatinToken(text, i) {
  let a = i;
  let b = i;
  while (a > 0 && /[A-Za-z0-9_-]/.test(text[a - 1])) a--;
  while (b < text.length - 1 && /[A-Za-z0-9_-]/.test(text[b + 1])) b++;
  return LATIN.test(text.slice(a, b + 1));
}

function digitSets(text) {
  const sets = { arabicIndic: [], western: [], extended: [] };
  for (const m of text.matchAll(/[٠-٩۰-۹\d]/gu)) {
    const ch = m[0];
    if (/\d/.test(ch) && inLatinToken(text, m.index)) continue;
    const k = ch >= '۰' && ch <= '۹' ? 'extended'
      : ch >= '٠' && ch <= '٩' ? 'arabicIndic' : 'western';
    sets[k].push(m.index);
  }
  return sets;
}

function digitRule(out, text) {
  const { arabicIndic, western, extended } = digitSets(text);
  for (const i of extended) {
    add(out, text, 'EXT-DIGITS', 'error', i, 1,
      'Persian digit; the UAE uses 0-9 or ٠-٩ [S2]');
  }
  if (!arabicIndic.length || !western.length) return;
  const minority = arabicIndic.length < western.length ? arabicIndic
    : western;
  for (const i of minority) {
    add(out, text, 'MIXED-DIGITS', 'error', i, 1,
      `${arabicIndic.length} Arabic-Indic and ${western.length} Western`
      + ' digits in one piece; the sheet picks one');
  }
}

function punctRule(out, text) {
  for (const m of text.matchAll(/[,;?]/gu)) {
    const before = text.slice(0, m.index).trimEnd().slice(-1);
    const after = text.slice(m.index + 1).trimStart()[0] ?? '';
    const digits = /\d/.test(before) && /\d/.test(after);
    const lead = ARL.test(before)
      || (ARL.test(after) && !LATIN.test(before) && !/\d/.test(before));
    if (lead && !digits) {
      add(out, text, 'LATIN-PUNCT', 'error', m.index, 1,
        'Latin , ; ? in an Arabic run; use ، ؛ ؟ [S6]');
    }
  }
}

function bidiRule(out, text) {
  for (const m of text.matchAll(/[‎‏؜‪-‮⁦-⁩]/gu)) {
    const override = /[‪-‮]/u.test(m[0]);
    add(out, text, 'BIDI-CONTROL', override ? 'error' : 'warn',
      m.index, 1, `${BIDI[m[0]]} direction mark; `
      + (override ? 'embeddings and overrides are not used [S1]'
        : 'keep only where a mixed line needs it [S1]'));
  }
}

function tatweelRule(out, text) {
  for (const m of text.matchAll(/ـ+/gu)) {
    const prev = text[m.index - 1] ?? ' ';
    const next = text[m.index + m[0].length] ?? ' ';
    const bad = m[0].length > 1 || !ARL.test(prev) || !ARL.test(next)
      || NO_JOIN_AFTER.test(prev);
    add(out, text, 'TATWEEL', bad ? 'error' : 'warn', m.index,
      m[0].length, bad ? 'tatweel misused: repeated, at a word edge or '
        + 'after a non-joining letter [S2]'
        : 'tatweel between joining letters; the sheet decides [S2]');
  }
}

function yaRule(out, text) {
  const mark = /[ً-ٰٟـ]/gu;
  for (const m of text.matchAll(new RegExp(`[${AR}ً-ٟ]+`, 'gu'))) {
    const w = m[0].replace(mark, '');
    const bare = w.replace(/^[وفبلك](?=ال)/u, '');
    if (CHECK_PAIRS.has(bare)) {
      add(out, text, 'MAQSURA-YA', 'warn', m.index, m[0].length,
        'ambiguous (name or "on me"); confirm the ending');
      continue;
    }
    const swapped = SWAPPED_YA.includes(bare) || SWAPPED_MAQ.includes(bare);
    if (swapped) {
      add(out, text, 'MAQSURA-YA', 'error', m.index, m[0].length,
        'ya and alef maqsura swapped at word end; see spelling');
    }
  }
}

export function scan(text) {
  const out = [];
  digitRule(out, text);
  punctRule(out, text);
  bidiRule(out, text);
  tatweelRule(out, text);
  yaRule(out, text);
  regexRule(out, text, /[یکھہے]/gu, 'PERSIAN-LETTER',
    'error', 'Persian or Urdu letter; Arabic ي or ك expected [S2]');
  regexRule(out, text, /[  ]{2,}/gu, 'DOUBLE-SPACE', 'error',
    'two or more spaces');
  return out.sort((a, b) => a.index - b.index);
}

export function format(findings) {
  const rows = findings.map((f) => `${f.severity.toUpperCase()} `
    + `${f.code} ${f.line}:${f.col} @${f.index} "${f.text}" ${f.detail}`);
  const errors = findings.filter((f) => f.severity === 'error').length;
  rows.push(findings.length ? `FINDINGS ${findings.length} (errors ${errors})`
    : 'CLEAN');
  return rows.join('\n');
}

const main = process.argv[1] && pathToFileURL(process.argv[1]).href;
if (import.meta.url === main) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const text = readFileSync(file ?? 0, 'utf8');
  const found = scan(text);
  console.log(args.includes('--json') ? JSON.stringify(found, null, 1)
    : format(found));
  process.exit(found.some((f) => f.severity === 'error') ? 1 : 0);
}
