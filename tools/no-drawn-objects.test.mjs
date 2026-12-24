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
import { DRAWN_BLOCKS, DRAWN_VALUES, LAND_WORLDS, drawnFaults,
  shapeHits }
  from './lib/drawn-objects.mjs';
import { SCENES } from './lib/site-build/design.mjs';
import { loadPicker } from './lib/pick-catalogues.mjs';
import { catalogueSummary, motionRefusal } from './lib/social-motion.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const rel = (f) => path.relative(ROOT, f).replaceAll('\\', '/');
const ts = (f) => tsImport(path.join(ROOT, f), import.meta.url);
const WHY = /objects are never drawn in code/;

// Shape words that draw nothing a page gets: the class table of
// three.js, the outline round a part of the client's own model, the sky
// dome and its cloud puffs, and code kept for pieces and worlds that
// are refused by name (checked below). Each file may hold exactly what
// it holds now: one more shape in it fails.
const E = 'packages/env-scenes/src/';
const HELD = {
  'packages/site-runtime/src/three-kit.ts': null,
  'packages/site-runtime/src/web-b/explode/hover.ts': null,
  'packages/site-shaders/src/fx-blob.ts': null,
  'packages/site-shaders/src/fx-star.ts': null,
  [`${E}base.ts`]: null, [`${E}sky.ts`]: null, [`${E}reflect.ts`]: null,
  [`${E}abstract.ts`]: null, [`${E}arcade.ts`]: null,
  [`${E}interior.ts`]: null, [`${E}sets.ts`]: null,
  [`${E}skyline.ts`]: null, [`${E}studio.ts`]: null,
};
const counts = JSON.parse(fs.readFileSync(path.join(ROOT,
  'tools/lib/held-shapes.json'), 'utf8'));

const over = (name, hits) => (Object.hasOwn(HELD, name)
  ? hits.length > (counts[name] ?? 0) : hits.length > 0);
const shaped = (files) => files.filter((f) =>
  over(rel(f), shapeHits(fs.readFileSync(f, 'utf8')))).map(rel);

test('no block an agent can pick builds a thing from shapes', async () => {
  // 79 are left once the drawn blocks are refused (not an empty loop)
  // live-cursors is refused since: no relay on a built site
  assert.ok(placeable().length >= 76);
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
  const sky = `${E}sky.ts`;
  assert.equal(over(sky, Array(counts[sky] ?? 0).fill('x')), false);
  assert.equal(over(sky, Array((counts[sky] ?? 0) + 1).fill('x')), true);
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
  // the landscape block and scene layers are drawn worlds (5bc)
  assert.deepEqual(LAND_WORLDS, []);
  assert.ok(!offered.some((d) => d.id === 'env-scene'));
});

const mount = (id, props, inner = '<p>x</p>') => `<html><head></head>`
  + `<body><div data-mf-block="${id}" data-mf-props='${
    JSON.stringify(props)}'>${inner}</div></body></html>`;

const named = [...Object.keys(DRAWN_BLOCKS).map((id) => [id, {}]),
  ...Object.entries(DRAWN_VALUES).flatMap(([id, r]) => Object.keys(r.values)
    .map((v) => [id, { [r.prop]: v }])),
  ['fx-piece', { name: 'tunnel' }],
  ['shader-ripples', { shader: 'pond-rings' }],
  ['layer-stack', { layers: [{ id: 'a', kind: 'scene' }] }],
  ['layer-stack', { layers: [{ id: 'a', kind: 'scene', scene: 'env-scene',
    family: 'sky' }] }],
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

test('the client\'s own pictures and mark still pass, a drawn world '
  + 'does not', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drawn-'));
  fs.writeFileSync(path.join(dir, 'mark.svg'), '<path d="M0 0L9 9"/>');
  const ok = [{ id: 'fx-piece', propsText: '{"name":"tunnel"}',
    inner: '<img src="a.jpg">' }, { id: 'distort-feedback',
    inner: '<img src="a.jpg">', propsText: '{}' }];
  assert.deepEqual(drawnFaults(ok, { dir, files: ['mark.svg', 'a.jpg'] }),
    []);
  // an effect over a picture that is not the order's are over nothing real
  assert.equal(drawnFaults([ok[1]], { dir, files: [] }).length, 1);
  // particles draw the picture, a word of the brand's included
  assert.match(drawnFaults([{ id: 'particle-form', inner: '',
    propsText: '{"word":"Dubai"}' }], { dir, files: [] }).join(),
  /particle-form: refused.*in code/);
  const land = [{ id: 'env-scene', propsText: '{"family":"dunes"}',
    inner: '' }, { id: 'layer-stack', inner: '', propsText: '{"layers":'
    + '[{"id":"a","kind":"scene","scene":"env-scene"}]}' }];
  const faults = drawnFaults(land, { dir, files: [] });
  assert.match(faults.join(' '), /env-scene: refused/);
  assert.match(faults.join(' '), /layer-stack: .*world drawn in code/);
});

