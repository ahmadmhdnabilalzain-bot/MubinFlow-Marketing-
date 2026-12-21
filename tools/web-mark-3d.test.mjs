// mark-3d (T13, parity unit U6): a client's SVG mark, through the
// order's own build step, becomes a glb that a turning stage shows.
// Each test fails without the block: the catalogue has no mark-3d.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { NOTES } from './lib/web-notes.mjs';
import { readParts } from './lib/glb-read.mjs';
import { PHONE_MODEL_MAX } from './lib/web-bake-mark.mjs';
import { page } from './live/web-adapters/markup-page.mjs';

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" `
  + `viewBox="0 0 100 100">${body}</svg>`;
const SQUARE = 'M10 10H90V90H10Z';
const RING = `${SQUARE} M35 35V65H65V35Z`;
const mark = (d) => svg(`<path fill="#0b3d2e" d="${d}"/>`);
const IMG = '<img src="mark.svg" alt="Marsa Roasters mark">';
const block = (props = {}, inner = IMG) => `<div data-mf-block="mark-3d"${
  Object.keys(props).length ? ` data-mf-props='${JSON.stringify(props)}'`
    : ''} style="height:420px">${inner}</div>`;

/** Builds a page; returns the result, its folder and the file list. */
async function order(markup, html = block(), extra = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm3d-'));
  fs.writeFileSync(path.join(dir, 'mark.svg'), markup);
  const ctx = { dir, files: ['mark.svg', ...extra] };
  const r = await assemble(page([html]), ctx);
  return { r, dir, ctx, said: r.faults?.join(' | ') };
}

/** Area of the cap triangles that face the viewer, in the xy plane. */
function frontArea(glb) {
  let area = 0;
  for (const p of readParts(glb)) {
    if (p.name === 'plinth') continue;
    for (const t of p.triangles) {
      if (!t.every((i) => p.normals[i][2] > 0.99)) continue;
      const [a, b, c] = t.map((i) => p.positions[i]);
      area += Math.abs((b[0] - a[0]) * (c[1] - a[1])
        - (c[0] - a[0]) * (b[1] - a[1])) / 2;
    }
  }
  return area;
}

const glbOf = (o) => fs.readFileSync(path.join(o.dir,
  o.r.baked[0].files[0]));

test('the catalogue lists mark-3d as a bake with a note', async () => {
  const cat = JSON.parse(fs.readFileSync('org/web-blocks.json', 'utf8'));
  const d = (cat.blocks ?? cat).find((b) => b.id === 'mark-3d');
  assert.ok(d, 'mark-3d is in org/web-blocks.json');
  assert.equal(d.kind, 'bake');
  assert.deepEqual(Object.keys(d.props.properties).sort(),
    ['depth', 'pose', 'stage', 'svg']);
  assert.match(NOTES['mark-3d'], /<img src=/);
});

test('an order reaches it: the glb is baked and a stage mounts it',
  async () => {
    const o = await order(mark(RING));
    assert.equal(o.r.ok, true, o.said);
    assert.match(o.r.baked[0].files[0], /^baked\/mark-[0-9a-f]{10}\.glb$/);
    assert.ok(o.r.html.includes('data-mf-block="post-grade" '
      + 'data-mf-baked="mark-3d"'));
    assert.ok(o.r.html.includes(`"model":"${o.r.baked[0].files[0]}"`));
    assert.ok(o.r.html.includes('<img src="mark.svg" alt="Marsa Roasters '
      + 'mark">'), 'the no-script picture stays');
    assert.ok(!o.r.html.includes('data-mf-block="mark-3d"'));
  });

test('the other stage can be chosen', async () => {
  const o = await order(mark(RING), block({ stage: 'atmos-hero' }));
  assert.equal(o.r.ok, true, o.said);
  assert.ok(o.r.html.includes('data-mf-block="atmos-hero"'));
});

