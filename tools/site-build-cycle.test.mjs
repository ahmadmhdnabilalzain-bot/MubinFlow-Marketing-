// The whole-site build imports nothing that imports it back, so it loads
// on its own, in whatever order a caller reaches it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const IMPORT = /^(?:import|export)\b[^;]*?from\s+'(\.[^']+)'/gms;

/** A chain of imports from `file` back to `home`, or null. */
function back(home, file = home, seen = new Set(), chain = [home]) {
  for (const m of fs.readFileSync(file, 'utf8').matchAll(IMPORT)) {
    const next = path.resolve(path.dirname(file), m[1]);
    if (next === home) return [...chain, home];
    if (seen.has(next) || !next.endsWith('.mjs')) continue;
    seen.add(next);
    const found = back(home, next, seen, [...chain, next]);
    if (found) return found;
  }
  return null;
}

for (const name of ['step', 'maker']) {
  test(`site-build/${name}.mjs is in no import cycle`, () => {
    const file = path.join(ROOT, `tools/lib/site-build/${name}.mjs`);
    assert.equal(back(file)?.map((f) => path.relative(ROOT, f))
      .join(' > '), undefined);
    execFileSync(process.execPath, ['--import', 'tsx', '--input-type=module',
      '-e', `await import(${JSON.stringify(file)})`], { cwd: ROOT });
  });
}
