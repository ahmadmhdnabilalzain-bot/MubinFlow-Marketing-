// The web developer's recipes and starters teach no drawn picture, no
// rows of equal cards and no assumed language (5bc, 4sd). A planted
// old line must be caught.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const W = new URL('../skills/web-developer/', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, W), 'utf8');

/** What no recipe may say, by page. */
const BANNED = {
  'library/craft/cap-micro.md': /canvas of ticks|tick field on a canvas/i,
  'library/craft/cap-aiux.md': /sine wave/i,
  'library/craft/3d-showcase-patterns.md':
    /wire ?frame.*new \w*Geometry|meridians|Light field on the canvas/i,
  'library/craft/3d-product-screens.md': /new Mesh\(roundedPlane/,
  'library/craft/cap-a11y.md': /`lang="en-GB"`/,
  'library/craft/index.md': /wire sphere/i,
};
const faults = (name, text) => BANNED[name].test(text) ? [name] : [];

test('no recipe teaches a drawn picture or assumes English', () => {
  assert.deepEqual(Object.keys(BANNED).flatMap((f) => faults(f, read(f))),
    []);
});

test('planted: the old lines are caught', () => {
  const planted = {
    'library/craft/3d-showcase-patterns.md': '// 40 meridians + 26',
    'library/craft/3d-product-screens.md': 'new Mesh(roundedPlane(W, H))',
    'library/craft/cap-a11y.md': '- `lang="en-GB"`, one `h1`',
    'library/craft/index.md': 'a wire sphere, frosted panels',
  };
  for (const [f, text] of Object.entries(planted)) {
    assert.deepEqual(faults(f, text), [f]);
  }
});

test('the physics starter is an uneven grid, not equal cards', () => {
  const css = read('templates/cap-physics-starter/src/cards.css');
  assert.match(css, /li:first-child[^{]*\{ grid-column: 1 \/ -1; \}/);
});

test('the gpgpu recipe says it is refused for client work', () => {
  assert.match(read('library/craft/cap-gpgpu.md'),
    /Refused for client work/);
});

const SKILLS = new URL('../skills/', import.meta.url);
const skill = (f) => fs.readFileSync(new URL(f, SKILLS), 'utf8');

test('film and design pages give code no drawn background', () => {
  assert.doesNotMatch(skill('film-producer/examples/tharwa-production-'
    + 'plan.md'), /calendar grid: drawn/);
  assert.match(skill('film-producer/playbooks/write-the-production-'
    + 'plan.md'), /never a drawn/);
  assert.match(skill('film-editor/frameworks/code-rendered-video.md'),
    /never drawn by code/);
  assert.match(skill('graphic-designer/library/f1/geometric-pattern.md'),
    /Not for client work/);
});

test('no page offers a money cap before launch', () => {
  assert.doesNotMatch(read('library/craft/gpu-studio.md'),
    /money\s+and attempt limits/);
});

test('no seed for the writer names a layout family', async () => {
  const { winnersOf, seedLines } = await import('./lib/social-winners.mjs');
  const { liveOrders } = await import('./lib/social-design-orders.mjs');
  const rows = liveOrders.a.performance;
  const got = await winnersOf(rows);
  const said = JSON.stringify([got.lifts, got.seeds, seedLines(got)]);
  assert.doesNotMatch(said, /family|poster|hearth/);
  assert.match(JSON.stringify(rows), /poster/);
});

test('no order brief asks for a layout family by name', async () => {
  const { liveOrders } = await import('./lib/social-design-orders.mjs');
  assert.ok(Object.keys(liveOrders).length > 1);
  for (const o of Object.values(liveOrders)) {
    assert.doesNotMatch(o.brief.goals, /keepsake photo-card|\bfamily\b/);
  }
});

// the owner's ruling (5cg): grain is 2 to 3 per cent and still
const GRAIN = ['cap-camera-starter/src/chrome.css',
  'cap-gpgpu-starter/src/style.css', 'cap-physics-starter/src/style.css',
  'cap-scrollseq-starter/src/style.css', 'domgl-starter/src/style.css',
  'cap-transitions-starter/src/style.css', 'micro-starter/src/base.css',
  'kinetic-starter/src/css/base.css'];

test('starter grain is faint and still', () => {
  const bad = GRAIN.filter((f) => {
    const css = read(`templates/${f}`);
    return !/opacity: 0?\.03;/.test(css) || /animation: grain/.test(css);
  });
  assert.deepEqual(bad, []);
  assert.doesNotMatch(read('templates/spatial-starter/src/post/Post.tsx'),
    /<Noise/);
  assert.doesNotMatch(read('templates/imagery-starter/src/looks.js'),
    /grain: 0\.(0[4-9]|[1-9])/);
});

test('a trend post goes to the designer and may name no family', async () => {
  const { usesLayout } = await import('./lib/social-layout.mjs');
  const { leftToDesigner } = await import('./lib/social-layout-seam.mjs');
  const { designFaults } = await import('./lib/social-design-spec.mjs');
  const copy = { en: { headline: 'Me after one karak' } };
  const trend = { format: 'caption', reply: { en: 'Just one more' } };
  const w = { kind: 'post', design: { copy, trend } };
  assert.equal(usesLayout(w), true);
  const left = leftToDesigner(w).design;
  assert.equal(left.trend, undefined);
  assert.equal(left.copy.en.body, 'Just one more');
  const said = await designFaults({ copy, trend, family: 'poster' },
    { languages: ['en'] });
  assert.match(said.join(), /trend post names no family/);
  assert.match(said.join(), /family "poster"/);
});

// reading of the generated web blocks, each a planted case
test('water, particle cursors, page variables and a made pad are '
  + 'refused', async () => {
  const { drawnFaults, DRAWN_BLOCKS } = await import(
    './lib/drawn-objects.mjs');
  const { UNPLACEABLE } = await import('./lib/web-runtime/registry.mjs');
  assert.ok(DRAWN_BLOCKS['shader-ripples']);
  assert.ok(UNPLACEABLE['scene-variables']);
  for (const cursor of ['ghost', 'silky', 'rope', 'squish',
    'magnet-lines', 'aero-arrow', 'custom-pointer']) {
    const said = drawnFaults([{ id: 'cursor-piece', inner: '',
      propsText: JSON.stringify({ cursor }) }]);
    assert.match(said.join(), /never drawn in code/, cursor);
  }
  const { audioBuild } = await import('./lib/web-reach-audio.mjs');
  const bed = await audioBuild({ bed: 'pad', cues: [] }, '', {});
  assert.match(bed.faults.join(), /no sound is made by code/);
});

test('cards are never a row of equal boxes: one leads', () => {
  const read2 = (f) => fs.readFileSync(new URL(
    `./lib/web-runtime/section/${f}`, import.meta.url), 'utf8');
  assert.doesNotMatch(read2('offer.ts'), /auto-fit|auto-fill/);
  assert.match(read2('offer.ts'), /\[data-plan\]:first-child\{\$\{lead/);
  assert.match(read2('offer.ts'), /figure:first-of-type\{\$\{lead/);
  assert.match(read2('rail.ts'), />:first-child\{flex-basis/);
});
