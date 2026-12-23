#!/usr/bin/env node
// Tests that cannot fail (see lib/weak-tests-scan.mjs). The known ones
// are filed in tools/lib/weak-tests-known.json and may only shrink: a new
// one fails, and so does a filed one that is no longer there.
//   node tools/weak-tests.mjs            check
//   node tools/weak-tests.mjs --list     every finding, with its line
//   node tools/weak-tests.mjs --shrink   drop filed ones that are gone
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { scan } from './lib/weak-tests-scan.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
export const KNOWN = 'tools/lib/weak-tests-known.json';
const TEST = /\.(test|spec)\.(ts|tsx|mjs|js)$/;

export const testFiles = (root = ROOT) => execFileSync('git',
  ['ls-files', '--cached', '--others', '--exclude-standard'],
  { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n')
  .filter((f) => TEST.test(f) && !f.startsWith('lab/')
    && fs.existsSync(path.join(root, f)));

export function findings(root = ROOT, files = testFiles(root)) {
  return files.flatMap((file) => scan(fs.readFileSync(path.join(root, file),
    'utf8')).map((f) => ({ file, ...f })));
}

/** { fresh, gone } of what is found against what is filed. */
export function compare(found, known) {
  const left = new Map();
  for (const [file, ids] of Object.entries(known)) {
    for (const id of ids) {
      const key = `${file} ${id}`;
      left.set(key, (left.get(key) ?? 0) + 1);
    }
  }
  const fresh = found.filter((f) => {
    const key = `${f.file} ${f.id}`;
    const n = left.get(key) ?? 0;
    if (n) left.set(key, n - 1);
    return !n;
  });
  return { fresh, gone: [...left].filter(([, n]) => n).map(([k]) => k) };
}

export function filed(found) {
  const out = {};
  for (const f of found) (out[f.file] ??= []).push(f.id);
  return out;
}

const save = (o) => fs.writeFileSync(path.join(ROOT, KNOWN),
  `${JSON.stringify(o, null, 1)}\n`);

function main(argv) {
  const found = findings();
  if (argv.includes('--list')) {
    for (const f of found) {
      console.log(`${f.rule}\t${f.file}:${f.line}\t${f.name.slice(0, 80)}`);
    }
    return 0;
  }
  const at = path.join(ROOT, KNOWN);
  if (argv.includes('--init') && !fs.existsSync(at)) save(filed(found));
  const known = JSON.parse(fs.readFileSync(at, 'utf8'));
  const { fresh, gone } = compare(found, known);
  if (argv.includes('--shrink')) {
    save(filed(found.filter((f) => !fresh.includes(f))));
  } else {
    for (const g of gone) {
      console.log(`no longer found: ${g} (node tools/weak-tests.mjs `
        + '--shrink)');
    }
  }
  for (const f of fresh) {
    console.log(`${f.file}:${f.line}: this test cannot fail (${f.rule}): `
      + f.name.slice(0, 80));
  }
  if (fresh.length || (gone.length && !argv.includes('--shrink'))) return 1;
  console.log(`weak tests: none new; ${found.length} filed`);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main(process.argv.slice(2));
}
