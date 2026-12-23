// W-GAP-LIB-STYLE (LEDGER 4vy): the new styles, shader looks, scenes and
// feature media slots can each be reached by an order: the page's own
// build step (assemble) accepts the mount, the catalogue lists the block
// with its choices, and a bad choice is refused in words.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { ADAPTERS, PICTURES_IN_MOUNT } from './lib/web-runtime/registry.mjs';
import { catalogue } from './lib/web-mounts.mjs';
import { NEW_SHADER_FAMILIES, REDUCED_PAGES, SCENE_FAMILIES,
  STYLES, mount, page,
  scenePage, shaderPage, storyPage, stylePage as stylePageOf }
  from './lib/gap-lib-style-pages.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gls-'));
const FILES = ['img/a.webp', 'img/b.webp', 'img/c.webp'];
const stylePage = (id) => stylePageOf({ id, name: id, about: 'A style.',
  backdrop: null });
const run = (html, files = FILES) => assemble(html, { dir: tmp(), files });
const said = async (html) => (await run(html)).faults?.join(' | ') ?? '';

test('the catalogue lists the new blocks and their choices', () => {
  const cat = catalogue();
  for (const f of NEW_SHADER_FAMILIES) {
    assert.ok(cat.get(`shader-${f}`), `shader-${f}`);
    assert.ok(ADAPTERS[`shader-${f}`], `adapter ${f}`);
  }
  const scene = cat.get('env-scene').props.properties.family.enum;
  assert.deepEqual(scene, SCENE_FAMILIES);
  assert.deepEqual(scene, ['sky', 'coast', 'dunes', 'terrain']);
  const style = cat.get('style-system').props.properties.style.enum;
  assert.deepEqual(style, STYLES);
  assert.ok(style.length >= 11);
  assert.ok(cat.get('feature-story'));
  assert.ok(PICTURES_IN_MOUNT.includes('feature-story'));
});

test('an order can place every new scene family', async () => {
  for (const f of SCENE_FAMILIES) {
    const r = await run(scenePage(f));
    assert.equal(r.ok, true, `${f}: ${JSON.stringify(r.faults)}`);
    assert.deepEqual(r.blocks, ['env-scene']);
  }
});

test('an order can place a new shader family with a named look',
  async () => {
    const r = await run(shaderPage('particles'));
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    assert.deepEqual(r.blocks, ['shader-particles']);
  });

test('a look the family does not hold is refused in words', async () => {
  const m = mount('shader-lines', { shader: 'contour-flow',
    look: 'ember-rise-dune' }, '<p>Words.</p>');
  assert.match(await said(page('t', m)), /look/);
  const n = mount('shader-lines', { shader: 'nope' }, '<p>Words.</p>');
  assert.match(await said(page('t', n)), /shader/);
});

test('an order can wear any style system, and a wrong one is refused',
  async () => {
    for (const id of [STYLES[0], STYLES.at(-1)]) {
      const r = await run(stylePage(id));
      assert.equal(r.ok, true, `${id}: ${JSON.stringify(r.faults)}`);
      assert.ok(r.blocks.includes('style-system'));
    }
    const bad = mount('style-system', { style: 'neon-grid' }, '<p>x</p>');
    assert.match(await said(page('t', bad)), /style/);
  });

test('a feature story with every slot filled is accepted', async () => {
  const r = await run(storyPage(FILES));
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.deepEqual(r.blocks, ['feature-story']);
});

test('a feature story with a slot left wrong is refused in words',
  async () => {
    const good = storyPage(FILES);
    const noAlt = good.replace(/alt="[^"]*"/, 'alt=""');
    assert.match(await said(noAlt), /no alt/);
    const noSize = good.replace(/ width="\d+" height="\d+"/, '');
    assert.match(await said(noSize), /width and height/);
    const notOurs = storyPage(['img/x.webp', ...FILES.slice(1)]);
    assert.match(await said(notOurs), /not a file of this order/);
    const noSlot = good.replace(/<figure[^>]*data-slot="pay"/,
      '<figure data-x="pay"');
    assert.match(await said(noSlot), /one <figure data-slot/);
    const one = mount('feature-story', { reveal: 'scroll' },
      '<section data-feature="a"><figure data-slot="a"><img src="img/a.webp"'
      + ' alt="A" width="10" height="10"></figure></section>');
    assert.match(await said(page('t', one)), /2 to 8/);
  });

test('every reduced-motion page of the proof is one it builds', () => {
  const built = ['story', ...SCENE_FAMILIES.map((f) => `scene-${f}`)];
  for (const id of REDUCED_PAGES) assert.ok(built.includes(id), id);
});
