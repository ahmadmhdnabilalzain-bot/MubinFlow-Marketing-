// Generated pages in the line audit (LEDGER 5bg). A page named in
// org/line-audit-generated.json may change without a new read only when
// its generator says the page is current, every source of it has a valid
// row, and the generator is the one a reader of one of its pages saw.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { sha12 } from './line-audit-data.mjs';

export const REGISTRY = 'org/line-audit-generated.json';

const IMPORT = /(?:\bfrom\s+|\bimport\s*\(\s*|^import\s+)['"](\.[^'"]+)['"]/gm;

export function loadRegistry(root) {
  const file = path.join(root, REGISTRY);
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** The files and every local module they import, sorted. */
function closure(root, files) {
  const seen = new Set();
  const queue = [...files];
  while (queue.length) {
    const f = queue.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    const text = fs.readFileSync(path.join(root, f), 'utf8');
    for (const [, spec] of text.matchAll(IMPORT)) {
      queue.push(path.posix.join(path.posix.dirname(f), spec));
    }
  }
  return [...seen].sort();
}

const digest = (root, files) => sha12(Buffer.from(files.map((f) =>
  `${f} ${sha12(fs.readFileSync(path.join(root, f)))}\n`).join('')));

const generatorOf = (root, entry) =>
  digest(root, closure(root, entry.generator));

/** What a reader of a page records: its generator and its sources. */
export const stampOf = (root, entry) =>
  `gen:${generatorOf(root, entry)} src:${digest(root, entry.sources)}`;

const current = (root, [cmd, ...args]) => spawnSync(cmd, args,
  { cwd: root, stdio: 'ignore' }).status === 0;

/** The changed pages that need no new read. `read` holds the files with
 * a valid row for their present text, `valid` every valid row. */
export function accepted(root, changed, read, valid) {
  const out = new Set();
  for (const entry of loadRegistry(root)) {
    const pages = changed.filter(
      (f) => entry.pages.includes(f) && valid.has(f));
    if (!pages.length || !entry.sources.every((s) => read.has(s))) continue;
    const seen = `gen:${generatorOf(root, entry)} `;
    const known = entry.pages.some(
      (p) => valid.get(p)?.stamp?.startsWith(seen));
    if (known && current(root, entry.check)) {
      for (const p of pages) out.add(p);
    }
  }
  return out;
}
