#!/usr/bin/env node
// The Arabic check (LEDGER 4vi): every Arabic line a client sees is
// checked by a tool, never by a person. Two layers, both on this
// machine (no text leaves it):
//   1. Hunspell with the Ayaspell Arabic dictionary, vendored in
//      tools/dict/ (GPL/LGPL/MPL tri-licence, run as a program; the
//      hunspell program itself: apt-get install hunspell)
//   2. our own rules (tools/arabic-check-rules.mjs)
// Library:  checkLines([{ id, ar }], opts) -> { findings, spell }
//           checkText(text, opts)
// Command:  node tools/arabic-check.mjs [--json] [--no-spell] [file...]
//           node tools/arabic-check.mjs --text "جملة"
// No file: every client string in the repo. Exit 1 on any finding, or
// when the spelling layer cannot run (a check that skips is no check).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasArabic, mask, bare, rulesFor, AR } from './arabic-check-rules.mjs';
import { clientLines, walk } from './arabic-check-strings.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ALLOW_FILE = path.join(HERE, 'arabic-check-allow.json');
const WORD = new RegExp(`[${AR}\\u064B-\\u0652\\u0670\\u0640]+`, 'gu');

/** The words the dictionary does not know and we have cleared (true
 * words it lacks), as bare spellings, with the reason in the file. */
export function allowed(file = ALLOW_FILE) {
  if (!fs.existsSync(file)) return new Set();
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  return new Set(Object.keys(j.words ?? {}).map(bare));
}

/** Is a word cleared: itself, or without a leading و ف and ال. */
export function isCleared(allow, word) {
  const k = bare(word);
  const forms = [k, k.replace(/^[وف]/u, ''), k.replace(/^[وف]?(?:ال|لل)/u, '')];
  return forms.some((f) => allow.has(f));
}

/** The words of a line the dictionary should judge: Arabic words that
 * stand alone (not glued to Latin letters or digits). */
export function spellWords(text) {
  const m = mask(text);
  return (m.match(new RegExp(`[^\\s]+`, 'gu')) ?? []).flatMap((tok) => {
    if (/[A-Za-z0-9_@/\\]/u.test(tok)) return [];
    return (tok.match(WORD) ?? []).map(bare).filter((w) => w.length > 1);
  });
}

/** The misses of one Hunspell reply block: `& word n o: fixes`, `# word o`. */
export function hunspellMisses(block) {
  const out = [];
  for (const l of block.split('\n')) {
    const m = /^(?:&\s+(\S+)\s+\d+\s+\d+:\s*(.*)|#\s+(\S+)\s+\d+)$/u.exec(l);
    if (!m) continue;
    const fix = m[2]?.split(',')[0]?.trim();
    out.push({ word: m[1] ?? m[3], ...(fix ? { fix } : {}) });
  }
  return out;
}

/** One block of the reply for each input line. A line with words ends
 * its block with a blank line; a line with none is a blank line alone, so
 * the reply is read line by line, not split on double newlines. */
export function hunspellBlocks(reply) {
  const blocks = [];
  let block = [];
  for (const l of reply.split('\n').slice(1)) {
    if (l !== '') block.push(l);
    else { blocks.push(block.join('\n')); block = []; }
  }
  return blocks;
}

/** The vendored dictionary (tools/dict/), so local runs and CI judge
 * with the same words whatever version of hunspell-ar is installed. */
export const DICT_PATH = path.join(HERE, 'dict', 'ar_AE');
const dictionary = () => ['.aff', '.dic'].every((e) =>
  fs.existsSync(`${DICT_PATH}${e}`)) ? DICT_PATH : null;

/** Hunspell on each line's words: { ran, why?, misses: [[{word,fix}]] }. */
export function spell(lines) {
  const d = dictionary();
  if (!d) return { ran: false, why: 'the vendored dictionary is missing: '
    + 'tools/dict/ar_AE.aff and .dic', misses: [] };
  const input = lines.map((l) => spellWords(l.ar).join(' ')).join('\n')
    + '\n';
  const r = spawnSync('hunspell', ['-d', d, '-i', 'UTF-8', '-a'],
    { input, encoding: 'utf8', timeout: 120_000, maxBuffer: 50_000_000 });
  if (r.error || r.status !== 0) return { ran: false, misses: [],
    why: r.error?.message ?? `hunspell exit ${r.status}` };
  const blocks = hunspellBlocks(r.stdout);
  return { ran: true, dictionary: d,
    misses: lines.map((_, i) => hunspellMisses(blocks[i] ?? '')) };
}

/** Check lines of { id, ar }. `opts.spell` false leaves the dictionary
 * layer out; `opts.allow` is a Set of cleared words. */
export function checkLines(lines, opts = {}) {
  const allow = opts.allow ?? allowed();
  const s = opts.spell === false ? { ran: false, why: 'off', misses: [] }
    : spell(lines);
  const findings = [];
  lines.forEach((l, i) => {
    for (const f of rulesFor(l.ar)) {
      findings.push({ source: 'rules', line: l.id, ...f });
    }
    for (const m of s.misses[i] ?? []) {
      if (isCleared(allow, m.word)) continue;
      findings.push({ source: 'hunspell', line: l.id, rule: 'spelling',
        excerpt: m.word, message: 'not in the Arabic spelling dictionary',
        ...(m.fix ? { fix: m.fix } : {}) });
    }
  });
  return { findings, spell: { ran: s.ran, ...(s.why ? { why: s.why } : {}) },
    lines: lines.length };
}

/** Check one text (a client line, a mail, a caption). */
export const checkText = (text, opts = {}) =>
  checkLines([{ id: 'text', ar: text }], opts);

function fileLines(f) {
  const text = fs.readFileSync(f, 'utf8');
  if (!f.endsWith('.json')) {
    return text.split('\n').flatMap((ar, i) => (hasArabic(ar)
      ? [{ id: `${f}#${i + 1}`, ar }] : []));
  }
  return walk(JSON.parse(text), '', f).map((l) => ({
    ...l, id: `${f}#${l.id}` }));
}

const show = (f) => `${f.line}  [${f.source}/${f.rule}] ${f.excerpt}: `
  + `${f.message}${f.fix ? ` (try: ${f.fix})` : ''}`;

export function main(argv) {
  const flags = new Set(argv.filter((a) => a.startsWith('--')
    && a !== '--text'));
  const t = argv.indexOf('--text');
  const files = argv.filter((a, i) => !a.startsWith('--')
    && !(t >= 0 && i === t + 1));
  const lines = t >= 0 ? [{ id: 'text', ar: argv[t + 1] ?? '' }]
    : files.length ? files.flatMap(fileLines)
      : clientLines(path.join(HERE, '..'));
  const r = checkLines(lines, { spell: !flags.has('--no-spell') });
  if (flags.has('--json')) console.log(JSON.stringify(r, null, 1));
  else {
    for (const f of r.findings) console.log(show(f));
    const sp = r.spell.ran ? 'ran' : `did not run (${r.spell.why})`;
    console.log(`${r.lines} Arabic lines, ${r.findings.length} findings; `
      + `spelling layer ${sp}`);
  }
  const blind = !r.spell.ran && !flags.has('--no-spell');
  return r.findings.length || blind ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1])
  === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv.slice(2));
}
