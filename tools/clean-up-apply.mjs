// usage: node tools/clean-up-apply.mjs [--dry]
// Repeats the clean-up's deletion from its list: every listed file that
// still stands with the listed content is removed. A file that changed
// since it was listed is left and named, and the exit code is 1.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
export const LIST = 'docs/verification/clean-up/files.txt';
// never removed, listed or not: the owner's own papers
export const KEEP = ['docs/owner/'];

export const rows = (text) => text.split('\n')
  .map((l) => l.split(' | ')).filter((c) => c.length === 5
    && !c[0].startsWith('#')).map((c) => ({ file: c[0], id: c[4] }));

export const staged = (root) => execFileSync('git', ['ls-files', '-s', '-z'],
  { cwd: root, encoding: 'utf8', maxBuffer: 1e9 }).split('\0')
  .filter(Boolean).map((l) => {
    const [meta, file] = l.split('\t');
    return { file, id: meta.split(' ')[1].slice(0, 16) };
  });

/** The listed files that stand: those to remove and those that changed. */
export function plan(list, files) {
  const want = new Map(list.map((r) => [r.file, r.id]));
  const here = files.filter((f) => want.has(f.file)
    && !KEEP.some((k) => f.file.startsWith(k)));
  return {
    remove: here.filter((f) => want.get(f.file) === f.id).map((f) => f.file),
    changed: here.filter((f) => want.get(f.file) !== f.id).map((f) => f.file),
  };
}

function main(dry) {
  const list = rows(fs.readFileSync(path.join(ROOT, LIST), 'utf8'));
  const { remove, changed } = plan(list, staged(ROOT));
  for (let i = 0; !dry && i < remove.length; i += 200) {
    execFileSync('git', ['rm', '-q', '--', ...remove.slice(i, i + 200)],
      { cwd: ROOT });
  }
  console.log(`${dry ? 'would remove' : 'removed'} ${remove.length}`);
  for (const f of changed) console.log(`changed since listed: ${f}`);
  process.exitCode = changed.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.includes('--dry'));
}
