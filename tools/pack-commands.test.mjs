// The production agent has no shell. Its packs must never tell it to
// run a command it cannot run. This test scans the web packs and
// fails on a line that instructs the agent to run `npm`, `npx`,
// `pnpm`, `node`, `python3`, `tsx`, a `tools/` script or a `lab/`
// path.
//
// Reference code is exempt. Mark a fenced block as reference by
// putting the word `reference` in its info string:
//   ```js reference
// The agent reads such a block, then writes it into its workspace
// with site_workspace; it never runs it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

export const PACKS = ['web-developer', 'web-library', 'taste',
  'design-foundations', 'blender'];

const RUNNER = String.raw`(?:npx\s+\S|pnpm\s+(?:-|run\b|i\b|add\b|install\b)`
  + String.raw`|node\s+(?:-|\S+\.m?js\b|skills\/|scripts\/)`
  + String.raw`|python3?\s+(?:-|\S+\.py\b)`
  + String.raw`|tsx\s+\S`
  + String.raw`|npm\s+(?:ci|i|install|run|audit|test|pack|exec|publish)\b)`;
const RULES = [
  { name: 'runner', re: new RegExp(`(?:^|[\\s\`(])${RUNNER}`) },
  { name: 'tools/', re: /(?:^|[\s`(])tools\/[\w./-]+/ },
  { name: 'lab/', re: /(?:^|[\s`(])lab\/[\w./-]+/ },
  { name: 'run scripts/', re: /\b[Rr]un\b[^.\n]{0,40}scripts\/\S+/ },
];

// Returns [{ line, rule, text }] for every instructing line.
export function findCommands(text) {
  const hits = [];
  let fence = null;
  text.split('\n').forEach((raw, i) => {
    const m = raw.match(/^\s*```(.*)$/);
    if (m) { fence = fence === null ? m[1] : null; return; }
    if (fence !== null && /\breference\b/.test(fence)) return;
    // A source record names a document; it instructs nothing.
    if (/^\s*- (title|publisher|supports|url):/.test(raw)) return;
    for (const r of RULES) {
      if (r.re.test(raw)) {
        hits.push({ line: i + 1, rule: r.name, text: raw.trim() });
        break;
      }
    }
  });
  return hits;
}

// scripts/ holds code; templates/ holds starter files the agent copies.
const SKIP_DIRS = new Set(['scripts', 'templates']);

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) yield* walk(p); }
    else if (e.name.endsWith('.md')) yield p;
  }
}

test('no pack line tells the agent to run a command', () => {
  const bad = [];
  for (const pack of PACKS) {
    for (const file of walk(path.join('skills', pack))) {
      for (const h of findCommands(fs.readFileSync(file, 'utf8'))) {
        bad.push(`${file}:${h.line} [${h.rule}] ${h.text.slice(0, 60)}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('detects runners, tools/ and lab/ paths', () => {
  for (const s of ['Run `npm ci` first', 'then node scripts/a.mjs x',
    'use `npx playwright install`', 'see tools/capture.mjs',
    'demo in lab/craft-3d/', 'python3 -m http.server', 'pnpm install']) {
    assert.equal(findCommands(s).length, 1, s);
  }
});

test('ignores prose and Blender node talk', () => {
  for (const s of ['the Glare node adds bloom', 'the npm registry says MIT',
    'a node graph compiles', 'install it in CI with the lock file']) {
    assert.deepEqual(findCommands(s), [], s);
  }
});

test('a reference fence is exempt, a plain fence is not', () => {
  const ref = '```js reference\nnode a.mjs\n```';
  const plain = '```js\nnode a.mjs\n```';
  assert.deepEqual(findCommands(ref), []);
  assert.equal(findCommands(plain).length, 1);
});
