// No agent can place an object drawn in code (5ad, 4sf, 4tn). Every
// door an agent picks from is read here, and each has a planted fault.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { tsImport } from 'tsx/esm/api';
import { assemble, placeable } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';
import { bundleInputs, runtimeSource } from './lib/web-bundle.mjs';
import { DRAWN_BLOCKS, DRAWN_VALUES, LAND_WORLDS, drawnFaults, shapeHits }
  from './lib/drawn-objects.mjs';
import { SCENES, SCENE_WORLD } from './lib/site-build/design.mjs';
import { loadPicker } from './lib/pick-catalogues.mjs';
import { catalogueSummary, motionRefusal } from './lib/social-motion.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const rel = (f) => path.relative(ROOT, f).replaceAll('\\', '/');
const ts = (f) => tsImport(path.join(ROOT, f), import.meta.url);
const WHY = /objects are never drawn in code/;

// Shape words that draw nothing a page gets: the class table of
// three.js, the outline round a part of the client's own model, the sky
// dome and its cloud puffs, and code kept for pieces and worlds that
// are refused by name (checked below).
const HELD = new Set(['packages/site-runtime/src/three-kit.ts',
  'packages/site-runtime/src/web-b/explode/hover.ts',
  'packages/site-shaders/src/fx-blob.ts',
  'packages/site-shaders/src/fx-star.ts',
  ...['base', 'sky', 'reflect', 'abstract', 'arcade', 'interior', 'sets',
    'skyline', 'studio'].map((n) => `packages/env-scenes/src/${n}.ts`)]);

const shaped = (files) => files.filter((f) => !HELD.has(rel(f))
  && shapeHits(fs.readFileSync(f, 'utf8')).length).map(rel);

test('no block an agent can pick builds a thing from shapes', async () => {
  for (const d of placeable()) {
    const files = await bundleInputs(runtimeSource([d.id]));
    assert.deepEqual(shaped(files), [], d.id);
  }
});

test('planted: a block that builds a shape is found', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drawn-'));
  const f = path.join(dir, 'cup.ts');
  fs.writeFileSync(f, 'export const cup = () => new '
    + 'THREE.CylinderGeometry(1, 1, 2);\ndeclare const THREE: any;\n');
  const files = await bundleInputs(
    `import { cup } from "${f}";\nconsole.log(cup());\n`);
  assert.equal(shaped(files).length, 1);
  assert.deepEqual(shapeHits('float d = sdBox(p, b);'), ['sdBox(']);
});

test('the withdrawn blocks and values are not offered', () => {
  const offered = placeable();
  for (const id of Object.keys(DRAWN_BLOCKS)) {
    assert.ok(!offered.some((d) => d.id === id), id);
    assert.ok(catalogue().has(id), `${id} stays in the catalogue`);
  }
  for (const [id, rule] of Object.entries(DRAWN_VALUES)) {
    const list = offered.find((d) => d.id === id).props.properties;
    const bad = list[rule.prop].enum.filter((v) => v in rule.values);
    assert.deepEqual(bad, [], id);
    assert.ok(!(list[rule.prop].default in rule.values), id);
  }
  const stack = offered.find((d) => d.id === 'layer-stack').props
    .properties.layers.items.properties;
  assert.deepEqual(stack.scene.enum, ['env-scene']);
  const world = offered.find((d) => d.id === 'env-scene').props.properties;
  assert.deepEqual(world.family.enum, LAND_WORLDS);
  assert.deepEqual(stack.family.enum, LAND_WORLDS);
});

const mount = (id, props, inner = '<p>x</p>') => `<html><head></head>`
  + `<body><div data-mf-block="${id}" data-mf-props='${
    JSON.stringify(props)}'>${inner}</div></body></html>`;

const named = [...Object.keys(DRAWN_BLOCKS).map((id) => [id, {}]),
  ...Object.entries(DRAWN_VALUES).flatMap(([id, r]) => Object.keys(r.values)
    .map((v) => [id, { [r.prop]: v }])),
  ['fx-piece', { name: 'tunnel' }],
  ['layer-stack', { layers: [{ id: 'a', kind: 'scene' }] }],
  ['layer-stack', { layers: [{ id: 'a', kind: 'scene', scene: 'env-scene',
    family: 'fort' }] }],
  ['particle-form', { path: 'M0 0L9 9' }]];

test('the assembler refuses each by name, in plain words', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drawn-'));
  for (const [id, props] of named) {
    const r = await assemble(mount(id, props), { dir, files: [] });
    assert.equal(r.ok, false, id);
    assert.match(r.faults.join(' '), WHY, `${id} ${JSON.stringify(props)}`);
    assert.ok(r.faults[0].startsWith(`${id}:`), r.faults[0]);
  }
});

