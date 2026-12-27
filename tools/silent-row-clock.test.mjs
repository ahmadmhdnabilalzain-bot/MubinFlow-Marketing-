// A step held because a seat gave no answer asks again by itself. Every
// place that files a held row without the order's clock is listed with its
// count; a new one fails here until it takes the clock (a silent seat's by
// lib/silent-row.mjs) or is listed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { treeOf } from './lib/talk-guard.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const FILES = /^(tellHeld|gateRow|fileHeld|fileHeldIn|rowOn)$/;
const SKIP = /\.test\.|testkit|standin|probe/;

/** How many rows `code` files with no word of a clock. */
function unclocked(code, file) {
  let n = 0;
  const walk = (node) => {
    const name = node.callee?.name ?? node.callee?.property?.name ?? '';
    if (node.type === 'CallExpression' && FILES.test(name)) {
      const said = code.slice(node.start, node.end);
      if (!/\b(clock|silentRow)\b/.test(said)) n += 1;
    }
    for (const c of Object.values(node).flat()) {
      if (typeof c?.type === 'string') walk(c);
    }
  };
  walk(treeOf(code, file));
  return n;
}

const sources = (dir) => fs.readdirSync(path.join(ROOT, dir),
  { recursive: true }).map(String).filter((f) => /\.mjs$/.test(f)
  && !SKIP.test(f) && !f.includes('node_modules'))
  .map((f) => `${dir}/${f}`);

test('a planted row with no clock is counted', () => {
  assert.equal(unclocked('tellHeld(dir, m, why, job); gateRow({ clock: '
    + 'true }); fileHeld(f, silentRow(r));', 'x.mjs'), 1);
});

test('every held row without a clock is one that is listed', () => {
  const found = Object.fromEntries(sources('tools').sort().map((f) => [f,
    unclocked(fs.readFileSync(path.join(ROOT, f), 'utf8'), f)])
    .filter(([, n]) => n > 0));
  const listed = JSON.parse(fs.readFileSync(path.join(ROOT,
    'tools/fixtures/rows-without-clock.json'), 'utf8')).files;
  assert.deepEqual(found, listed);
});

const IMPORTS =
  /(?:from\s+|(?:import|from)\(\s*)['"](\.[^'"]+\.mjs)['"]/g;

/** Every tool the runner loads or spawns, and all they import. */
function runnerReach() {
  const named = tsSources().flatMap((f) =>
    [...fs.readFileSync(path.join(ROOT, f), 'utf8')
      .matchAll(/tools\/[\w/-]+\.mjs/g)].map((m) => m[0]));
  const seen = new Set();
  const walk = (file) => {
    const at = path.join(ROOT, file);
    if (seen.has(file) || !fs.existsSync(at)) return;
    seen.add(file);
    for (const m of fs.readFileSync(at, 'utf8')
      // a static import, a dynamic one, or a command's own lazy `from(`
      .matchAll(IMPORTS)) {
      walk(path.posix.join(path.posix.dirname(file), m[1]));
    }
  };
  named.forEach(walk);
  return seen;
}

const tsSources = () => ['host-prod', 'worker-service', 'site-deploy']
  .flatMap((p) => fs.readdirSync(path.join(ROOT, 'packages', p, 'src'),
    { recursive: true }).map(String).filter((f) => f.endsWith('.ts'))
    .map((f) => `packages/${p}/src/${f}`));

const namesSilentRow = (f) => /\bsilentRow\b/.test(
  fs.readFileSync(path.join(ROOT, f), 'utf8'));

test('a clock flag stands only where the runner comes to fire it', () => {
  const reach = runnerReach();
  const flagged = sources('tools').filter((f) =>
    f !== 'tools/lib/silent-row.mjs' && namesSilentRow(f));
  assert.ok(flagged.length > 0);
  assert.deepEqual(flagged.filter((f) => !reach.has(f)), []);
});

test('a row of a command run by hand says the command', () => {
  const { handRun } = JSON.parse(fs.readFileSync(path.join(ROOT,
    'tools/fixtures/rows-without-clock.json'), 'utf8'));
  assert.ok(Object.keys(handRun).length > 0);
  for (const [file, command] of Object.entries(handRun)) {
    const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.ok(code.includes(command), `${file} names "${command}"`);
    assert.ok(!/\bsilentRow\b/.test(code), `${file} has no clock`);
  }
});
