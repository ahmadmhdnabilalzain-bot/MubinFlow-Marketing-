// LEDGER 4st: nothing is called done unless a filed record proves it.
// A record lives in org/acceptance/<unit>.json; every file it names must
// exist, and a "done" record must be free of gaps and failing counts.
import nodeFs from 'node:fs';
import path from 'node:path';

const FIELDS = ['unit', 'branch', 'sha', 'date', 'ledger', 'checks',
  'live', 'review', 'gaps', 'status'];
const FAILING = [/^#\s*fail\s+([1-9][0-9]*)/m, /\bfailed\b/i,
  /error TS\d*/];
// "reopened": the evidence of an earlier "done" cannot be found or was
// never filed; the record says why and the unit is not counted done.
const STATUSES = ['done', 'not done', 'reopened'];
export const UI_BANS_TOOL = 'tools/check-ui-bans.mjs';

const has = (v) => v !== undefined && v !== null && v !== '';

function missingFields(rec) {
  const out = [];
  for (const f of FIELDS) {
    if (!has(rec[f])) out.push(`missing field: ${f}`);
  }
  if (has(rec.date) && !/^\d{4}-\d{2}-\d{2}$/.test(rec.date)) {
    out.push('date is not an ISO day (YYYY-MM-DD)');
  }
  if (has(rec.status) && !STATUSES.includes(rec.status)) {
    out.push('status must be "done", "not done" or "reopened"');
  }
  if (has(rec.checks) && !Array.isArray(rec.checks)) {
    out.push('checks must be a list');
  }
  if (has(rec.gaps) && !Array.isArray(rec.gaps)) {
    out.push('gaps must be a list');
  }
  return out;
}

function fileProblems(rel, fs, label) {
  if (!has(rel)) return [`${label} has no file path`];
  return fs.existsSync(rel) ? [] : [`${label} file missing: ${rel}`];
}

function checkProblems(rec, fs) {
  const out = [];
  for (const [i, c] of (rec.checks || []).entries()) {
    const tag = `check ${i + 1}`;
    if (!c || !has(c.cmd)) out.push(`${tag} has no cmd`);
    const miss = fileProblems(c && c.output, fs, `${tag} output`);
    out.push(...miss);
    if (miss.length || !c.output) continue;
    const day = filedDay(fs.readFileSync(c.output));
    if (!day) out.push(`${tag} output has no "filed: <date>" line`);
    else if (day !== rec.date) {
      out.push(`${tag} output is from ${day}, not ${rec.date}`);
    }
    if (rec.status === 'done') out.push(...failing(fs, c.output, tag));
  }
  return out;
}

// A filed output opens with a line "filed: YYYY-MM-DD" (a file's own
// time stamp says nothing after a clone).
export function filedDay(text) {
  const m = /^filed:\s*(\d{4}-\d{2}-\d{2})/m.exec(text);
  return m ? m[1] : null;
}

function failing(fs, file, tag) {
  const text = fs.readFileSync(file);
  const hits = FAILING.filter((re) => re.test(text));
  return hits.length ? [`${tag} output shows a failure (${file})`] : [];
}

function visualProblems(rec, fs) {
  // A "not done" record may lack the evidence: that is why it is not done.
  if (rec.visual !== true || rec.status !== 'done') return [];
  const out = [];
  if (!has(rec.uiBans)) out.push('visual record has no uiBans');
  else out.push(...fileProblems(rec.uiBans, fs, 'uiBans'));
  if (!has(rec.doorTrace)) out.push('visual record has no doorTrace');
  else out.push(...doorProblems(rec.doorTrace, fs));
  if (!fs.existsSync(UI_BANS_TOOL)) {
    out.push(`${UI_BANS_TOOL} is not on this branch: a visual record `
      + 'cannot be done');
  }
  return out;
}

function doorProblems(file, fs) {
  const miss = fileProblems(file, fs, 'doorTrace');
  if (miss.length) return miss;
  const text = fs.readFileSync(file);
  const bound = /rules[ _-]?version\s*[:=]?\s*\S+/i.test(text)
    || /"rules"\s*:\s*\{\s*"version"\s*:\s*"[^"]+"/.test(text);
  return bound ? []
    : [`doorTrace carries no bound rules version (${file})`];
}

export function recordProblems(rec, fs = realFs()) {
  if (!rec || typeof rec !== 'object') return ['record is not an object'];
  const out = missingFields(rec);
  if (rec.status === 'reopened') {
    if (!has(rec.reason)) out.push('reopened record has no reason');
    return out;
  }
  out.push(...checkProblems(rec, fs));
  if (has(rec.live)) out.push(...fileProblems(rec.live, fs, 'live'));
  out.push(...visualProblems(rec, fs));
  if (rec.status === 'done' && Array.isArray(rec.gaps)
    && rec.gaps.length) {
    out.push(`status is done but ${rec.gaps.length} gap(s) are open`);
  }
  return out;
}

export function realFs(root = process.cwd()) {
  const abs = (p) => path.resolve(root, p);
  return {
    existsSync: (p) => nodeFs.existsSync(abs(p)),
    readFileSync: (p) => nodeFs.readFileSync(abs(p), 'utf8'),
  };
}

export function loadRecords(dir) {
  return nodeFs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    .sort().map((f) => ({ file: f,
      rec: JSON.parse(nodeFs.readFileSync(path.join(dir, f), 'utf8')) }));
}

export function gateProblems(dir, fs = realFs()) {
  const out = [];
  for (const { file, rec } of loadRecords(dir)) {
    for (const p of recordProblems(rec, fs)) out.push(`${file}: ${p}`);
  }
  return out;
}

const UNIT = /\bW-[A-Z][0-9a-z-]*\b/gi;
const CLAIM = /\b(done|accepted|merged)\b/i;

export function handoverProblems(text, dir) {
  const done = new Set(loadRecords(dir)
    .filter(({ rec }) => rec.status === 'done')
    .map(({ rec }) => String(rec.unit).toLowerCase()));
  const out = [];
  text.split('\n').forEach((line, i) => {
    if (line.startsWith('- not done:') || !CLAIM.test(line)) return;
    for (const id of line.match(UNIT) || []) {
      if (!done.has(id.toLowerCase())) {
        out.push(`line ${i + 1}: ${id} has no done record: ${line.trim()}`);
      }
    }
  });
  return out;
}