test('a hole in the mark is kept; depth changes the model', async () => {
  const ring = glbOf(await order(mark(RING)));
  const solid = glbOf(await order(mark(SQUARE)));
  const k = 0.4 / 80; // size 0.4 m over an 80 unit mark
  assert.ok(Math.abs(frontArea(solid) - 80 * 80 * k * k) < 1e-6);
  assert.ok(Math.abs(frontArea(ring) - (80 * 80 - 30 * 30) * k * k) < 1e-6,
    'the front face has the hole cut out');
  const thin = glbOf(await order(mark(RING), block({ depth: 0.02 })));
  const ext = (g) => {
    const z = readParts(g).filter((p) => p.name !== 'plinth')
      .flatMap((p) => p.positions.map((v) => v[2]));
    return Math.max(...z) - Math.min(...z);
  };
  assert.ok(Math.abs(ext(thin) - 0.02) < 1e-6);
  assert.ok(Math.abs(ext(ring) - 0.05) < 1e-6);
});

test('the glb is under the phone budget', async () => {
  const g = glbOf(await order(mark(RING)));
  assert.ok(g.length < PHONE_MODEL_MAX, `${g.length} bytes`);
});

test('a mark too heavy for a phone is refused in words', async () => {
  const pts = Array.from({ length: 7000 }, (_, i) => {
    const t = i / 7000 * 2 * Math.PI, r = 40 + 3 * Math.sin(60 * t);
    return `${(50 + r * Math.cos(t)).toFixed(3)} ${(50 + r * Math
      .sin(t)).toFixed(3)}`;
  });
  const o = await order(mark(`M${pts.join(' L')}Z`));
  assert.equal(o.r.ok, false);
  assert.match(o.said, /mark-3d: .*(a phone loads at most 800000|over)/);
});

test('a bad SVG is refused in words, nothing is baked', async () => {
  const text = await order(svg('<text x="5" y="50">Marsa</text>'));
  assert.equal(text.r.ok, false);
  assert.match(text.said, /holds <text>, which cannot be extruded/);
  const line = await order(svg('<path d="M10 10L90 90" stroke="#000" '
    + 'fill="none"/>'));
  assert.match(line.said, /holds no filled shape to extrude/);
  assert.equal(fs.existsSync(path.join(line.dir, 'baked')), false);
});

test('the mark must be an svg file of the order', async () => {
  const no = await order(mark(RING), block({ svg: 'other.svg' }));
  assert.match(no.said,
    /"svg" must be an SVG file of this order; "other\.svg"/);
  const png = await order(mark(RING), block({ svg: 'x.png' }), ['x.png']);
  assert.match(png.said, /must be an SVG file of this order/);
});

test('the fallback needs the mark as a picture with its own alt', async () => {
  const none = await order(mark(RING), block({}, '<p>Marsa Roasters</p>'));
  assert.match(none.said, /fallback must hold the client's mark as <img/);
  const alt = await order(mark(RING), block({}, '<img src="mark.svg" alt="">'));
  assert.match(alt.said, /fallback must hold the client's mark as <img/);
  const alien = await order(mark(RING), block({}, '<img src="no.svg" '
    + 'alt="x">'));
  assert.match(alien.said, /fallback must hold the client's mark as <img/);
});

test('a prop outside the choice is refused in words', async () => {
  const o = await order(mark(RING), block({ pose: 'tilted' }));
  assert.match(o.said, /mark-3d\.props\.pose/);
  const d = await order(mark(RING), block({ depth: 3 }));
  assert.match(d.said, /mark-3d\.props\.depth/);
});

test('one mark to a page', async () => {
  const o = await order(mark(RING), block() + block());
  assert.equal(o.r.ok, false);
  assert.match(o.said, /places 2 mark-3d blocks; 1 is the most/);
});

test('a piece that does not touch the base is refused as the tool does',
  async () => {
    const dot = svg('<rect x="40" y="40" width="20" height="50"/>'
      + '<rect x="40" y="5" width="20" height="20"/>');
    const up = await order(dot);
    assert.match(up.said, /does not touch the base.*--pose flat/);
    const flat = await order(dot, block({ pose: 'flat' }));
    assert.equal(flat.r.ok, true, flat.said);
  });
