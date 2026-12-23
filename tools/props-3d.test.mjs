// Tests for the prop library (LEDGER 4oa, unit 3d-prop-library): the
// specs follow the catalogue rows, every prop has a builder, builds
// inside its budget at its real-world size, and the filed catalogue
// matches what the code builds. Each rule fails when broken (planted
// faults are listed in lab/w-gap-props/planted-faults.txt).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import {
  buildProp,
  familyOf,
  MARKETING_PROP_SPECS as SPECS,
  MARKETING_PROPS,
} from './lib/asset-3d/props/index.mjs';
import { BUILDERS } from './lib/asset-3d/props/builders.mjs';
import { RULES, classify } from './lib/asset-3d/props/classify.mjs';
import { buildItem, sha256 } from './lib/asset-3d/pipeline.mjs';
import { MARKETING_PROPS_DIR, sheetArgs, sheetSize } from './props-3d.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rows = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/horizonx-catalogue/b.json'), 'utf8'));
const cat = () => JSON.parse(fs.readFileSync(
  path.join(MARKETING_PROPS_DIR, 'catalogue.json'), 'utf8')).items;
const sums = () => JSON.parse(fs.readFileSync(
  path.join(MARKETING_PROPS_DIR, 'sha256.json'), 'utf8'));
const ids = new Set(SPECS.map((s) => s.id));
const isProp = (r) => r.family === 'game-asset' && r.subtype !== 'Game UI'
  && (r.gap?.unit === '3d-prop-library' || (r.ours ?? []).some(
    (f) => f.startsWith('tools/lib/asset-3d/props')));

test('every prop row of the catalogue has a spec, and no spec is made up',
  () => {
    const slugs = new Set(Object.values(rows).filter(isProp)
      .map((r) => r.slug));
    assert.ok(slugs.size > 0, 'no prop row was read from the catalogue');
    assert.deepEqual([...slugs].filter((i) => !ids.has(i)), []);
    const all = new Set(Object.values(rows).map((r) => r.slug));
    assert.deepEqual([...ids].filter((i) => !all.has(i)), []);
    assert.equal(ids.size, SPECS.length, 'ids are unique');
  });

test('every spec has a real size and a family with a builder', () => {
  for (const s of SPECS) {
    assert.ok(s.w > 0 && s.d > 0 && s.h > 0, `${s.id} size`);
    const [b] = familyOf(s);
    assert.equal(typeof BUILDERS[b], 'function', `${s.id}: ${b}`);
  }
});

test('a prop that no rule matches is refused', () => {
  assert.throws(() => classify('zzz-unknown-thing', 'Zzz'),
    /no family for prop zzz-unknown-thing/);
  assert.ok(RULES.length > 100);
});

test('every prop builds inside its budget at its real-world size', async () => {
  const bad = [];
  for (const item of MARKETING_PROPS) {
    const b = await buildItem(item);
    bad.push(...b.problems);
  }
  assert.deepEqual(bad, []);
});

test('the longest side of every prop is within half and double its size',
  () => {
    for (const s of SPECS) {
      const b = new THREE.Box3().setFromObject(buildProp(s))
        .getSize(new THREE.Vector3());
      const want = Math.max(s.w, s.d, s.h);
      const got = Math.max(b.x, b.y, b.z);
      assert.ok(got / want > 0.5 && got / want < 2,
        `${s.id}: built ${got.toFixed(2)} m, row ${want} m`);
    }
  });

test('a prop built twice gives the same file (seeded, no clock)', async () => {
  const item = MARKETING_PROPS.find((p) => p.id === 'wooden-crate-01');
  const a = await buildItem(item);
  const b = await buildItem(item);
  assert.equal(sha256(a.glb), sha256(b.glb));
});

test('a wood prop carries colour, metal-rough and normal maps', async () => {
  const item = MARKETING_PROPS.find((p) => p.id === 'wooden-crate-01');
  const { glb } = await buildItem(item);
  const jl = glb.readUInt32LE(12);
  const j = JSON.parse(glb.subarray(20, 20 + jl).toString());
  const m = j.materials.find((x) => x.pbrMetallicRoughness
    .baseColorTexture);
  assert.ok(m, 'a material has a colour map');
  assert.ok(m.normalTexture && m.pbrMetallicRoughness
    .metallicRoughnessTexture);
});

test('the filed catalogue lists every prop, with files hashed', () => {
  const items = cat();
  assert.deepEqual(items.map((i) => i.id).sort(), [...ids].sort());
  const s = sums();
  for (const i of items) {
    assert.match(s[i.id].glb, /^[0-9a-f]{64}$/, i.id);
    assert.match(s[i.id].fbx ?? '', /^[0-9a-f]{64}$/, `${i.id} fbx`);
    assert.match(s[i.id].blend ?? '', /^[0-9a-f]{64}$/, `${i.id} blend`);
    assert.ok(fs.existsSync(path.join(MARKETING_PROPS_DIR, i.cover)),
      `${i.id} cover`);
    for (const f of ['LICENCE.txt', 'README.md']) {
      assert.ok(fs.existsSync(path.join(MARKETING_PROPS_DIR, 'items', i.id,
        f)), `${i.id} ${f}`);
    }
  }
});

test('the filed glb hash is what the code builds today (sample)', async () => {
  const s = sums();
  for (const id of ['oak-barrel', 'sofa-02', 'rock-07', 'pipe-wrench']) {
    const b = await buildItem(MARKETING_PROPS.find((p) => p.id === id));
    assert.equal(sha256(b.glb), s[id].glb, `${id}: run catalogue again`);
  }
});

test('a sheet of one picture asks for no grid; a sheet size of none is '
  + 'refused', () => {
  assert.ok(!sheetArgs(['a.jpg'], 1, 300, 'o.jpg')
    .includes('-filter_complex'));
  assert.match(sheetArgs(['a.jpg', 'b.jpg'], 2, 300, 'o.jpg').join(' '),
    /xstack=inputs=2:layout=0_0\|300_0/);
  assert.equal(sheetSize('6'), 6);
  for (const w of ['0', undefined, 'x', '1.5']) {
    assert.throws(() => sheetSize(w), /how many/);
  }
});
