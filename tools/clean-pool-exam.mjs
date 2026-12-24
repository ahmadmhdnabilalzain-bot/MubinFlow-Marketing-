// The exam of the cheap-look block (LEDGER 5co). The right answers are in
// docs/verification/clean-pool/exam/, written before any run. This gives
// each piece to the block and marks: caught, missed, wrongly stopped.
// Only the code half is run here (free). An eye reviewer's answers are
// marked from a file: {"r01": ["C71"], ...}. No model is called.
// Run: node tools/clean-pool-exam.mjs [--block dir] [--cases dir]
//      [--named file.json] [--extra dir]  (extra: more answer files)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const EXAM = path.join(ROOT, 'docs/verification/clean-pool/exam');
// a sheet's own layout (floating phones, frames) and what a press or
// partner line on a master's page may be read as: never counted
export const SHEET_DOUBT = ['C54', 'C55', 'C56', 'C85', 'C87', 'C122', 'C127'];

const join = (v) => (Array.isArray(v) ? v.join('') : v);

/** Every piece of the answer files, long strings put back together. */
export function loadPieces(dir = EXAM) {
  const files = fs.readdirSync(dir).filter((f) => /^answers-.*\.json$/.test(f));
  return files.sort().flatMap((f) => {
    const { pieces } = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const group = f.slice('answers-'.length, -'.json'.length);
    return pieces.map((p) => ({ ...p, group, source: join(p.source) }));
  });
}

/** B number to the C lines tagged with it in the block's list. */
export function bToC(lines) {
  const map = {};
  for (const { id, text } of lines) {
    for (const [, b] of text.matchAll(/\((B\d+)\)/g)) (map[b] ??= []).push(id);
  }
  return map;
}

/** The B numbers a case page lists under what we would not copy. */
export function notOurs(text) {
  const part = /^Not ours:\s*$([\s\S]*?)(?=^#|^[A-Z][^\n]*:\s*$|(?![\s\S]))/m
    .exec(text)?.[1] ?? '';
  return [...new Set([...part.matchAll(/B\d+/g)].map((m) => m[0]))];
}

/** A master may be stopped only for what its own case page refuses. */
export function masterAllow(piece, casesDir, map) {
  const file = path.join(casesDir, `${piece.case}.md`);
  const bs = notOurs(fs.readFileSync(file, 'utf8'));
  return [...bs.flatMap((b) => map[b] ?? []), ...SHEET_DOUBT];
}

/** One piece against the lines named. `tags` set: the code half only, so
 * an [eye] line is not missed by it. */
export function mark(piece, named, { allow = [], tags = null } = {}) {
  const all = Object.keys(piece.expect);
  const want = tags ? all.filter((id) => tags[id] !== 'eye') : all;
  const ok = new Set([...all, ...(piece.doubt ?? []), ...allow]);
  const caught = want.filter((id) => named.includes(id));
  // anyOf: one kind under two names; either one catches it
  const missed = piece.anyOf && caught.length ? []
    : want.filter((id) => !named.includes(id));
  const wrong = [...new Set(named.filter((id) => !ok.has(id)))];
  let verdict = caught.length ? 'caught' : 'missed';
  // rejected work is caught when anything at all stops it
  if (piece.stop && !all.length) {
    return { id: piece.id, verdict: named.length ? 'caught' : 'missed',
      caught, missed, wrong };
  }
  if (!all.length) verdict = wrong.length ? 'wrongly stopped' : 'passed';
  else if (!want.length) verdict = 'eye only';
  return { id: piece.id, verdict, caught, missed, wrong };
}

export const namedIn = (faults) => [...new Set(faults.flatMap((f) =>
  [...f.matchAll(/cheap look (C\d+) /g)].map((m) => m[1])))];

/** Pages go to the code half; pictures and sheets are the eye's. */
export async function runCode(pieces, look, tags, dir = EXAM) {
  const out = [];
  for (const p of pieces.filter((x) => x.source.startsWith('page '))) {
    const faults = await look(path.join(dir, p.source.slice(5)));
    out.push(mark(p, namedIn(faults), { tags }));
  }
  return out;
}

export function totals(marks) {
  const t = { caught: 0, missed: 0, passed: 0, 'wrongly stopped': 0,
    'eye only': 0, linesCaught: 0, linesMissed: 0, wrongLines: 0 };
  for (const m of marks) {
    t[m.verdict] += 1;
    t.linesCaught += m.caught.length;
    t.linesMissed += m.missed.length;
    t.wrongLines += m.wrong.length;
  }
  return t;
}

async function main(argv) {
  const opt = (name, d) => {
    const i = argv.indexOf(`--${name}`);
    return i < 0 ? d : path.resolve(argv[i + 1]);
  };
  const block = opt('block', ROOT);
  const lib = (f) => pathToFileURL(path.join(block,
    'tools/lib/cheap-look', f)).href;
  const lines = (await import(lib('list.mjs'))).readList();
  const tags = Object.fromEntries(lines.map((l) => [l.id, l.tag]));
  const extra = opt('extra', null);
  const pieces = [...loadPieces(), ...(extra ? loadPieces(extra) : [])];
  const named = opt('named', null);
  let marks;
  if (named) {
    const got = JSON.parse(fs.readFileSync(named, 'utf8'));
    const cases = opt('cases', path.join(ROOT, 'clean-pool/websites/cases'));
    const map = bToC(lines);
    marks = pieces.filter((p) => got[p.id]).map((p) => mark(p, got[p.id], {
      allow: p.case ? masterAllow(p, cases, map) : [] }));
  } else {
    const { launchLook, lookFaults } = await import(lib('page.mjs'));
    const browser = await launchLook();
    try {
      marks = await runCode(pieces, (f) => lookFaults(f, { browser }), tags);
    } finally { await browser.close(); }
  }
  const list = (k, v) => (v.length ? ` ${k} ${v.join(',')}` : '');
  for (const m of marks) {
    console.log(`${m.id} ${m.verdict}${list('caught', m.caught)}`
      + `${list('missed', m.missed)}${list('wrong', m.wrong)}`);
  }
  console.log(JSON.stringify(totals(marks)));
  console.log(`${marks.length} of ${pieces.length} pieces marked`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2));
}
