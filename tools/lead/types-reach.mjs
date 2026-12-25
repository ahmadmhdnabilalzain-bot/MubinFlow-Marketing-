// types-reach.mjs <base>: prints "all" when a tools/ file that changed
// since <base> is read by a package or app, straight or through another
// tools/ file; else "changed". push.sh checks every package's types on
// "all". It fails (and push.sh then checks all) when git cannot answer.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const REF = /['"`]((?:\.{1,2}\/)[^'"`\n]+)['"`]/g;

/** Every tools/ file reached from `starts`, by any relative path named. */
export function reach(starts, read, exists) {
  const seen = new Set();
  const todo = [...starts];
  while (todo.length) {
    const file = todo.pop();
    for (const [, ref] of read(file).matchAll(REF)) {
      const at = path.posix.join(path.posix.dirname(file), ref);
      for (const f of [at, `${at}.mjs`, `${at}.ts`,
        at.replace(/\.js$/, '.ts')]) {
        if (!f.startsWith('tools/') || seen.has(f) || !exists(f)) continue;
        seen.add(f);
        if (/\.(mjs|js|ts)$/.test(f)) todo.push(f);
      }
    }
  }
  return seen;
}

function main(base) {
  const git = (...a) => execFileSync('git', a, { encoding: 'utf8',
    maxBuffer: 1 << 28 }).split('\n').filter(Boolean);
  const changed = git('diff', '--name-only', base, '--', 'tools');
  const starts = git('grep', '-lE', 'tools/', '--', 'packages/**/*.ts',
    'packages/**/*.tsx', 'apps/**/*.ts', 'apps/**/*.tsx',
    'packages/**/*.mjs', 'apps/**/*.mjs');
  const used = reach(starts, (f) => fs.readFileSync(f, 'utf8'),
    (f) => fs.existsSync(f) && fs.statSync(f).isFile());
  const hit = changed.filter((f) => used.has(f));
  console.error(`${used.size} tools files used by packages; changed: `
    + (hit.join(', ') || 'none'));
  console.log(hit.length ? 'all' : 'changed');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv[2]);
}
