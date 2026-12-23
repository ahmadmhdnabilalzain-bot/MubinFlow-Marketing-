#!/usr/bin/env node
// The record of a line by line reading: a file counts as read only when
// it is marked at the exact version that was read.
//   node tools/audit-read.mjs next <unit> <out-dir>   the next files,
//     whole, in one numbered text to read; prints where it is
//   node tools/audit-read.mjs done <unit>             marks that batch
//   node tools/audit-read.mjs status [unit]           read / listed
// Lists: docs/briefs/attachments/audit-read/<unit>.txt
// Record: docs/verification/audit-read/<unit>.txt, `<version> <path>`
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LISTS = 'docs/briefs/attachments/audit-read';
const RECORDS = 'docs/verification/audit-read';
export const BATCH_CHARS = 70_000; // what one Read call shows whole

const lines = (file) => fs.existsSync(file)
  ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];

/** The files of a unit still to read, and those read as they were. */
export function state(unit, root = ROOT) {
  const list = lines(path.join(root, LISTS, `${unit}.txt`));
  if (!list.length) throw new Error(`no list for unit ${unit}`);
  const read = new Set(lines(path.join(root, RECORDS, `${unit}.txt`))
    .map((l) => l.slice(l.indexOf(' ') + 1)));
  const here = list.filter((f) => fs.existsSync(path.join(root, f)));
  return { listed: here.length, gone: list.length - here.length,
    left: here.filter((f) => !read.has(f)) };
}

/** The next files whose text fits one batch; at least one file. */
export function batch(left, root = ROOT, max = BATCH_CHARS) {
  const out = [];
  let size = 0;
  for (const f of left) {
    const n = fs.statSync(path.join(root, f)).size;
    if (out.length && size + n > max) break;
    out.push(f);
    size += n;
  }
  return out;
}

const shown = (f, root) => `===== ${f}\n${fs.readFileSync(
  path.join(root, f), 'utf8').split('\n')
  .map((l, i) => `${i + 1} ${l}`).join('\n')}\n`;

const pending = (unit, root) => path.join(root, '.audit-read',
  `${unit}.json`);

export function next(unit, outDir, root = ROOT) {
  const files = batch(state(unit, root).left, root);
  if (!files.length) return null;
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, `${unit}-${Date.now()}.txt`);
  fs.writeFileSync(out, files.map((f) => shown(f, root)).join('\n'));
  const versions = files.map((f) => [execFileSync('git',
    ['hash-object', f], { cwd: root }).toString().slice(0, 12), f]);
  fs.mkdirSync(path.dirname(pending(unit, root)), { recursive: true });
  fs.writeFileSync(pending(unit, root), JSON.stringify(versions));
  return { out, files };
}

export function done(unit, root = ROOT) {
  const file = pending(unit, root);
  if (!fs.existsSync(file)) throw new Error('no batch was taken');
  const got = JSON.parse(fs.readFileSync(file, 'utf8'));
  const record = path.join(root, RECORDS, `${unit}.txt`);
  fs.mkdirSync(path.dirname(record), { recursive: true });
  fs.appendFileSync(record, got.map((v) => `${v.join(' ')}\n`).join(''));
  fs.rmSync(file);
  return got.length;
}

const units = (root) => fs.readdirSync(path.join(root, LISTS))
  .filter((f) => f.endsWith('.txt')).map((f) => f.slice(0, -4));

function main([what, unit, out]) {
  if (what === 'next') {
    const got = next(unit, out);
    console.log(got ? `${got.files.length} files in ${got.out}`
      : 'nothing left to read');
  } else if (what === 'done') {
    console.log(`${done(unit)} files marked; ${state(unit).left.length} `
      + 'left');
  } else if (what === 'status') {
    for (const u of unit ? [unit] : units(ROOT)) {
      const s = state(u);
      console.log(`${u}: ${s.listed - s.left.length} of ${s.listed} read`);
    }
  } else throw new Error('next <unit> <dir> | done <unit> | status');
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
