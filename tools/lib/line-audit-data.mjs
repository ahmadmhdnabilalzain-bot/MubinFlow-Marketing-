// Reading for the line audit (LEDGER 5bg): unit files, rows, the pool.
// A line count is the number of newline characters, plus one when the
// last line has none; an empty file has 0 lines. A hash is the first 12
// hex digits of the sha256 of the file's bytes.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

export const UNITS = 'docs/briefs/attachments/line-audit';
export const ROWS = 'docs/verification/line-audit';
const POOL = 'org/knowledge-pool.json';

export function countLines(buf) {
  let n = 0;
  for (let i = buf.indexOf(10); i >= 0; i = buf.indexOf(10, i + 1)) n++;
  return buf.length && buf.at(-1) !== 10 ? n + 1 : n;
}

export const sha12 = (buf) =>
  createHash('sha256').update(buf).digest('hex').slice(0, 12);

export const version = (buf) => ({ sha: sha12(buf), lines: countLines(buf) });

/** True when `text` names `file` itself, not a longer path holding it. */
export function namesFile(text, file) {
  const safe = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\w./-])${safe}(?![\\w/-]|\\.\\w)`, 'u')
    .test(text);
}

export const textLines = (file) => {
  const all = fs.readFileSync(file, 'utf8').split('\n');
  if (all.at(-1) === '') all.pop();
  return all;
};

/** Map of unit number to its files; a file may sit in one unit only. */
export function loadUnits(root) {
  const dir = path.join(root, UNITS);
  const nums = fs.readdirSync(dir).map((f) => /^(\d+)\.txt$/.exec(f)?.[1])
    .filter(Boolean).map(Number).sort((a, b) => a - b);
  if (!nums.length) throw new Error(`no unit files in ${dir}`);
  const units = new Map();
  const seen = new Set();
  for (const n of nums) {
    const files = textLines(path.join(dir, `${n}.txt`)).filter(Boolean);
    for (const f of files) {
      if (seen.has(f)) throw new Error(`${f} is listed in units twice`);
      seen.add(f);
    }
    units.set(n, files);
  }
  return units;
}

export function poolFiles(root) {
  const out = [];
  const walk = (tree, base) => {
    for (const [name, node] of Object.entries(tree)) {
      if (Array.isArray(node)) out.push(base + name);
      else walk(node, `${base}${name}/`);
    }
  };
  walk(JSON.parse(fs.readFileSync(path.join(root, POOL), 'utf8')).tree, '');
  if (!out.length) throw new Error(`${POOL} holds no files`);
  return out;
}

const HASH = /^[0-9a-f]{12}$/;
const COUNT = /^\d+$/;
const STAMP = /^gen:[0-9a-f]{12} src:[0-9a-f]{12}$/;

/** One TSV line as a row, or {error} saying what is malformed. */
function parseRow(line) {
  const c = line.split('\t');
  if (c.length !== 6 && c.length !== 7) {
    return { error: `${c.length} columns, not 6` };
  }
  const [file, lines, read, after, faults, does, stamp] = c;
  if (line.includes('\r')) return { error: 'carriage return' };
  if (!file) return { error: 'empty path' };
  if (!COUNT.test(lines)) return { error: `lines read "${lines}"` };
  if (!COUNT.test(faults)) return { error: `faults found "${faults}"` };
  const unread = lines === '0' && read === '-';
  if (!unread && !HASH.test(read)) return { error: `hash "${read}"` };
  if (after !== '-' && !HASH.test(after)) {
    return { error: `hash after mends "${after}"` };
  }
  if (stamp !== undefined && !STAMP.test(stamp)) {
    return { error: `generator stamp "${stamp}"` };
  }
  return { file, lines: Number(lines), read, after,
    faults: Number(faults), does, stamp };
}

/** All rows of the rows directory, and the problems of reading them. */
export function loadRows(dir, units) {
  const rows = [], problems = [];
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
  for (const name of names.filter((f) => f.endsWith('.tsv'))) {
    const n = Number(/^([1-9]\d*)\.tsv$/.exec(name)?.[1]);
    if (!units.has(n)) {
      problems.push({ unit: n, text: `${name}: no unit ${n}` });
      continue;
    }
    textLines(path.join(dir, name)).forEach((line, i) => {
      const r = parseRow(line);
      if (!r.error) return rows.push({ ...r, unit: n });
      problems.push({ unit: n,
        text: `${name}:${i + 1}: malformed: ${r.error}` });
    });
  }
  return { rows, problems };
}

/** Current version of each path on disk (absent when deleted). */
export function onDisk(root, files) {
  const out = new Map();
  for (const f of files) {
    const abs = path.join(root, f);
    if (fs.existsSync(abs)) out.set(f, version(fs.readFileSync(abs)));
  }
  return out;
}
