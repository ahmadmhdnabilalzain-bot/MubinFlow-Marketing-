// The workflow gap list (LEDGER 4sy): one row per step per journey,
// each naming its code, its test, its live run, its owner unit and its
// gaps. This file checks the rows against the repository, counts them
// and draws the index. Nothing here runs a journey.
import fs from 'node:fs';
import path from 'node:path';

export const DATA = 'org/workflow-gaps.json';
export const INDEX = 'docs/plan/workflow-gaps.md';
const STATUS = ['open', 'proven'];

const lines = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const read = (root, rel) => {
  const f = path.join(root, rel);
  return fs.existsSync(f) && fs.statSync(f).isFile()
    ? fs.readFileSync(f, 'utf8') : null;
};
/** Source text with string joins and line breaks folded, so a name that
 * a test writes over two lines still matches. */
const folded = (s) => s.replace(/["'`]\s*\+\s*["'`]/g, '')
  .replace(/\s+/g, ' ');

/** A reference as text: a string, or a list of pieces joined with
 * nothing (a long reference is cut to keep the lines short). */
export const refText = (v) => (Array.isArray(v) ? v.join('')
  : v ?? null);

/** `path:name` into its two parts; the name may be empty. */
export function splitRef(ref) {
  const at = ref.indexOf(':');
  return at < 0 ? { file: ref, name: '' }
    : { file: ref.slice(0, at), name: ref.slice(at + 1) };
}

/** Why a code or test reference does not hold; null when it does. */
export function refProblem(root, value, what) {
  const ref = refText(value);
  if (ref === null) return null;
  if (typeof ref !== 'string') return `${what} is not text or null`;
  const { file, name } = splitRef(ref);
  const text = read(root, file);
  if (text === null) return `${what} file is not there: ${file}`;
  if (name !== '' && !text.includes(name)
    && !folded(text).includes(folded(name))) {
    return `${what} name is not in ${file}: ${name}`;
  }
  return null;
}

function rowProblems(root, row, journeys) {
  const at = row.id;
  const out = [];
  for (const k of ['id', 'journey', 'step', 'unit', 'status']) {
    if (typeof row[k] !== 'string' || row[k] === '') {
      out.push(`${at}: ${k} is missing`);
    }
  }
  if (!journeys.has(row.journey)) out.push(`${at}: unknown journey`);
  if (!STATUS.includes(row.status)) out.push(`${at}: bad status`);
  for (const [k, what] of [['code', 'code'], ['test', 'test']]) {
    const p = refProblem(root, row[k] ?? null, what);
    if (p) out.push(`${at}: ${p}`);
  }
  out.push(...statusProblems(root, row));
  return out;
}

function statusProblems(root, row) {
  const at = row.id;
  const gap = lines(row.gap);
  if (row.status === 'open' && gap.length === 0) {
    return [`${at}: an open row says what is missing`];
  }
  if (row.status !== 'proven') return [];
  const out = [];
  if (!refText(row.code ?? null)) out.push(`${at}: proven needs code`);
  if (!refText(row.test ?? null)) {
    out.push(`${at}: proven needs a test`);
  }
  if (!row.live) out.push(`${at}: proven needs a live run path`);
  else if (read(root, row.live) === null) {
    out.push(`${at}: the live run is not filed: ${row.live}`);
  }
  if (gap.length > 0) out.push(`${at}: a proven row has no gap`);
  return out;
}

/** Every problem of the data; [] when the list is sound. */
export function problems(root, data) {
  const out = [];
  const journeys = new Set((data.journeys ?? []).map((j) => j.id));
  const seen = new Set();
  for (const row of data.rows ?? []) {
    if (seen.has(row.id)) out.push(`${row.id}: the id is used twice`);
    seen.add(row.id);
    out.push(...rowProblems(root, row, journeys));
  }
  for (const j of journeys) {
    if (!data.rows.some((r) => r.journey === j)) {
      out.push(`journey ${j} has no row`);
    }
  }
  return out;
}

/** Counts of open and proven rows, per journey and in all. */
export function counts(data) {
  const per = new Map(data.journeys.map((j) => [j.id,
    { open: 0, proven: 0 }]));
  for (const r of data.rows) {
    const c = per.get(r.journey);
    if (c && STATUS.includes(r.status)) c[r.status] += 1;
  }
  const all = { open: 0, proven: 0 };
  for (const c of per.values()) { all.open += c.open; all.proven += c.proven; }
  return { per, all };
}

/** Text broken at spaces (else at the width) into lines of at most n. */
export function wrapText(text, n, indent = '') {
  const out = [];
  let cur = '';
  for (const w of text.split(' ')) {
    const next = cur === '' ? w : `${cur} ${w}`;
    if (next.length <= n) { cur = next; continue; }
    if (cur !== '') out.push(cur);
    cur = w;
    while (cur.length > n) { out.push(cur.slice(0, n)); cur = cur.slice(n); }
  }
  if (cur !== '') out.push(cur);
  return out.map((l, i) => (i === 0 ? l : indent + l));
}

const field = (label, text) => wrapText(`- ${label}: ${text}`, 74, '  ')
  .map((l) => `  ${l}`);

function rowLines(r) {
  const out = [`- **${r.id}** ${r.step}: ${r.status}, unit ${r.unit}`];
  out.push(...field('code', refText(r.code) ?? 'none found'));
  out.push(...field('test', refText(r.test) ?? 'none found'));
  if (r.live) out.push(...field('live', r.live));
  if (r.status === 'open') out.push(...field('gap', lines(r.gap).join(' ')));
  return out.flatMap((l) => (l.length > 80 ? wrapText(l, 78, '    ') : [l]));
}

/** The index file, drawn from the data alone. */
export function render(data) {
  const { per, all } = counts(data);
  const out = ['# Workflow gap list', '',
    'Drawn from org/workflow-gaps.json by tools/workflow-gaps.mjs; do not',
    'edit by hand. LEDGER 4sy: no gaps means no open row.', '',
    `All journeys: ${all.open} open, ${all.proven} proven.`, ''];
  for (const j of data.journeys) {
    const c = per.get(j.id);
    out.push(`## ${j.name} (${j.id}): ${c.open} open, ${c.proven} proven`, '');
    for (const r of data.rows.filter((x) => x.journey === j.id)) {
      out.push(...rowLines(r));
    }
    out.push('');
  }
  const units = new Map();
  for (const r of data.rows.filter((x) => x.status === 'open')) {
    units.set(r.unit, (units.get(r.unit) ?? 0) + 1);
  }
  out.push('## Open rows by owning unit', '');
  for (const [u, n] of [...units].sort((a, b) => b[1] - a[1])) {
    out.push(`- ${u}: ${n}`);
  }
  return `${out.join('\n')}\n`;
}
