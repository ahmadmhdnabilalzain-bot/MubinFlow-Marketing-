#!/usr/bin/env node
// Fails on any tracked file over 5 MB that is not in the allow-list
// (tools/large-files-allow.json). The repository is public: a proof
// larger than that is made smaller, not committed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const cfg = JSON.parse(fs.readFileSync(
  path.join(here, 'large-files-allow.json'), 'utf8'));

/** Every allowed file with its reason: the single rows, and the files of
 * one folder named together (`folders`). */
export const allowed = (c = cfg) => ({ ...c.allow,
  ...Object.fromEntries((c.folders ?? []).flatMap((d) =>
    d.files.map((f) => [d.dir.join('') + f, d.why]))) });

/** Tracked files over the limit that the allow-list does not name. */
export function tooLarge(files, sizeOf, allow = allowed(),
  limit = cfg.limitBytes) {
  return files.filter((f) => !(f in allow)).map((f) => [f, sizeOf(f)])
    .filter(([, n]) => n > limit).map(([f, n]) => `${f} (${n} bytes)`);
}

export function trackedFiles() {
  return execFileSync('git', ['ls-files', '-z'], { cwd: root,
    maxBuffer: 1 << 28 }).toString().split('\0').filter(Boolean);
}
export const sizeInRoot = (f) => {
  try { return fs.statSync(path.join(root, f)).size; } catch { return 0; }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bad = tooLarge(trackedFiles(), sizeInRoot);
  if (bad.length) {
    console.error(`over ${cfg.limitBytes} bytes, not allowed:`);
    for (const b of bad) console.error(`  ${b}`);
    process.exitCode = 1;
  } else console.log('file sizes ok (max 5 MB outside the allow-list)');
}
