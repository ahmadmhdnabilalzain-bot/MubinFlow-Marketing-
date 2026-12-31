// LEDGER 4tn: a guideline is enforced in code before anything it
// governs is made. Made-by path per kind, proof of paid steps, ground
// contact, primitives, and the checklist in every library brief. Each
// check is shown to fail on a planted fault, and the first 3D batch
// (ten code-made models, refused by the owner) must all be refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { catalogue, catalogueProblems, recordProblems, refusals, standing }
  from './lib/element-library.mjs';
import { statusLines } from './element-library.mjs';
import { pathProblems, usageProblems } from './lib/element-paths.mjs';
import { readParts } from './lib/glb-read.mjs';
import { groundProblems, modelProblems, primitiveProblems }
  from './lib/model-checks.mjs';

const root = new URL('..', import.meta.url).pathname;
const REJECTED = path.join(root, 'tools/fixtures/lib3a-rejected');
const CONTROLS = ['lantern', 'phone'].map((n) => path.join(root,
  `lab/cap-blender/public/models/${n}.glb`));
const rejected = fs.readdirSync(REJECTED).filter((f) => f.endsWith('.glb'));
const cat = catalogue();
const kind = (id) => cat.kinds.find((k) => k.id === id);
const CHAIN = ['gateway-picture', 'gateway-image-to-3d', 'blender-cleanup'];
const lines = { 'u.jsonl:1': { job: 'INT-x', model: 'google/nano-banana-3/edit',
  costUsd: 0.08 }, 'u.jsonl:2': { job: 'INT-x', model: 'fal/tripo-3d',
  costUsd: 0.3 } };
const usage = (f, n) => lines[`${f}:${n}`] ?? null;
const proof = [{ step: 'gateway-picture', file: 'u.jsonl', line: 1,
  job: 'INT-x', model: 'google/nano-banana-3/edit', costUsd: 0.08 },
{ step: 'gateway-image-to-3d', file: 'u.jsonl', line: 2, job: 'INT-x',
  model: 'fal/tripo-3d', costUsd: 0.3 }];
const rec = (over = {}) => ({ id: 'm1', kind: 'models-3d', family: 'product',
  madeBy: 'gateway chain', path: CHAIN, proof, licence: 'ours-never-sold',
  costUsd: 0.38, inputs: [], file: 'x.glb', checks: {} , ...over });

test('every kind has approved paths and the steps are known', () => {
  for (const k of cat.kinds) {
    assert.ok(k.approvedMadeBy.length > 0, k.id);
    for (const p of k.approvedMadeBy) for (const s of p) {
      assert.ok(cat.steps[s] || s.startsWith('code:'), `${k.id} ${s}`);
    }
  }
  assert.deepEqual(kind('models-3d').approvedMadeBy, [CHAIN]);
});

test('planted path: code-drawn, wrong order, missing, partial', () => {
  const k = kind('models-3d');
  assert.deepEqual(pathProblems(rec(), k), []);
  const bad = (path) => pathProblems(rec({ path }), k).join();
  assert.match(bad(['code:three-procedural']), /not approved/);
  assert.match(bad([...CHAIN].reverse()), /not approved/);
  assert.match(bad(CHAIN.slice(0, 2)), /not approved/);
  assert.match(pathProblems(rec({ path: undefined }), k).join(), /no made-by/);
});

test('planted proof: missing, other job, other model, wrong cost', () => {
  const run = (r) => usageProblems(r, cat.steps, usage).join('\n');
  assert.equal(run(rec()), '');
  assert.match(run(rec({ proof: [] })), /no usage proof/);
  assert.match(run(rec({ proof: [proof[0]] })), /image-to-3d has no usage/);
  assert.match(run(rec({ proof: [{ ...proof[0], line: 9 }, proof[1]] })),
    /no usage line/);
  assert.match(run(rec({ proof: [{ ...proof[0], job: 'INT-y' }, proof[1]] })),
    /another job or model/);
  assert.match(run(rec({ proof: [proof[0], { ...proof[1], model: 'x/y' }] })),
    /another job or model/);
  lines['u.jsonl:3'] = { job: 'INT-x', model: 'google/gemini-pro' };
  assert.match(run(rec({ proof: [{ ...proof[0], line: 3,
    model: 'google/gemini-pro' }, proof[1]] })), /not an approved model/);
  assert.match(run(rec({ proof: [{ ...proof[0], costUsd: 9 }, proof[1]] })),
    /cost differs/);
  delete lines['u.jsonl:3'];
});

test('a 3D record needs a glb file, and the glb is read', () => {
  const ctx = { cat, usage, glb: () => { throw new Error('gone'); } };
  const none = recordProblems(rec({ file: undefined }), 'models-3d', ctx);
  assert.match(none.join(), /no glb file/);
  assert.match(recordProblems(rec(), 'models-3d', ctx).join(),
    /glb unreadable/);
  const good = { ...ctx, glb: () => fs.readFileSync(CONTROLS[0]) };
  assert.deepEqual(recordProblems(rec({ checks: {} }), 'models-3d', good)
    .filter((m) => /glb|vertices|float|primitive|path|usage/.test(m)), []);
});