test('the client\'s own pictures and mark still pass', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drawn-'));
  fs.writeFileSync(path.join(dir, 'mark.svg'), '<path d="M0 0L9 9"/>');
  const ok = [{ id: 'fx-piece', propsText: '{"name":"tunnel"}',
    inner: '<img src="a.jpg">' }, { id: 'particle-form', inner: '',
    propsText: '{"path":"M0 0L9 9"}' }];
  const land = [{ id: 'env-scene', propsText: '{"family":"dunes"}',
    inner: '' }, { id: 'layer-stack', inner: '', propsText: '{"layers":'
    + '[{"id":"a","kind":"scene","scene":"env-scene"}]}' }];
  assert.deepEqual(drawnFaults([...ok, ...land],
    { dir, files: ['mark.svg'] }), []);
});

test('the design step and the pickers offer no drawn world', async () => {
  const shut = Object.keys(DRAWN_VALUES['env-scene'].values);
  assert.ok(SCENES.includes('env-scene'));
  assert.ok(!shut.includes(SCENE_WORLD), SCENE_WORLD);
  const pick = await loadPicker();
  const m = await ts('packages/env-scenes/src/catalogue.ts');
  assert.ok(m.pick().some((e) => e.id === 'world.fort'), 'planted');
  assert.ok(pick.registeredKinds().includes('scene'));
  const rows = pick.pickForConcept({});
  const ids = rows.picks.scene.map((e) => e.id);
  assert.ok(ids.includes('world.dunes'));
  for (const w of shut) assert.ok(!ids.includes(`world.${w}`), w);
});

test('the film writer is not offered a drawn thing', async () => {
  const list = await catalogueSummary();
  for (const id of ['puppet', 'puppet-figure', 'geo-globe']) {
    assert.ok(!list.includes(`- ${id}:`), id);
  }
  const refused = [['made', 'puppet-figure', {}], ['puppet', 'puppet', {}],
    ['geo', 'geo-globe', {}], ['made', 'scene-3d', { subject: 'bottle' }]];
  for (const [family, component, props] of refused) {
    const r = await motionRefusal({ family, component, props });
    assert.match(r.join(' '), WHY, component);
  }
});

test('the studio routes refuse drawn things', async () => {
  const s = await ts('packages/studio/src/drawn.ts');
  assert.equal(s.drawnRefusals({ tracks: [{ clips: [{ component:
    'puppet', props: {} }] }] }).length, 1);
  assert.ok(s.drawnSource('new THREE.TorusGeometry(1)'));
  assert.equal(s.drawnSource('new THREE.PlaneGeometry(1, 1)'), null);
  for (const route of ['route-composition', 'route-scene', 'route-shot']) {
    const code = fs.readFileSync(path.join(ROOT,
      `packages/media-studio/src/${route}.ts`), 'utf8');
    assert.match(code, /marketingStudioDrawn|shapedObjects\(shot\)/, route);
  }
});

test('the other makers refuse: templates, shaders, starters', async () => {
  const tower = await ts('packages/edit/src/blender-tpl-tower.ts');
  const gems = await ts('packages/edit/src/blender-tpl-gems.ts');
  const size = { width: 1080, height: 1920, fps: 25, out: 'o', report: 'r',
    seconds: 8 };
  assert.equal(tower.towerJob({ ...size, titlePng: 't' }).ok, false);
  assert.equal(gems.gemsJob({ ...size, stones: 5 }).ok, false);
  const author = await ts('packages/shader-author/src/check.ts');
  const out = author.checkPasses([{ name: 'a',
    body: 'vec3 shade(vec2 p){return vec3(sdBox(p));}' }], []);
  assert.match(out[0].message, WHY);
});

/** Lines of a guide that still offer something withdrawn. */
const OFFERS = new RegExp([
  String.raw`^- (?:${Object.keys(DRAWN_BLOCKS).join('|')}):`,
  String.raw`^- \[(?:puppet|puppet-figure|geo-globe)\]`,
  String.raw`templates/(?:blender-products|cap-physics|cap-perf|spatial)`
    + String.raw`-starter/?\x60? \(?(?:seed|copy)`,
  String.raw`[Ss]eed\x60? (?:it|the project|\x60templates/(?:blender|spatial))`
    + String.raw`(?![\s\S]*refused)`,
].join('|'), 'm');

const guides = () => ['skills/web-blocks/placeable.md',
  'skills/studio-catalogue/SKILL.md',
  'skills/studio-catalogue/reel-summary.md'].map((f) => path.join(ROOT, f));
const CORRECTED = ['cap-blender-model', 'cap-blender-export', 'art-ordering',
  'spatial-starter', 'cap-physics', 'cap-perf', 'cap-depth', 'study-set-3d',
  '3d-object-craft'].map((n) => `skills/web-developer/library/craft/${n}.md`)
  .concat('skills/blender/SKILL.md');

test('no guide offers a withdrawn thing, and each says so', () => {
  for (const f of guides()) {
    assert.doesNotMatch(fs.readFileSync(f, 'utf8'), OFFERS, rel(f));
  }
  for (const f of CORRECTED) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.match(text, /Objects are never drawn in code/, f);
  }
  assert.match('- sdf-solid: a solid', OFFERS);
  assert.match('- [puppet](puppet.md#puppet): a figure', OFFERS);
});
