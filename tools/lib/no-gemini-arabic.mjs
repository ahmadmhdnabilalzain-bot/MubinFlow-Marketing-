// LEDGER 4mn: Gemini never touches Arabic. Three scans, used by
// tools/no-gemini-arabic.test.mjs: the seats in org/runtime.json, the
// source files, and the pack and agent text.
import fs from 'node:fs';
import path from 'node:path';

const SKIP = new Set(['node_modules', '.cache', 'dist', '.git']);
export const SECOND_SEAT = 'arabic-second';
export const SECOND_MODEL = 'claude-opus-5-5';
/** The only source files that may name Gemini and handle Arabic: the
 * ones that refuse Arabic (each is tested in packages/media-gen/
 * tests/no-arabic-gemini.test.ts and tests/stt.test.ts) and the
 * visibility study, which measures how answer engines reply. */
export const SOURCE_ALLOWED = [
  'packages/media-gen/src/gemini-review.ts',
  'packages/media-gen/src/google-image.ts',
  'packages/media-gen/src/google-current-image.ts',
  'packages/media-gen/src/google-film.ts',
  'packages/media-gen/src/stt-gemini.ts',
  'packages/media-gen/src/stt-run.ts',
];
export const SOURCE_ALLOWED_DIRS = ['packages/ai-visibility/'];

const GEMINI_SRC = new RegExp([
  'gemini-[a-z0-9]', 'mf-gemini-relay', 'mf-google-relay', 'geminiRelay',
  'generativelanguage'].join('|'), 'i');
const ARABIC_SRC = new RegExp([
  '[\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF\\uFE70-\\uFEFF]',
  '["\']ar["\']', '\\bar-[A-Z]{2}\\b', 'arabic'].join('|'), 'i');

/** A seat of the Arabic work: named for Arabic, or for the readers. */
const ARABIC_SEAT = /arabic|gulf-reader/i;
const SECOND = /^arabic-second/;

/** The problems with the model seats of org/runtime.json: its
 * `models` (one a role) and its `seats` (the Arabic gate's second
 * check, once packages/arabic-gate is merged). Absent is allowed
 * until the gate exists; present, it must be Opus. */
export function seatProblems(runtime, gateExists = false) {
  const out = [];
  const all = { ...(runtime?.models ?? {}), ...(runtime?.seats ?? {}) };
  for (const [seat, model] of Object.entries(all)) {
    if (ARABIC_SEAT.test(seat) && !/^claude-/.test(model)) {
      out.push(`${seat} is ${model}: an Arabic seat must be Claude`);
    }
    if (SECOND.test(seat) && model !== SECOND_MODEL) {
      out.push(`${seat} is ${model}, not ${SECOND_MODEL}`);
    }
  }
  if (gateExists && !Object.keys(all).some((k) => SECOND.test(k))) {
    out.push('the Arabic gate has no arabic-second seat');
  }
  return out;
}

/** True when a source text names Gemini and handles Arabic. */
export function sourceBreaks(text) {
  return GEMINI_SRC.test(text) && ARABIC_SRC.test(text);
}

export function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

/** Source files that break the rule and are not on the list. */
export function sourceProblems(root = '.', allowed = SOURCE_ALLOWED) {
  const dirs = ['tools', 'apps/web/src'];
  for (const p of fs.readdirSync(path.join(root, 'packages'))) {
    dirs.push(path.join('packages', p, 'src'));
  }
  return dirs.flatMap((d) => walk(path.join(root, d)))
    .map((f) => path.relative(root, f))
    .filter((f) => /\.(ts|tsx|mjs)$/.test(f))
    .filter((f) => !/\.test\.(mjs|ts)$/.test(f))
    .filter((f) => !/^tools\/(lib\/)?no-gemini-arabic/.test(f))
    .filter((f) => !allowed.includes(f)
      && !SOURCE_ALLOWED_DIRS.some((d) => f.startsWith(d)))
    .filter((f) => sourceBreaks(fs.readFileSync(path.join(root, f),
      'utf8')));
}

/** The allowed files must still refuse: each one names the guard. */
export function allowedProblems(root = '.', allowed = SOURCE_ALLOWED) {
  return allowed.filter((f) => !/refuseArabic|isArabicCode/.test(
    fs.readFileSync(path.join(root, f), 'utf8')));
}

const ARABIC_PACK = new RegExp([
  'arabic', 'gulf', 'emirati', 'khaleeji', 'attested-usage', 'ar-EG',
  '[\\u0600-\\u06FF]'].join('|'), 'i');
const ACT_PACK = new RegExp([
  '\\b(read-back|checks?|checked|rates?|rated|rating|transcri\\w+',
  'judge[sd]?|listens?|review\\w*|scor\\w+|verif\\w+|proofread\\w*',
  'second[- ]family)\\b',
  'gemini[^.\\n]{0,40}\\breads?\\b'].join('|'), 'i');
/** Words that say outright that Gemini is kept away from Arabic. */
const KEPT_AWAY = new RegExp([
  'gemini\\s+(never|does\\s+not|is\\s+not|cannot|has\\s+not)',
  'never\\s+(to|by|with|through|go\\s+to|given|(the\\s+)?arabic)',
  'not\\s+(to|by|with|for)\\s+(gemini|arabic)', 'no\\s+gemini',
  'not\\s+evaluated'].join('|'), 'i');
const SPAN = 150;

/** The places in a text where Gemini sits within a short span of an
 * Arabic word and a word of reading, checking, rating or transcribing,
 * with nothing in the span that keeps Gemini away. Short quotes. */
export function packProblems(text) {
  const out = [];
  for (const m of text.matchAll(/gemini/gi)) {
    const span = text.slice(Math.max(0, m.index - SPAN),
      m.index + SPAN);
    if (ARABIC_PACK.test(span) && ACT_PACK.test(span)
      && !KEPT_AWAY.test(span)) {
      out.push(span.replace(/\s+/g, ' ').trim().slice(100, 190));
      break;
    }
  }
  return out;
}

/** Pack and agent files with a place that breaks the rule. */
export function packFileProblems(root = '.') {
  const out = [];
  for (const d of ['skills', 'agents', 'org']) {
    for (const f of walk(path.join(root, d))) {
      if (!/\.(md|json)$/.test(f)) continue;
      const hit = packProblems(fs.readFileSync(f, 'utf8'));
      for (const h of hit) out.push(`${path.relative(root, f)}: ${h}`);
    }
  }
  return out;
}