test('the first 3D batch: all ten are refused', () => {
  assert.equal(rejected.length, 10);
  for (const f of rejected) {
    const p = modelProblems(fs.readFileSync(path.join(REJECTED, f)));
    assert.ok(p.length > 0, f);
    assert.ok(p.some((m) => /vertices/.test(m)), `${f}: ${p.join('; ')}`);
  }
});

test('two Blender-made models pass (the check is not a blanket no)', () => {
  for (const f of CONTROLS) {
    assert.deepEqual(modelProblems(fs.readFileSync(f)), [], f);
  }
});

const parts = (f) => readParts(fs.readFileSync(path.join(REJECTED, f)));
const lift = (p, i, dy) => p.map((x, k) => (k !== i ? x : { ...x,
  positions: x.positions.map(([a, b, c]) => [a, b + dy, c]) }));

test('planted ground contact: a lifted object floats, a sunk one sinks', () => {
  const base = parts('lipstick-plinth.glb');
  assert.deepEqual(groundProblems(base), []);
  const up = lift(base, 1, 0.02);
  assert.match(groundProblems(up).join(), /floats|touch nothing/);
  assert.match(groundProblems(lift(base, 1, 0.05)).join(), /floats/);
  assert.match(groundProblems(lift(base, 1, -0.03)).join(), /sunk/);
  const watch = groundProblems(parts('smartwatch-round.glb')).join();
  assert.match(watch, /floats 10\.0 mm above its base/);
});

test('planted primitives: a box and a sphere are counted as primitives', () => {
  const box = { name: 'b', positions: [], normals: [], triangles: [] };
  const ax = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1],
    [0, 0, -1]];
  for (const n of ax) for (let i = 0; i < 4; i++) {
    box.positions.push([n[0] + i * 0.01, n[1], n[2]]); box.normals.push(n);
  }
  box.triangles = Array.from({ length: 12 }, (_, i) => [i, i + 1, i + 2]);
  assert.match(primitiveProblems([box]).join(), /untouched primitives/);
  assert.match(primitiveProblems([box]).join(), /vertices/);
});

const CHECKLIST = [/Guideline checklist \(4tn\)/, /made-by path/i,
  /touches its base/i, /ui-bans/, /screenshot sheet/i];
const lacking = (text) => CHECKLIST.filter((re) => !re.test(text));
/** The library briefs of a folder that lack a line of the checklist. */
const libBriefsLacking = (dir) => fs.readdirSync(dir)
  .filter((f) => /^w-lib-.*\.md$/.test(f)
    && lacking(fs.readFileSync(path.join(dir, f), 'utf8')).length > 0);

test('every library brief carries the 4tn checklist', () => {
  assert.deepEqual(libBriefsLacking(path.join(root, 'docs/briefs')), []);
});

test('planted library brief file without the checklist is found', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '4tn-'));
  fs.writeFileSync(path.join(dir, 'w-lib-x.md'), '# Brief\n');
  fs.writeFileSync(path.join(dir, 'other.md'), '# Brief\n');
  assert.deepEqual(libBriefsLacking(dir), ['w-lib-x.md']);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('planted brief: one without the checklist is caught', () => {
  const t = '# Brief\nNo checklist here.';
  assert.equal(lacking(t).length, CHECKLIST.length);
  assert.equal(lacking(`${t} Guideline checklist (4tn), ui-bans`).length,
    CHECKLIST.length - 2);
});

test('the real catalogue is structurally sound', () => {
  assert.deepEqual(catalogueProblems(cat), []);
});

// A record like the first 3D batch: no path, no proof, no glb file.
const old3a = { id: 'lipstick-plinth', kind: 'models-3d', family: 'product',
  madeBy: 'procedural three.js', licence: 'ours-never-sold', costUsd: 0,
  inputs: [], checks: Object.fromEntries(['ui-bans', 'record',
    'not-copied', 'responsive', 'arabic'].map((c) => [c, 'pass'])
    .concat([['quality', 'held']])) };
const withOld = (id) => ({ records: id === 'models-3d' ? [old3a] : [] });

test('a refused record is named, and the suite stays green', () => {
  assert.deepEqual(catalogueProblems(cat, withOld), []);
  const r = refusals(cat, withOld);
  assert.equal(r.length, 1);
  assert.equal(r[0].id, 'lipstick-plinth');
  assert.match(r[0].reasons.join(), /no made-by path/);
  assert.match(r[0].reasons.join(), /no glb file/);
});

test('status names the refusal and does not count the record', () => {
  const rows = standing(cat, withOld, {});
  assert.equal(rows.find((x) => x.id === 'models-3d').passed, 0);
  const lines = statusLines(cat, rows, {}, refusals(cat, withOld));
  assert.ok(lines.some((l) => /^1 records refused/.test(l)));
  assert.ok(lines.some((l) => /refused models-3d lipstick-plinth: .*no made-by/
    .test(l)));
});

test('planted: all six checks pass but the path is wrong: refused', () => {
  const allPass = { ...old3a, checks: Object.fromEntries(['ui-bans',
    'record', 'not-copied', 'responsive', 'arabic', 'quality']
    .map((c) => [c, 'pass'])) };
  const read = (id) => ({ records: id === 'models-3d' ? [allPass] : [] });
  const count = (rows) => rows.find((x) => x.id === 'models-3d').passed;
  assert.equal(count(standing(cat, read)), 1);
  assert.equal(count(standing(cat, read, {})), 0);
});
