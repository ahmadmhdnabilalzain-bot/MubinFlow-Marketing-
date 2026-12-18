// Tests for tools/asset-3d.mjs (LEDGER 4oa): budgets, glb, palette,
// catalogue. Each rule fails when broken (planted faults in the report).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  MARKETING_ITEMS,
  buildItem,
  sha256,
} from './lib/asset-3d/pipeline.mjs';
import { checkBudget, MARKETING_BUDGETS } from './lib/asset-3d/budgets.mjs';
import { MARKETING_PALETTE, oklchHex } from './lib/asset-3d/palette.mjs';
import { MARKETING_ASSET_DIR } from './asset-3d.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catPath = path.join(MARKETING_ASSET_DIR, 'catalogue.json');
const cat = () => JSON.parse(fs.readFileSync(catPath, 'utf8')).items;
const model = { id: 'x', family: 'product' };
const env = { id: 'e', family: 'environment' };
const fit = { triangles: 500, materials: 3 };

test('budget: a model that fits has no problem', () => {
  assert.deepEqual(checkBudget(model, fit, 100_000), []);
});

test('budget: too many triangles is named', () => {
  const t = MARKETING_BUDGETS.model.maxTriangles + 1;
  const p = checkBudget(model, { ...fit, triangles: t }, 100_000);
  assert.match(p.join(), /triangles over/);
});

test('budget: file size and material count are enforced', () => {
  const big = MARKETING_BUDGETS.model.maxBytes + 1;
  assert.match(checkBudget(model, fit, big).join(), /bytes over/);
  const m = MARKETING_BUDGETS.model.maxMaterials + 1;
  const p = checkBudget(model, { ...fit, materials: m }, 1000);
  assert.match(p.join(), /materials over/);
});

test('budget: environments get their own, larger limits', () => {
  const t = MARKETING_BUDGETS.model.maxTriangles + 1;
  assert.deepEqual(checkBudget(env, { ...fit, triangles: t }, 100_000), []);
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

test('items: ids are unique, at least 25 models and 5 environments', () => {
  const ids = MARKETING_ITEMS.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  const envs = MARKETING_ITEMS.filter((i) => i.family === 'environment');
  assert.ok(MARKETING_ITEMS.length - envs.length >= 25);
  assert.equal(envs.length, 5);
  for (const e of envs) assert.ok(e.view, `${e.id} needs a camera view`);
});

test('glb: valid, PBR maps packed, in budget, repeatable', async () => {
  const item = MARKETING_ITEMS.find((i) => i.id === 'watch-plinth');
  const a = await buildItem(item);
  assert.equal(a.glb.subarray(0, 4).toString(), 'glTF');
  assert.equal(a.glb.readUInt32LE(4), 2);
  assert.equal(a.glb.readUInt32LE(8), a.glb.length);
  const jl = a.glb.readUInt32LE(12);
  const json = JSON.parse(a.glb.subarray(20, 20 + jl).toString());
  assert.ok(json.images.length >= 2, 'textures packed');
  assert.ok(json.materials.some((m) => m.normalTexture));
  assert.ok(json.materials.every((m) => m.pbrMetallicRoughness));
  assert.deepEqual(a.problems, []);
  assert.equal(sha256((await buildItem(item)).glb), sha256(a.glb));
});

test('every item builds inside its budget', async () => {
  for (const item of MARKETING_ITEMS) {
    const { problems } = await buildItem(item);
    assert.deepEqual(problems, [], item.id);
  }
});

test('catalogue: one row per item with the required facts', () => {
  const rows = cat();
  assert.deepEqual(
    rows.map((r) => r.id).sort(),
    MARKETING_ITEMS.map((i) => i.id).sort(),
  );
  for (const r of rows) {
    assert.match(r.glb, /^[0-9a-f]{64}$/, r.id);
    assert.match(r.loop, /^[0-9a-f]{64}$/, r.id);
    assert.ok(r.triangles > 0 && r.bytes > 0, r.id);
    assert.match(r.licence, /CC0/, r.id);
    assert.deepEqual(checkBudget(r, r, r.bytes), [], r.id);
  }
});

test('catalogue: covers are small webp files, docs exist', () => {
  for (const r of cat()) {
    const cover = path.join(MARKETING_ASSET_DIR, r.cover);
    const head = fs.readFileSync(cover).subarray(0, 12);
    assert.equal(head.subarray(0, 4).toString(), 'RIFF', r.id);
    assert.equal(head.subarray(8, 12).toString(), 'WEBP', r.id);
    assert.ok(fs.statSync(cover).size < 40_000, `${r.id} cover size`);
    for (const f of ['README.md', 'LICENCE.txt']) {
      assert.ok(
        fs.existsSync(path.join(MARKETING_ASSET_DIR, 'items', r.id, f)),
        `${r.id} ${f}`,
      );
    }
  }
});

test('sha256.json lists every glb and loop as the catalogue does', () => {
  const sums = JSON.parse(
    fs.readFileSync(path.join(MARKETING_ASSET_DIR, 'sha256.json'), 'utf8'),
  );
  for (const r of cat()) {
    assert.deepEqual(sums[r.id], { glb: r.glb, loop: r.loop });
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
