// Tests for tools/lib/asset-3d/ (LEDGER 4oa): budgets, glb, palette,
// catalogue. Each rule fails when broken (planted faults in the report).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkBudget, MARKETING_BUDGETS, overStart }
  from './lib/asset-3d/budgets.mjs';
import { MARKETING_PALETTE, oklchHex } from './lib/asset-3d/palette.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const model = { id: 'x', family: 'product' };
const env = { id: 'e', family: 'environment' };
const fit = { triangles: 500, materials: 3 };

test('budget: a model that fits has no problem', () => {
  assert.deepEqual(checkBudget(model, fit, 100_000), []);
});

test('budget: a starting point, so going over is said, not refused', () => {
  const m = MARKETING_BUDGETS.model;
  const big = { triangles: m.maxTriangles + 1,
    materials: m.maxMaterials + 1 };
  assert.deepEqual(checkBudget(model, big, m.maxBytes + 1), []);
  const said = overStart(model, big, m.maxBytes + 1).join();
  assert.match(said, /triangles over/);
  assert.match(said, /bytes over/);
  assert.match(said, /materials over/);
});

test('budget: environments start larger; an empty model fails', () => {
  const t = MARKETING_BUDGETS.model.maxTriangles + 1;
  assert.deepEqual(overStart(env, { ...fit, triangles: t }, 100_000), []);
  assert.match(checkBudget(model, { ...fit, triangles: 3 }, 9).join(), /empty/);
});

test('palette: hex values equal the site tokens', () => {
  const css = fs.readFileSync(
    path.join(ROOT, 'site-v2/src/css/tokens.css'),
    'utf8',
  );
  for (const [name, key] of [
    ['ink', 'ink'],
    ['paper', 'paper'],
    ['mark', 'mark'],
  ]) {
    const m = css.match(new RegExp(`--${name}: oklch\\(([\\d. ]+)\\)`));
    const [l, c, h] = m[1].split(' ').map(Number);
    assert.equal(MARKETING_PALETTE[key], oklchHex(l, c, h));
  }
});







test('glb and loop files are kept out of git', () => {
  const tracked = execFileSync('git', ['ls-files', 'lab/w-3d-assets'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.doesNotMatch(tracked, /\.(glb|mp4|jpg)$/m);
  const ign = execFileSync(
    'git',
    ['check-ignore', 'lab/w-3d-assets/held/x/a.glb'],
    { cwd: ROOT, encoding: 'utf8' },
  );
  assert.match(ign, /held/);
});
