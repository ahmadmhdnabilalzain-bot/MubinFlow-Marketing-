// LEDGER 4mn: Gemini never touches Arabic. Three scans, used by
// tools/no-gemini-arabic.test.mjs: the seats in org/runtime.json, the
// source files (every one that reaches a Gemini address goes through
// the door, tools/lib/gemini-door.mjs, which refuses Arabic when the
// call is made), and the pack and agent text.
import fs from 'node:fs';
import path from 'node:path';
import { OPUS }
  from './claude-pair.mjs';

const SKIP = new Set(['node_modules', '.cache', 'dist', '.git']);
export const SECOND_SEAT = 'arabic-second';
export const SECOND_MODEL = OPUS;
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
    if (!/^claude-/.test(model)) {
      out.push(`${seat} is ${model}: every seat is Claude (4na, 4nb)`);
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

/** What reaches a Gemini or Google relay address: a host, or the base
 * address or address helper. Model names do not. */
const ENDPOINT = new RegExp(['generativelanguage', 'mf-gemini-relay',
  'mf-google-relay', '\\bGEMINI_V1BETA\\b', '\\bGOOGLE_BASE\\b',
  '\\bgoogleUrl\\('].join('|'));
/** A request sent without the door: a bare fetch, or the HTTP seam. */
const BARE = new RegExp('(^|[^\\w.])fetch\\(|\\bglobalThis\\.fetch\\('
  + '|\\bgatedFetch\\(|\\.http\\(|\\bgatedHttp\\(');
const DOOR_IMPORT = /from\s+['"][^'"]*gemini-door(\.m?js)?['"]/;
const DOOR_FILE = /(^|\/)gemini-door\.(mjs|ts)$|^tools\/lib\/no-gemini/;

// a comment opens after a space or punctuation, never inside a word of
// a string such as 'image/*', '*/*' or 'skills/*.md'
const opensComment = (before) => before === '' || /[\s({\[,;=]$/.test(before);

/** The code of a source text with its comments blanked, line by line
 * (the line numbers stay). Comments and docs never count. */
export function codeLines(text) {
  const out = [];
  let inBlock = false;
  for (const raw of text.split('\n')) {
    let line = '';
    for (let i = 0; i < raw.length; i++) {
      if (inBlock) {
        if (raw.startsWith('*/', i)) { inBlock = false; i++; }
      } else if (raw.startsWith('/*', i) && opensComment(line)) {
        inBlock = true; i++;
      }
      else if (raw.startsWith('//', i) && !/:$/.test(line)) break;
      else line += raw[i];
    }
    out.push(line);
  }
  return out;
}

/** The lines of one source text that break the door rule: a file
 * that reaches a Gemini address (LEDGER 4mn) must import the door and
 * send nothing but through it. `where` names the file. */
export function doorProblemsOf(text, where) {
  if (DOOR_FILE.test(where)) return [];
  const lines = codeLines(text);
  if (!lines.some((l) => ENDPOINT.test(l))) return [];
  const out = [];
  if (!DOOR_IMPORT.test(lines.join('\n'))) {
    const at = lines.findIndex((l) => ENDPOINT.test(l));
    out.push(`${where}:${at + 1}: reaches a Gemini address without `
      + 'the door (gemini-door)');
  }
  lines.forEach((l, i) => {
    if (BARE.test(l)) out.push(`${where}:${i + 1}: sends a request in a `
      + `file that reaches a Gemini address: use the door: ${l.trim()}`);
  });
  return out;
}

/** Source files that reach a Gemini address and do not go through
 * the door, named by file and line. No list: a moved file is the same
 * file. */
export function doorProblems(root = '.') {
  const dirs = ['tools', 'apps/web/src'];
  for (const p of fs.readdirSync(path.join(root, 'packages'))) {
    dirs.push(path.join('packages', p, 'src'));
  }
  return dirs.flatMap((d) => walk(path.join(root, d)))
    .map((f) => path.relative(root, f))
    .filter((f) => /\.(ts|tsx|mjs)$/.test(f))
    .filter((f) => !/\.test\.(mjs|ts)$/.test(f))
    .flatMap((f) => doorProblemsOf(
      fs.readFileSync(path.join(root, f), 'utf8'), f));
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
  'not\\s+evaluated', '(not|never)\\s+calls?\\s+gemini',
  'only\\s+the\\s+creative'].join('|'), 'i');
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
      // the register of owner rules lists test names and ledger quotes
      if (/org\/rules-register\.json$/.test(f)) continue;
      // the ledger map names the tests that enforce each rule, and a
      // test is called after what it checks (no-gemini-arabic)
      if (/org\/ledger-map\//.test(f)) continue;
      const hit = packProblems(fs.readFileSync(f, 'utf8'));
      for (const h of hit) out.push(`${path.relative(root, f)}: ${h}`);
    }
  }
  return out;
}

/** LEDGER 4na, 4nb: no source file calls a Gemini text route. The files
 * that may name the relay or a Google endpoint: the picture, film and
 * speech-to-text routes and the plumbing they share, and the usage
 * gateway that meters and refuses. A new site is a decision, not an
 * accident: the usage gateway (tools/lib/gemini-role.mjs) refuses a
 * Google text call at run time, and this list holds the source. */
export const GOOGLE_ROUTES = [
  'packages/media-gen/src/google-common.ts',
  'packages/media-gen/src/index.ts', 'packages/media-gen/src/types.ts',
  'packages/media-gen/src/relay.ts', 'packages/media-gen/src/stt-run.ts',
  'packages/media-gen/src/stt-gemini.ts',
  'tools/lib/usage-meter.mjs', 'tools/lib/gemini-role.mjs',
  'tools/lib/motion-gemini.mjs',
  'tools/lib/no-gemini-arabic.mjs',
  // the card pictures of the demo atlas: Nano Banana 3, a picture route
  'tools/card-art.mjs',
  // the curated picture sets and studio light of the lost effects pairs
  'tools/effects-imagery.mjs',
  // the sample pictures of the client app screens: also Nano Banana 3
  'tools/app-art.mjs',
  // the page-template pictures: also Nano Banana 3, a picture route
  'tools/template-art.mjs',
];
const CALL = new RegExp([
  'geminiReview\\(', 'geminiTranscribe\\(', 'marketingGeminiCouncilMember\\(',
  'createAvViewer\\(', 'speechToTextChecked\\(', 'geminiRelay\\(',
  'GEMINI_RELAY', 'mf-gemini-relay', 'mf-google-relay', 'generativelanguage',
  'gemini-session', 'GeminiSession', 'createGemini',
  'GEMINI_REVIEW'].join('|'));

/** Source files that hold a Gemini call and are on neither list. */
export function callSiteProblems(root = '.',
  allowed = GOOGLE_ROUTES) {
  const dirs = ['tools', 'apps/web/src'];
  for (const p of fs.readdirSync(path.join(root, 'packages'))) {
    dirs.push(path.join('packages', p, 'src'));
  }
  return dirs.flatMap((d) => walk(path.join(root, d)))
    .map((f) => path.relative(root, f))
    .filter((f) => /\.(ts|tsx|mjs)$/.test(f))
    .filter((f) => !/\.test\.(mjs|ts)$/.test(f) && !allowed.includes(f)
      && !DOOR_FILE.test(f))
    .filter((f) => CALL.test(fs.readFileSync(path.join(root, f), 'utf8')));
}

/** Packs whose roles may speak of Gemini's calls: the Gemini pack (its
 * picture and film routes) and the costing pack's prices. */
export const GEMINI_PACKS = ['gemini', 'costing'];
const CALLS_GEMINI = new RegExp([
  'gemini[^.\\n]{0,30}(through|via) the relay',
  '(ask|asks|asked|send|sends|call|calls|use|uses|run|runs)\\s+'
    + '(it\\s+)?(with\\s+|to\\s+)?gemini',
  'gemini\\s+(watches|listens|judges|views|reads)',
  'gemini viewer', 'viewer \\(gemini\\)', 'gemini read-back',
  'gemini (transcript|rating|review)'].join('|'), 'i');

/** Places in a pack text that tell a role to call Gemini (LEDGER 4na,
 * 4nb): no role does, for text. */
export function packCallProblems(text) {
  return text.split('\n').filter((l) => CALLS_GEMINI.test(l)
    && !KEPT_AWAY.test(l)).map((l) => l.trim().slice(0, 80));
}

/** Pack files of other roles that tell the role to call Gemini. */
export function packCallFileProblems(root = '.') {
  const out = [];
  for (const f of walk(path.join(root, 'skills'))) {
    const pack = path.relative(path.join(root, 'skills'), f).split(path.sep)[0];
    if (!/\.md$/.test(f) || /sources\.md$/.test(f)
      || GEMINI_PACKS.includes(pack)) continue;
    for (const h of packCallProblems(fs.readFileSync(f, 'utf8'))) {
      out.push(`${path.relative(root, f)}: ${h}`);
    }
  }
  return out;
}