test('the design step and the pickers offer no drawn world', async () => {
  assert.deepEqual(SCENES, ['picture', 'none']);
  const pick = await loadPicker();
  const m = await ts('packages/env-scenes/src/catalogue.ts');
  assert.ok(m.pick().some((e) => e.id === 'world.fort'), 'planted');
  assert.ok(!pick.registeredKinds().includes('scene'));
  assert.ok(!pick.registeredKinds().includes('look'));
  const rows = pick.pickForConcept({});
  assert.equal(rows.picks.scene, undefined);
  assert.equal(rows.picks.look, undefined);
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

test('every film road refuses through the one validator', async () => {
  const s = await ts('packages/studio/src/index.ts');
  const film = { canvas: { width: 1080, height: 1920, fps: 30, frames: 60 },
    safe: { top: 100, bottom: 100, left: 50, right: 50 },
    fonts: [{ id: 'plex', lang: 'en', weight: 400,
      file: 'assets/fonts/IBMPlexSans-Regular.woff2' }],
    sources: [], cues: [], tracks: [{ id: 't', clips: [] }] };
  for (const [component, props] of [['puppet', {}], ['geo-route', {}],
    ['geo-globe', {}], ['puppet-figure', {}],
    ['scene-3d', { subject: 'bottle' }]]) {
    film.tracks[0].clips = [{ id: 'c', component, from: 0, to: 59, props }];
    const v = s.marketingStudioValidate(film);
    assert.equal(v.ok, false, component);
    assert.match(v.refusals.map((r) => r.message).join(' '), WHY);
  }
});

test('agent code is refused at each door that makes a file', async () => {
  const { codeFaults } = await import('./lib/code-look.mjs');
  const bad = [['a.html', '<svg><circle r="9"/></svg>'],
    ['a.css', 'a{background:url("data:image/svg+xml,<svg/>")}'],
    ['b.html', '<object type="image/svg+xml" data="cup.x"></object>'],
    ['c.js', "c.getContext('2d').arc(0, 0, 9, 0, 6)"],
    ['d.js', "import * as T from 'three';\nnew T['Sph' + 'ere'](1)"],
    ['e.jsx', "import { Sphere } from '@react-three/drei';\n<Sphere/>"],
    ['f.js', "const T = await import('three');"],
    ['g.js', "export * as T from 'three';"]];
  for (const [p, text] of bad) {
    assert.ok(codeFaults([{ path: p, text }]).length, p);
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drawn-'));
  const r = await assemble('<html><head></head><body><svg><path d="M0 0"/>'
    + '</svg></body></html>', { dir, files: [] });
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /inline SVG/);
  const look = await ts('packages/studio/src/scenes/look.ts');
  fs.writeFileSync(path.join(dir, 'index.html'), '<script>'
    + "c.getContext('2d')</script>");
  assert.match(look.lookAtScene(dir)[0].message, /2D canvas/);
});

test('shaders: solids refused, the flat rounded mask passes', async () => {
  const { shaderFaults } = await import('./lib/shader-look.mjs');
  for (const body of ['float d = sdbottle(p);', 'vec3 p; float d = '
    + 'length(p) - 0.5;', 'float z = sqrt(1.0 - dot(p, p));']) {
    assert.ok(shaderFaults(body).length, body);
  }
  assert.deepEqual(shaderFaults('vec2 p; float m = length(max(abs(p) - b, '
    + '0.0)) - r;'), []);
});

test('bad block data is refused in words, never a crash', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drawn-'));
  for (const props of [null, { layers: {} }, { layers: 'x' }, [], 'x']) {
    const r = await assemble(mount('layer-stack', props), { dir, files: [] });
    assert.equal(r.ok, false, JSON.stringify(props));
  }
});

test('every own piece is on the list, and drawn ones are off it', async () => {
  const web = await import('./lib/own-pieces-web.mjs');
  const film = await import('./lib/own-pieces.mjs');
  const reg = await ts('packages/studio/src/registry.ts');
  const cur = await ts('packages/cursor-library/src/cursors/index.ts');
  const unlisted = (ids, ...lists) => ids.filter((id) =>
    !lists.some((l) => Object.hasOwn(l, id)));
  const set = (a) => Object.fromEntries(a.map((x) => [x, 1]));
  assert.deepEqual(unlisted(placeable().map((d) => d.id), web.BLOCK_SHOWS),
    []);
  assert.deepEqual(unlisted(reg.COMPONENT_LIST.map((c) => c.meta.id),
    film.COMPONENT_SHOWS, film.REFUSED_COMPONENTS), []);
  assert.deepEqual(unlisted(cur.MARKETING_CURSORS.map((c) => c.id),
    set(web.KEPT_CURSORS), set(film.DRAWN_CURSORS)), []);
  const starters = fs.readdirSync(path.join(ROOT,
    'skills/web-developer/templates'), { withFileTypes: true })
    .filter((e) => e.isDirectory()).map((e) => e.name);
  assert.deepEqual(unlisted(starters, web.STARTER_SHOWS), []);
  assert.deepEqual(unlisted(['a-new-piece'], web.BLOCK_SHOWS),
    ['a-new-piece']);
});

/** Marks of a drawn thing in a style sheet: a window bar's row of dots,
 * a black device bezel, a picture written as SVG. */
const SHEET_DRAWS = new RegExp('box-shadow:\\s*\\d+px 0 0 [^;}]*,\\s*\\d+px 0 0'
  + '|border:\\s*\\d+px solid #0[0-9a-f]{5}|data:image/svg', 'i');
const sheets = (dir) => fs.readdirSync(path.join(ROOT, dir))
  .filter((f) => f.endsWith('.css')).map((f) => `${dir}/${f}`);

test('every style sheet is listed and draws nothing', async () => {
  const { SHEET_FOLDERS, SHEETS } = await import('./lib/own-pieces-web.mjs');
  const found = SHEET_FOLDERS.flatMap(sheets);
  assert.ok(found.length > 40);
  for (const f of found) {
    assert.ok(SHEETS.includes(path.basename(f)), `${f} is not listed`);
    assert.doesNotMatch(fs.readFileSync(path.join(ROOT, f), 'utf8'),
      SHEET_DRAWS, f);
  }
  const all = fs.globSync('{tools/lib,packages/*/src}/**/*.css',
    { cwd: ROOT }).filter((f) => !/node_modules|packages[\\/]proof-/.test(f));
  assert.deepEqual(all.filter((f) => !found.includes(f
    .replaceAll('\\', '/'))), [], 'a style sheet outside the listed folders');
  assert.match('a{box-shadow:16px 0 0 red,32px 0 0 red}', SHEET_DRAWS);
  assert.match('a{border:9px solid #05070a}', SHEET_DRAWS);
});

test('the site builder draws no slab, edge or window bar', async () => {
  const object = (await import('./lib/site-build/blocks/object.mjs')).default;
  const html = object.html({ title: 't', intro: [], facts: [] },
    { screen: { src: 'a.webp', width: 10, height: 10 }, lang: 'en' });
  assert.match(html, /<img/);
  assert.doesNotMatch(html, /<i\b/);
  const base = fs.readFileSync(path.join(ROOT,
    'tools/lib/site-build/base.css'), 'utf8');
  assert.doesNotMatch(base, /\.device::before/);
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
  assert.match(out[0].message, /no object is drawn in code/);
});

/** Lines of a guide that still offer something withdrawn, or teach
 * drawing a thing in code. Run over every guide in skills/. */
const OFFERS = new RegExp([
  String.raw`^- (?:${Object.keys(DRAWN_BLOCKS).join('|')}):`,
  String.raw`^- \[(?:puppet|puppet-figure|geo-globe|geo-route)\]`,
  String.raw`Draw the frame in (?:code|vector)`,
  String.raw`Code draws it`,
  String.raw`Model each product as code`,
  String.raw`modelled in Blender`,
  String.raw`build the scene from parts`,
  String.raw`rig (?:is built|in code)\b(?! file)`,
  String.raw`(?:Sphere|Box|Cylinder|Cone|Lathe|Torus|TorusKnot|`
    + String.raw`Icosahedron|Octahedron|Dodecahedron|Tetrahedron|Capsule|`
    + String.raw`Tube|RoundedBox|Extrude|Convex|Ring|Circle)`
    + String.raw`(?:Buffer)?Geometry\b`,
  String.raw`primitive_(?:cube|uv_sphere|ico_sphere|cylinder|cone|torus)_add`,
  String.raw`Where this (?:page|study) (?:says|names)[^.]*Blender starter`,
].join('|'), 'm');
// an outside reference of an API's own names, and lists of sources
const NOT_GUIDES = /(^|\/)(sources\.md$|external\/)/;

const guides = () => fs.globSync('skills/**/*.md', { cwd: ROOT })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => !NOT_GUIDES.test(f) && !/node_modules/.test(f));

test('no guide offers or teaches a drawn thing', () => {
  const found = guides().filter((f) =>
    OFFERS.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.deepEqual(found, []);
  assert.match('- sdf-solid: a solid', OFFERS);
  assert.match('- [puppet](puppet.md#puppet): a figure', OFFERS);
  assert.match('1. **Code draws it.** device frames', OFFERS);
  assert.match('new THREE.TorusKnotGeometry(1)', OFFERS);
});
