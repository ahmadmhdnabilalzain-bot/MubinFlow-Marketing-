// The stand-in website orders of W-CAP-WEB-ORDERS reach every block of
// the rows they close: each block is placeable, the maker is told of it
// through the door (the pool's block segment), the concept names it,
// and the page stays inside the runtime's caps.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SETS } from './live/web-orders/sets.mjs';
import { LIMITS, placeable } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';

const { DRAWN_BLOCKS } = await import('./lib/drawn-objects.mjs');
const { UNPLACEABLE } = await import('./lib/web-runtime/registry.mjs');
const ROWS = ['post-grade', 'clip-scrub', 'strands-hair', 'ktx2-model',
  'atmos-hero', 'portal-scene', 'shatter-shards', 'alpha-loop',
  'ui-motion-piece', 'layer-stack', 'blur-lens-effects', 'distort-effects',
  'distort-feedback', 'sdf-solid', 'shader-extra', 'scene-variables',
  'text-gl', 'cursor-image', 'bg-retro', 'gallery-fx', 'micro-tactile',
  'paper-fx', 'webcam-grid', 'site-utils', 'lanyard', 'path-scrub',
  'depth-relight', 'electric', 'text-glyph'];
const all = Object.values(SETS).flatMap((s) => s.blocks);

test('the orders ask for every block of the rows, each once', () => {
  // a row whose block draws an object in code has no order: it is refused
  const rows = ROWS.filter((id) => !DRAWN_BLOCKS[id]
    && !UNPLACEABLE[id]);
  assert.ok(rows.length < ROWS.length);
  assert.deepEqual([...all].sort(), [...rows].sort());
});

test('every block an order asks for is placeable and in the door', () => {
  const ok = new Set(placeable().map((d) => d.id));
  const door = fs.readFileSync('skills/web-blocks/placeable.md', 'utf8');
  for (const id of all) {
    assert.ok(ok.has(id), `${id} is not placeable`);
    assert.ok(door.includes(`- ${id}:`), `${id} is not in the pool segment`);
  }
});

test('each concept names its blocks and no other block', () => {
  const ids = [...catalogue().keys()];
  for (const [name, s] of Object.entries(SETS)) {
    const text = s.concept.heroTreatment;
    for (const id of s.blocks) {
      assert.ok(text.includes(id), `${name}: the concept never names ${id}`);
    }
    const stray = ids.filter((id) => !s.blocks.includes(id)
      && new RegExp(`block ${id}\\b`).test(text));
    assert.deepEqual(stray, [], `${name}: names a block it does not list`);
  }
});

test('an order stays inside the runtime caps', () => {
  const cat = catalogue();
  for (const [name, s] of Object.entries(SETS)) {
    const rows = s.blocks.map((id) => cat.get(id));
    const draws = rows.filter((d) => d.kind !== 'markup').length;
    assert.ok(draws <= LIMITS.mounts, `${name}: ${draws} drawing mounts`);
    const gz = rows.reduce((n, d) => n + d.budget.gzipBytes, 0);
    assert.ok(gz <= LIMITS.declared, `${name}: declares ${gz} bytes`);
  }
});

test('the stand-ins are fictional UAE businesses with their own files', () => {
  for (const [name, s] of Object.entries(SETS)) {
    assert.match(s.standIn.origin, /\.example$/, name);
    assert.ok(s.pictures >= 1, `${name}: no picture`);
    if (s.blocks.some((b) => ['clip-scrub', 'shatter-shards', 'ktx2-model']
      .includes(b))) assert.ok(s.models?.length, `${name}: no model`);
  }
});

test('the door tells the maker a layer holds no src, and no share tags', () => {
  const door = fs.readFileSync('skills/web-blocks/placeable.md', 'utf8')
    .replace(/\s+/g, ' ');
  assert.match(door,
    /layer-stack:[^]*a layer has only id, kind, colour, blend/);
  const maker = fs.readFileSync('tools/lib/website-build-maker.mjs', 'utf8');
  assert.match(maker.replace(/'\s*\+\s*'/g, ''),
    /no canonical, icon or og: tag/);
});

// W-GAP-BAN-FIT-A: the blocks that once sat outside the catalogue for
// the bans are reached by an order; electric draws its light in code,
// so it is refused and the order takes text-glyph alone.
test('an order picks text-glyph and the page assembles; electric, drawn '
  + 'by code, is refused', async () => {
  const { assemble } = await import('./lib/web-assemble.mjs');
  const { mountOf, pageOf, FILES } = await import(
    './live/web-capc-wire/mounts.mjs');
  const os = await import('node:os');
  const s = SETS.fit;
  assert.deepEqual(s.blocks, ['text-glyph']);
  const run = (ids) => assemble(pageOf([], ids.map((id) => mountOf(id))
    .join('')), { dir: fs.mkdtempSync(`${os.tmpdir()}/wfit-`),
    files: FILES });
  const r = await run(s.blocks);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.deepEqual(r.blocks.map((b) => b.id ?? b).sort(), s.blocks);
  const no = await run(['electric']);
  assert.match(no.faults.join(' '), /electric: refused, code draws bolts/);
});
