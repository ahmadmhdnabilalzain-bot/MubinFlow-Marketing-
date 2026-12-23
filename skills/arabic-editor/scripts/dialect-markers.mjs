// Step 2 of the Arabic gate: dialect word-list check, deterministic.
// Usage: node dialect-markers.mjs <file> [--json]  (or text on stdin)
// Egyptian and Levantine markers must not appear in Gulf copy; Gulf
// markers are counted as support only. Every entry cites a source in
// sources.md. A word with no citable source is not in the table.
// No dialect-identification model is used (see sources.md, "considered,
// not used"). Exit 1 when an "error" entry is found.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// kind: avoid (must not appear) | support (Gulf, needs the sheet's leave)
export const TABLE = [
  { word: 'ده', variety: 'Egyptian', kind: 'avoid', sev: 'error',
    gloss: 'this (m.)', src: 'S39001' },
  { word: 'دي', variety: 'Egyptian', kind: 'avoid', sev: 'error',
    gloss: 'this (f.)', src: 'S39002' },
  { word: 'عايز', variety: 'Egyptian', kind: 'avoid', sev: 'error',
    gloss: 'wanting', src: 'S39003' },
  { word: 'بتاع', variety: 'Egyptian', kind: 'avoid', sev: 'error',
    gloss: 'of, belonging to', src: 'S39004' },
  { word: 'دلوقتي', variety: 'Egyptian', kind: 'avoid', sev: 'error',
    gloss: 'now', src: 'S39005' },
  { word: 'هلق', variety: 'Levantine', kind: 'avoid', sev: 'error',
    gloss: 'now', src: 'S39006' },
  { word: 'هيك', variety: 'Levantine', kind: 'avoid', sev: 'error',
    gloss: 'so, thus', src: 'S39007' },
  { word: 'كتير', variety: 'Egyptian and Levantine', kind: 'avoid',
    sev: 'warn', gloss: 'very (adverb); MSA كثير', src: 'S39008' },
  { word: 'وايد', variety: 'Gulf', kind: 'support', sev: 'info',
    gloss: 'very, many', src: 'S39009' },
  { word: 'الحين', variety: 'Gulf', kind: 'support', sev: 'info',
    gloss: 'now', src: 'S39010' },
  { word: 'مب', variety: 'Emirati', kind: 'support', sev: 'info',
    gloss: 'not', src: 'S15602' },
];

const MARKS = /[ً-ٰٟـ]/gu;
const PREFIX = /^[وفب]/u;

// "I'd like" and "he'd like" in Gulf Arabic, spelled like a conjunction
// plus an Egyptian demonstrative: a reader decides, so warn only.
const EITHER = new Set(['ودي', 'وده']);
export function scan(text) {
  const out = [];
  for (const m of text.matchAll(/[ؠ-ٟٮ-ۓ]+/gu)) {
    const raw = m[0].replace(MARKS, '');
    const forms = [raw, raw.replace(PREFIX, '')];
    const hit = TABLE.find((e) => forms.includes(e.word));
    if (!hit) continue;
    const before = text.slice(0, m.index).split('\n');
    out.push({
      word: m[0], index: m.index, line: before.length,
      col: before[before.length - 1].length + 1,
      variety: hit.variety, kind: hit.kind,
      severity: EITHER.has(raw) ? 'warn' : hit.sev,
      gloss: hit.gloss, source: hit.src,
    });
  }
  return out;
}

export function summary(found) {
  const avoid = found.filter((f) => f.kind === 'avoid');
  const support = found.filter((f) => f.kind === 'support');
  return {
    blocked: avoid.some((f) => f.severity === 'error'),
    avoid: avoid.length, gulfSupport: support.length,
    note: 'Gulf markers need the sheet\'s leave; none found is fine.',
  };
}

export function format(found) {
  const rows = found.map((f) => `${f.severity.toUpperCase()} `
    + `${f.kind} ${f.variety} ${f.line}:${f.col} @${f.index} `
    + `"${f.word}" (${f.gloss}) [${f.source}]`);
  const s = summary(found);
  rows.push(`avoid ${s.avoid}; gulf support ${s.gulfSupport}; `
    + (s.blocked ? 'BLOCKED' : 'no blocking marker'));
  return rows.join('\n');
}

const main = process.argv[1] && pathToFileURL(process.argv[1]).href;
if (import.meta.url === main) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const found = scan(readFileSync(file ?? 0, 'utf8'));
  console.log(args.includes('--json')
    ? JSON.stringify({ found, ...summary(found) }, null, 1)
    : format(found));
  process.exit(summary(found).blocked ? 1 : 0);
}
