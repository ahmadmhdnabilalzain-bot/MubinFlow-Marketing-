// Pure text and style rules for site-bar-check.

// Whole-line patterns catch template text, not a sentence that happens
// to say "your brand".
const PLACEHOLDERS = [
  /^your (?:brand|company|logo|name)(?: \w+)?\.?$/i, /\bYour Brand\b/,
  /name surname/i, /lorem/i, /\bTODO\b/, /example inc/i,
  /^company name$/i, /your name here/i, /sample text/i,
  /insert (?:text|copy)/i, /heading goes here/i, /\[(?:brand|name|text)\]/i,
  // a sample testimonial: its label, its words and its signature line
  /نص تجريبي/, /رأي توضيحي/, /^example quote$/i,
  /client.s (?:own )?words go here/i, /هنا (?:تكتب )?كلمات عميل/,
];

// Arabic vowel marks, set aside so a marked word still matches.
const MARKS = /[\u064B-\u065F\u0670]/g;

// Visible-text lines that match a placeholder pattern.
export function findPlaceholders(text) {
  const hits = [];
  for (const line of text.split('\n')) {
    const t = line.trim();
    const bare = t.replace(MARKS, '');
    if (t && PLACEHOLDERS.some((re) => re.test(bare))) {
      hits.push(t.slice(0, 80));
    }
  }
  return [...new Set(hits)];
}

const ARABIC_RE = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
export const hasArabic = (text) => ARABIC_RE.test(text);

// Known faces with real Arabic glyphs and a designed Arabic voice.
export const ARABIC_FACES = [
  'cairo', 'tajawal', 'almarai', 'ibm plex sans arabic', 'ibm plex arabic',
  'noto sans arabic', 'noto kufi arabic', 'noto naskh arabic', 'amiri',
  'readex pro', 'changa', 'el messiri', 'harmattan', 'lateef', 'lemonada',
  'mada', 'markazi text', 'rakkas', 'reem kufi', 'scheherazade',
  'vazirmatn', 'baloo bhaijaan', 'alexandria', 'rubik', 'dubai',
  'sf arabic', 'frutiger arabic', 'din next arabic', 'kufam',
  'tharwat', 'bahij', 'jf flat', 'droid arabic', 'noto sans arabic ui',
  'zain', 'blaka', 'lalezar', 'aref ruqaa', 'katibeh', 'mirza', 'jomhuria',
];

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const FACES = ARABIC_FACES.map(squash);

export function isArabicFace(name) {
  const n = squash(String(name));
  return n.length > 0 && FACES.some((f) => n.includes(f));
}

// A CSS font-family stack, split into bare names.
export function familyList(stack) {
  return String(stack).split(',')
    .map((f) => f.trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean);
}

export function stackHasArabicFace(stack) {
  return familyList(stack).some(isArabicFace);
}

// Latin runs, source shared with the in-page scan.
export const LATIN_RUN_SRC = "[A-Za-z]+(?:[ '.&+/\\-][A-Za-z0-9]+)*";

export function findLatinRuns(text) {
  const re = new RegExp(LATIN_RUN_SRC, 'g');
  return [...text.matchAll(re)].map((m) => ({
    text: m[0], start: m.index, end: m.index + m[0].length,
  }));
}

// In a right-to-left line the previous logical character must sit to
// the right of the run, and the next one to its left. Anything else
// is a visual reorder. Boxes are {left, right, top, bottom}.
export function isReordered(prev, run, next) {
  const same = (b) => Math.abs(b.top - run.top) < (run.bottom - run.top) / 2;
  if (prev && same(prev) && prev.left < run.right - 1) return true;
  if (next && same(next) && next.right > run.left + 1) return true;
  return false;
}

const WATCHED = [
  'color', 'backgroundColor', 'outline', 'boxShadow', 'transform',
  'borderColor', 'textDecorationLine', 'opacity', 'filter',
];
export const WATCHED_PROPS = WATCHED;

// Two style snapshots (arrays of objects): did anything watched change?
export function stylesChanged(before, after) {
  return JSON.stringify(before) !== JSON.stringify(after);
}

// "Name (x y)" label for a failing control or covering element.
export function shortLabel(text, max = 40) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 3)}...` : t;
}
