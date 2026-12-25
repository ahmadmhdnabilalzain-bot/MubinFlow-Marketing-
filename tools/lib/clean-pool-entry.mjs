// Nothing enters the clean pool untried (5cs). Every file under
// clean-pool/ has a row in clean-pool/entries.json: what was run, what a
// job made with it and who looked, and who read it second. A file
// without a full, matching row does not exist for an agent: a loader
// asks servedFiles().
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carriedRecord, carryFault } from './clean-pool-carry.mjs';
import { claimProblems, sizeProblems } from './clean-pool-pages.mjs';
import { originFault, standing } from './clean-pool-proof.mjs';
import { withUses } from './clean-pool-use.mjs';
import { problems as finderProblems } from '../clean-pool-finder.mjs';

export const REPO = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)), '../..');
export const POOL = 'clean-pool';
export const ROWS = `${POOL}/entries.json`;

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const shaOf = (root, rel) => sha(fs.readFileSync(path.join(root, rel)));

/* third parties' picture sheets, fetched here to be read, never in git:
 * as .gitignore has it, only a page directly in that folder is ours */
const FETCHED = `${POOL}/websites/pictures/`;
const fetched = (rel) => rel.startsWith(FETCHED)
  && (rel.slice(FETCHED.length).includes('/') || !rel.endsWith('.md'));

/** Every file of the pool but the register itself, found by walking. */
export function poolFiles(root, dir = POOL) {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap((e) => {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) return poolFiles(root, rel);
      return rel === ROWS || fetched(rel) ? [] : [rel];
    }).sort();
}

export function readRows(root) {
  const file = path.join(root, ROWS);
  if (!fs.existsSync(file)) return [];
  const { rows } = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(rows)) throw new Error(`${ROWS}: no rows list`);
  return rows;
}

/** Why a proof path does not count, or '' when it does. */
function proofFault(root, rel) {
  const full = path.resolve(root, rel);
  const inside = path.relative(root, full);
  if (inside.startsWith('..')) return 'is outside the repository';
  if (inside.startsWith(`${POOL}${path.sep}`)) return 'is inside the pool';
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
    return 'cannot be opened';
  }
  return fs.readFileSync(full, 'utf8').trim() ? '' : 'is empty';
}

const stem = (rel) => path.basename(rel, path.extname(rel));

function namesFile(text, row) {
  return [row.path, ...(row.was ?? [])].some((rel) =>
    new RegExp(`(?<![\\w-])${stem(rel)}(?![\\w-])`, 'i').test(text));
}

/** A proof that can be opened and was made where it says it was. */
function sound(root, kind, proof) {
  const bad = proofFault(root, proof.out)
    || originFault(root, proof.out, proof);
  return bad ? [`${kind} proof ${bad}: ${proof.out}`] : [];
}

function usedFaults(root, row) {
  const { out, looker } = row.used;
  const found = sound(root, 'used', row.used);
  if (found.length) return found;
  if (!looker) found.push('used record does not say who looked');
  if (!namesFile(fs.readFileSync(path.join(root, out), 'utf8'), row)) {
    found.push(`used proof does not name ${stem(row.path)}: ${out}`);
  }
  return found;
}

const selfRead = (row) =>
  Boolean(row.read && row.writer?.includes(row.read.session));

/** What is false in a row: a given record that does not hold. */
function recordFaults(root, row) {
  const found = row.tried ? sound(root, 'tried', row.tried) : [];
  if (row.used && !row.used.auto) found.push(...usedFaults(root, row));
  if (!row.writer?.length) found.push('no writer named');
  if (selfRead(row)) found.push('the writer is its own reader');
  const carried = row.from ? carryFault(root, row.path, row) : '';
  return carried ? [...found, carried] : found;
}

const missing = (row) => [!row.tried && 'tried', !row.used && 'used',
  !row.read && 'read'].filter(Boolean);

function fileFaults(root, rel, mine, draft) {
  if (!mine.length) return ['no row'];
  if (mine.length > 1) return ['two rows'];
  const [row] = mine;
  if (row.sha256 !== shaOf(root, rel)) return ['changed since its row'];
  const found = recordFaults(root, row);
  const gaps = missing(row);
  if (gaps.length && !draft) found.push(`not ${gaps.join(', ')}`);
  return found;
}

function rowsByPath(rows) {
  const by = new Map();
  for (const row of rows) by.set(row.path, [...by.get(row.path) ?? [], row]);
  return by;
}

/** The rows with the uses the flow filed by itself. */
export const seenRows = (root) => withUses(root, readRows(root));

function guarded(finder, root) {
  try {
    return finder(root);
  } catch (error) {
    return [`finder check could not run: ${error.message}`];
  }
}

/** Everything wrong with the pool. `draft` allows records not yet made;
 * the lead removes that mode when the pool is confirmed. */
export function faults(root = REPO, opts = {}) {
  const { draft = false, finder = finderProblems } = opts;
  const files = poolFiles(root);
  const by = rowsByPath(seenRows(root));
  const found = files.flatMap((rel) =>
    fileFaults(root, rel, by.get(rel) ?? [], draft)
      .map((f) => `${rel}: ${f}`));
  for (const rel of by.keys()) {
    if (!files.includes(rel)) found.push(`${rel}: a row for no file`);
  }
  return found.concat(sizeProblems(root, files),
    claimProblems(root, files), guarded(finder, root));
}

