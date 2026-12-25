#!/usr/bin/env node
// Proves the coverage of the line-by-line audit of the pool (LEDGER 5bg).
//   line-audit.mjs unit <n>        the files of one unit
//   line-audit.mjs check [<n>...]  refuse bad or missing rows
//   line-audit.mjs status [--json] the whole pool and the exams
//   line-audit.mjs stamp <file>... a reader of a generated page records
//     its generator and sources, so a later regeneration needs no read
// Options: --rows <dir> (rows and faults files), --root <dir> (repository).
// A line count is the number of newline characters, plus one when the
// last line has none; an empty file has 0 lines. A hash is the first 12
// hex digits of the sha256 of the file's bytes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versions } from './lib/line-audit-git.mjs';
import { countLines, sha12, version, textLines, loadUnits, poolFiles,
  loadRows, onDisk } from './lib/line-audit-data.mjs';
import { accepted, loadRegistry, stampOf }
  from './lib/line-audit-generated.mjs';

export { countLines, sha12 };
export const ROWS = 'docs/verification/line-audit';

/** True when `text` names `file` itself, not a longer path holding it. */
export function namesFile(text, file) {
  const safe = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\w./-])${safe}(?![\\w/-]|\\.\\w)`, 'u')
    .test(text);
}

/** The versions of every row whose hashes the working tree lacks. */
function history(root, rows, disk) {
  const want = rows.filter((r) => [r.read, r.after].some(
    (h) => h !== '-' && h !== disk.get(r.file)?.sha));
  return versions(root, [...new Set(want.map((r) => r.file))], version);
}

function versionFaults(r, ctx) {
  const now = ctx.disk.get(r.file);
  const past = ctx.past.found.get(r.file) ?? [];
  const find = (h) => (now?.sha === h ? now
    : past.find((v) => v.sha === h));
  const note = ctx.past.shallow ? ' (shallow clone: history is cut)' : '';
  const out = [];
  for (const h of [r.read, r.after]) {
    if (h !== '-' && !find(h)) {
      out.push(`hash ${h} matches no version of the file${note}`);
    }
  }
  if (r.read === '-') out.push(`not read: ${r.does.trim() || 'no reason'}`);
  const v = find(r.read);
  if (v && v.lines !== r.lines) {
    out.push(`${r.lines} lines read, that version has ${v.lines}`);
  }
  return out;
}

const sentence = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim()
  .replace(/[.;!]+$/, '');

// Last column and faults file: the parts of a row the hash cannot prove.
function wordFaults(r, ctx) {
  const out = [];
  const key = sentence(r.does);
  if (!key) out.push('empty last column');
  const others = ctx.said.get(key)?.filter((f) => f !== r.file) ?? [];
  if (key && others.length) {
    out.push(`same last column as ${others[0]}`
      + (others.length > 1 ? ` and ${others.length - 1} more` : ''));
  }
  if (r.faults > 0) {
    const f = path.join(ctx.dir, `${r.unit}-faults.md`);
    const text = fs.existsSync(f) ? textLines(f) : [];
    if (!text.some((line) => namesFile(line, r.file))) {
      out.push(`${r.faults} faults, none named in ${r.unit}-faults.md`);
    }
  }
  return out;
}

function saidBy(rows) {
  const said = new Map();
  for (const r of rows) {
    const key = sentence(r.does);
    if (!said.has(key)) said.set(key, []);
    said.get(key).push(r.file);
  }
  return said;
}

/** Judges every row: the problems, and the files with a valid row. */
export function audit(root, dir) {
  const units = loadUnits(root);
  const { rows, problems } = loadRows(dir, units);
  const listed = new Set([...units.values()].flat());
  const disk = onDisk(root, new Set([...listed, ...rows.map((r) => r.file)]));
  const ctx = { dir, disk, said: saidBy(rows),
    past: history(root, rows, disk) };
  const valid = new Map(), seen = new Set();
  for (const r of rows) {
    const faults = !units.get(r.unit).includes(r.file)
      ? [`not in unit ${r.unit}`]
      : [...(seen.has(r.file) ? ['second row for this file'] : []),
        ...versionFaults(r, ctx), ...wordFaults(r, ctx)];
    seen.add(r.file);
    if (!faults.length) valid.set(r.file, r);
    else valid.delete(r.file);
    for (const t of faults) {
      problems.push({ unit: r.unit, text: `${r.unit}.tsv ${r.file}: ${t}` });
    }
  }
  for (const [n, files] of units) {
    for (const f of files.filter((x) => !seen.has(x))) {
      problems.push({ unit: n, missing: true, text: `${n}.tsv ${f}: no row` });
    }
  }
  return { units, problems, valid, disk };
}

/** The whole pool and every unit file, sorted into four groups. */
export function status(root, dir) {
  const { units, problems, valid, disk } = audit(root, dir);
  const unitOf = new Map([...units].flatMap(
    ([n, files]) => files.map((f) => [f, n])));
  const all = new Set([...poolFiles(root), ...unitOf.keys()]);
  const apart = [...all].filter((f) => !disk.has(f) && !unitOf.has(f));
  const now = new Map([...disk, ...onDisk(root, apart)]);
  const group = () => ({ files: 0, lines: 0, paths: [] });
  const out = { read: group(), notRead: group(), unassigned: group(),
    changed: group() };
  for (const f of all) {
    const r = valid.get(f);
    const last = r && (r.after === '-' ? r.read : r.after);
    const g = !unitOf.has(f) ? out.unassigned : !r ? out.notRead
      : now.get(f)?.sha === last ? out.read : out.changed;
    g.files++;
    g.lines += now.get(f)?.lines ?? 0;
    g.paths.push(f);
  }
  const refusals = problems.filter((p) => !p.missing).map((p) => p.text);
  out.generated = regenerated(root, out, valid, now);
  const done = out.read.files + out.generated.files === all.size
    && !refusals.length;
  const perUnit = {};
  for (const f of out.notRead.paths) {
    perUnit[unitOf.get(f)] = (perUnit[unitOf.get(f)] ?? 0) + 1;
  }
  return { done, total: all.size, ...out, perUnit, refusals };
}

/** Moves the changed pages that need no new read into their group. */
function regenerated(root, out, valid, now) {
  const ok = accepted(root, out.changed.paths, new Set(out.read.paths),
    valid);
  const group = { files: ok.size, lines: 0, paths: [...ok] };
  for (const f of ok) group.lines += now.get(f).lines;
  out.changed.files -= ok.size;
  out.changed.lines -= group.lines;
  out.changed.paths = out.changed.paths.filter((f) => !ok.has(f));
  return group;
}

function printStatus(s) {
  const say = (label, g) =>
    console.log(`${label}: ${g.files} files, ${g.lines} lines`);
  console.log(`pool and exams: ${s.total} files`);
  say('read whole', s.read);
  say('not read', s.notRead);
  say('not in any unit', s.unassigned);
  say('changed after reading', s.changed);
  say('generated from read sources', s.generated);
  for (const f of s.unassigned.paths) console.log(`  no unit: ${f}`);
  for (const f of s.changed.paths) console.log(`  changed: ${f}`);
  for (const [n, k] of Object.entries(s.perUnit)) {
    console.log(`  unit ${n}: ${k} not read`);
  }
  console.log(`rows refused: ${s.refusals.length}`);
  for (const t of s.refusals) console.log(`  ${t}`);
  console.log(s.done ? 'audit done: every file has a valid row'
    : `audit NOT done: ${s.total - s.read.files - s.generated.files} files `
      + 'without a valid row for their present text');
}

class Usage extends Error {}

function parseArgs(argv) {
  const opts = { root: fileURLToPath(new URL('..', import.meta.url)),
    rows: null, json: false, rest: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--root' || a === '--rows') {
      if (!argv[i + 1]) throw new Usage(`${a} needs a directory`);
      opts[a.slice(2)] = path.resolve(argv[++i]);
    } else if (a.startsWith('--')) throw new Usage(`unknown option ${a}`);
    else opts.rest.push(a);
  }
  opts.rows ??= path.join(opts.root, ROWS);
  return opts;
}

function wanted(units, args) {
  const nums = args.map((a) => {
    if (!units.has(Number(a))) throw new Error(`no unit ${a}`);
    return Number(a);
  });
  return new Set(nums.length ? nums : units.keys());
}

function runCheck(opts, args) {
  const { units, problems } = audit(opts.root, opts.rows);
  const nums = wanted(units, args);
  // a rows file of no unit is refused whichever units were asked for
  const bad = problems.filter(
    (p) => nums.has(p.unit) || !units.has(p.unit));
  for (const p of bad) console.error(p.text);
  if (bad.length) console.error(`${bad.length} refusal(s)`);
  else console.log(`rows ok: unit(s) ${[...nums].join(' ')}`);
  return bad.length ? 1 : 0;
}

/** Writes the generator stamp on the rows of pages just read. */
function runStamp(opts, files) {
  const { valid } = audit(opts.root, opts.rows);
  const now = onDisk(opts.root, files);
  const registry = loadRegistry(opts.root);
  const todo = files.map((f) => {
    const entry = registry.find((e) => e.pages.includes(f));
    if (!entry) throw new Usage(`${f} is not a registered generated page`);
    const r = valid.get(f);
    const last = r && (r.after === '-' ? r.read : r.after);
    if (!last || now.get(f)?.sha !== last) {
      throw new Usage(`${f} has no valid row for its present text`);
    }
    return { file: f, unit: r.unit, stamp: stampOf(opts.root, entry) };
  });
  for (const { file, unit, stamp } of todo) {
    const tsv = path.join(opts.rows, `${unit}.tsv`);
    const lines = textLines(tsv).map((l) => (l.split('\t')[0] === file
      ? [...l.split('\t').slice(0, 6), stamp].join('\t') : l));
    fs.writeFileSync(tsv, `${lines.join('\n')}\n`);
  }
  return 0;
}

export function main(argv) {
  const opts = parseArgs(argv);
  const [cmd, ...args] = opts.rest;
  if (cmd === 'unit' && args.length === 1) {
    const units = loadUnits(opts.root);
    const [n] = wanted(units, args);
    console.log(units.get(n).join('\n'));
    return 0;
  }
  if (cmd === 'check') return runCheck(opts, args);
  if (cmd === 'stamp' && args.length) return runStamp(opts, args);
  if (cmd === 'status' && !args.length) {
    const s = status(opts.root, opts.rows);
    if (opts.json) console.log(JSON.stringify(s, null, 1));
    else printStatus(s);
    return s.done ? 0 : 1;
  }
  throw new Usage(
    'use: unit <n> | check [<n>...] | status [--json] | stamp <file>...');
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (err) {
    console.error(`line-audit: ${err.message}`);
    process.exitCode = err instanceof Usage ? 2 : 1;
  }
}
