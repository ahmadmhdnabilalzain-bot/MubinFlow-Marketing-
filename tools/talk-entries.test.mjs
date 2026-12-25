// The talks' rules are the engine's TypeScript. A tool that can reach them
// loads tsx at its own entry, so plain `node` still runs it; the shared
// files may not (tools/web-imports.test.mjs).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const TOOLS = import.meta.dirname;
const NEED = ['lib/talks.mjs', 'lib/make-host.mjs',
  'lib/visual-flow-council.mjs'].map((f) => path.join(TOOLS, f));
const IMPORT = new RegExp(String.raw`(?:^\s*(?:import|export)\s+`
  + String.raw`(?:[\w*{}\s,$]+?\s+from\s+)?|import\(\s*)`
  + String.raw`['"](\.[^'"\n]+\.mjs)['"]`, 'gm');
const LOADS = /^import 'tsx';$|register\(\)/m;
/** Imported by the app too, so it loads nothing: run with --import tsx. */
const BY_FLAG = ['media-review.mjs'];

const read = (f) => fs.readFileSync(f, 'utf8');
function reaches(f, seen = new Set()) {
  if (NEED.includes(f)) return true;
  if (seen.has(f) || !fs.existsSync(f)) return false;
  seen.add(f);
  return [...read(f).matchAll(IMPORT)].some((m) =>
    reaches(path.resolve(path.dirname(f), m[1]), seen));
}

test('every tool that reaches the talks loads tsx at its entry', () => {
  const entries = fs.readdirSync(TOOLS, { recursive: true }).filter((f) =>
    f.endsWith('.mjs') && !/\.test\.mjs$|^lib\/|testkit|fixtures\//.test(f)
    && reaches(path.join(TOOLS, f)));
  assert.ok(entries.length > 100, `only ${entries.length} found`);
  assert.deepEqual(entries.filter((f) => !BY_FLAG.includes(f)
    && !LOADS.test(read(path.join(TOOLS, f)))), []);
  for (const f of BY_FLAG) {
    assert.match(read(path.join(TOOLS, f)), /node --import tsx/);
  }
});