/** At run time there is no git checkout: the file's sha256 against its
 * row decides, and `check` has already proved the row's proofs. In draft
 * a file needs a run filed, or, for a case, a second read; `used` is
 * earned in the live proof. */
function ready(root, rel, mine, draft) {
  const [row] = mine;
  if (mine.length !== 1 || row.sha256 !== shaOf(root, rel)) return false;
  if (selfRead(row)) return false;
  if (!draft) return !missing(row).length;
  return Boolean(row.tried || (rel.split('/').includes('cases') && row.read));
}

/** The one call for a loader: the paths an agent may be handed, from the
 * repository's root. Anything else does not exist for it. `draft` holds
 * until the pool is confirmed. */
export function servedFiles(root = REPO, { draft = false } = {}) {
  const by = rowsByPath(seenRows(root));
  return new Set(poolFiles(root).filter((rel) =>
    ready(root, rel, by.get(rel) ?? [], draft)));
}

/** Records not yet made, one line a file, for the draft mode. */
export function gaps(root = REPO) {
  return seenRows(root).filter((r) => missing(r).length)
    .map((r) => `${r.path}: not ${missing(r).join(', ')}`);
}

export function status(root = REPO) {
  const rows = seenRows(root);
  const count = (key) => rows.filter((r) => r[key]).length;
  return { files: poolFiles(root).length, rows: rows.length,
    tried: count('tried'), used: count('used'), read: count('read'),
    served: servedFiles(root).size,
    servedDraft: servedFiles(root, { draft: true }).size };
}

/** Moves a row whose content now stands at a path that has none. */
function carry(root, rows) {
  const files = poolFiles(root);
  const holds = (row) => files.includes(row.path)
    && shaOf(root, row.path) === row.sha256;
  for (const rel of files.filter((f) => !rows.some((r) => r.path === f))) {
    const now = shaOf(root, rel);
    const from = rows.find((r) => r.sha256 === now && !holds(r)
      && !files.some((f) => f === r.path && shaOf(root, f) === now));
    if (from) {
      from.was = [...from.was ?? [], from.path];
      from.path = rel;
    }
  }
  return rows.filter((r) => files.includes(r.path));
}

/** A changed file starts again: proof filed for an earlier text is no
 * proof of this one. The row remembers every such proof. */
function spentProofs(old, now) {
  if (!old) return [];
  const before = old.sha256 === now ? [] : [old.runSha, old.outSha];
  return [...new Set([...old.spent ?? [], ...before])].filter(Boolean);
}

function fresh(root, row) {
  const given = [['tried', row.from ? '' : row.tried?.out],
    ['used', row.used?.out]];
  for (const [kind, rel] of given) {
    if (rel && row.spent.includes(shaOf(root, rel))) {
      throw new Error(`${row.path}: ${kind} proof is for older text`);
    }
  }
}

function given(flags) {
  const { tried, used, looker, read, mended, writer } = flags;
  return {
    ...writer && { writer: writer.split(',') },
    ...tried && { tried: { out: tried } },
    ...used && { used: { out: used, looker: looker ?? '' } },
    ...read && { read: { session: read, mended: mended ?? '' } },
  };
}

/** Each newly given proof is named with the commit it stands in. */
function named(root, records) {
  for (const proof of [records.tried, records.used]) {
    if (proof && !proofFault(root, proof.out)) {
      Object.assign(proof, standing(root, proof.out));
    }
  }
  return records;
}

/** What this call gives the row: the flags, or a tried page's record. */
function records(root, flags) {
  const made = named(root, given(flags));
  if (!flags.from) return made.tried ? { ...made, from: undefined } : made;
  if (flags.tried) throw new Error('give --from or --tried, not both');
  return { ...made, ...carriedRecord(root, flags.from) };
}

function makeRow(root, rel, old, flags) {
  const now = shaOf(root, rel);
  const same = old?.sha256 === now;
  if (!flags.writer && !same) {
    throw new Error(`${rel}: name the writer (--writer)`);
  }
  const row = { path: rel, sha256: now, writer: [], tried: null, used: null,
    read: null, ...same && old, ...records(root, flags),
    ...old?.was && { was: old.was }, spent: spentProofs(old, now),
    date: new Date().toISOString().slice(0, 10) };
  /* a row is never begun again: who wrote it before still wrote it */
  row.writer = [...new Set([...old?.writer ?? [], ...row.writer ?? []])];
  if (row.tried && !proofFault(root, row.tried.out)) {
    row.runSha = shaOf(root, row.tried.out);
  }
  const bad = recordFaults(root, row);
  if (bad.length) throw new Error(`${rel}: ${bad.join('; ')}`);
  fresh(root, row);
  row.runSha = row.tried ? shaOf(root, row.tried.out) : '';
  row.outSha = row.used ? shaOf(root, row.used.out) : '';
  return row;
}

/** Writes rows for `files`; with none, only carries moved rows. All or
 * nothing: one refusal writes no row. */
export function add(root, files, flags) {
  const rows = carry(root, readRows(root));
  for (const rel of files) {
    if (!poolFiles(root).includes(rel)) {
      throw new Error(`${rel}: not a file of the pool`);
    }
    const at = rows.findIndex((r) => r.path === rel);
    const row = makeRow(root, rel, rows[at], flags);
    if (at < 0) rows.push(row);
    else rows[at] = row;
  }
  rows.sort((a, b) => a.path.localeCompare(b.path));
  const text = JSON.stringify({ rows }, null, 1);
  fs.writeFileSync(path.join(root, ROWS), `${text}\n`);
}
