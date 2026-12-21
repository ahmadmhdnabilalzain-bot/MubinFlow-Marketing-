// msdf-text, ar-viewer and audio-bed are reachable from an order
// (W-GAP-WEB-REACH, LEDGER 4vy): each has an adapter, a build step that
// makes the files it needs (a font atlas and shaping table; a plain
// model checked for AR; sound files and a manifest), and refusals in
// words. The assembler is the real one; the proof in Chromium is
// tools/live/web-b-reach/prove.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, summaryOf, assembledFaults, LIMITS }
  from './lib/web-assemble.mjs';
import { ADAPTERS, UNPLACEABLE } from './lib/web-runtime/registry.mjs';
import { brandFontFor } from './lib/web-reach-msdf.mjs';
import { RATE } from './lib/web-reach-wav.mjs';

const BRAND = path.resolve(import.meta.dirname, '..',
  'packages/brand-kit/fonts');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wbr-'));
const mount = (id, props, inner) => `<div data-mf-block="${id}" `
  + `data-mf-props='${JSON.stringify(props).replace(/'/g, '&#39;')}'>`
  + `${inner}</div>`;
const page = (m) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + `<title>T</title></head><body><h1>Marsa</h1>${m}</body></html>`;

// a one-triangle glTF in a GLB, with or without a compression extension
function glb(extensions = []) {
  const bin = Buffer.alloc(36);
  [0, 0, 0, 1, 0, 0, 0, 1, 0].forEach((v, i) => bin.writeFloatLE(v, i * 4));
  const json = { asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }], meshes: [{ primitives: [{ attributes:
      { POSITION: 0 } }] }], buffers: [{ byteLength: 36 }],
  bufferViews: [{ buffer: 0, byteLength: 36 }], accessors: [{ bufferView: 0,
    componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0],
    max: [1, 1, 0] }],
  ...(extensions.length ? { extensionsUsed: extensions,
    extensionsRequired: extensions } : {}) };
  let j = Buffer.from(JSON.stringify(json));
  j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(12), c1 = Buffer.alloc(8), c2 = Buffer.alloc(8);
  head.write('glTF', 0); head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + j.length + 8 + bin.length, 8);
  c1.writeUInt32LE(j.length, 0); c1.write('JSON', 4);
  c2.writeUInt32LE(bin.length, 0); c2.write('BIN\0', 4);
  return Buffer.concat([head, c1, j, c2, bin]);
}
const order = (files = {}) => {
  const dir = tmp();
  for (const [f, b] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, f), b);
  }
  return { dir, files: Object.keys(files) };
};
const run = (m, o) => assemble(page(m), o);
const said = async (m, o) => (await run(m, o)).faults?.join(' | ');
const propsOf = (html, id) => JSON.parse(new RegExp(`data-mf-block="${id}"`
  + `[^>]*?data-mf-props='([^']*)'`, 's').exec(html)[1]
  .replace(/\\u0020/g, ' '));

test('the three blocks have an adapter, none is held back, and the maker '
  + 'is offered them', () => {
  // only the loader is held (the owner's rule: no preloader on a site)
  assert.deepEqual(Object.keys(UNPLACEABLE), ['loader-intro']);
  for (const id of ['msdf-text', 'ar-viewer', 'audio-bed']) {
    assert.ok(ADAPTERS[id], `${id} has no adapter`);
    assert.match(summaryOf(), new RegExp(`- ${id}:`));
  }
});

test('msdf-text: an order makes its atlas and shaping table from the '
  + 'brand font', async () => {
  const o = order();
  const r = await run(mount('msdf-text', { text: 'Dubai 2026' },
    '<p>Dubai 2026</p>'), o);
  assert.equal(r.ok, true, String(r.faults));
  const p = propsOf(r.html, 'msdf-text');
  assert.match(p.atlas, /^mf-msdf-[0-9a-f]{8}\.png$/);
  const png = fs.readFileSync(path.join(o.dir, p.atlas));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  const data = JSON.parse(fs.readFileSync(path.join(o.dir, p.data), 'utf8'));
  assert.equal(data.atlas.width * data.atlas.height > 0, true);
  // every shaped glyph of the words is in the atlas
  const ids = Object.values(data.table).flat().map((g) => String(g.gid));
  assert.ok(ids.length >= 8 && ids.every((g) => data.atlas.glyphs[g]));
  assert.ok(brandFontFor('Dubai').endsWith('Inter-Regular.otf'));
  assert.ok(brandFontFor('دبي').endsWith('NotoSansArabic-Regular.ttf'));
});

test('msdf-text: Arabic is shaped to joined words before the atlas, '
  + 'a word is never split, both digit sets are drawn', async () => {
  const o = order();
  const text = 'محمصة مرسى ٢٠٢٦ 2026';
  const r = await run(mount('msdf-text', { text }, `<p>${text}</p>`), o);
  assert.equal(r.ok, true, String(r.faults));
  const data = JSON.parse(fs.readFileSync(path.join(o.dir,
    propsOf(r.html, 'msdf-text').data), 'utf8'));
  const keys = Object.keys(data.table);
  // digits read left to right inside right-to-left text (UAX 9)
  for (const w of ['r:محمصة', 'r:مرسى', 'l:٢٠٢٦', 'l:2026']) {
    assert.ok(keys.includes(w), `${w} is not shaped as one word`);
  }
  // joined forms: no letter of the word takes its isolated form
  const o2 = order();
  const alone = await run(mount('msdf-text', { text: 'م' }, '<p>م</p>'), o2);
  assert.equal(alone.ok, true, String(alone.faults));
  const isolated = JSON.parse(fs.readFileSync(path.join(o2.dir,
    propsOf(alone.html, 'msdf-text').data), 'utf8')).table['r:م'][0].gid;
  const word = data.table['r:محمصة'];
  assert.ok(word.length >= 5 && word.every((g) => g.gid > 0));
  assert.ok(!word.some((g) => g.gid === isolated), 'a letter is isolated');
  const east = data.table['l:٢٠٢٦'], west = data.table['l:2026'];
  assert.equal(east.length, 4);
  assert.equal(west.length, 4);
  assert.notDeepEqual(east.map((g) => g.gid), west.map((g) => g.gid));
});

test('msdf-text: a font of the order is used when named, and refused '
  + 'in words when it is not one', async () => {
  const o = order({ 'brand.ttf': fs.readFileSync(path.join(BRAND,
    'NotoSansArabic-Regular.ttf')) });
  const m = (font) => mount('msdf-text', { text: 'Dubai', font },
    '<p>Dubai</p>');
  const own = await run(m('brand.ttf'), o);
  assert.equal(own.ok, true, String(own.faults));
  const plain = await run(m(''), order());
  assert.notEqual(propsOf(own.html, 'msdf-text').atlas,
    propsOf(plain.html, 'msdf-text').atlas);
  assert.match(await said(m('missing.ttf'), o), /must be a \.ttf or \.otf/);
  assert.match(await said(m('/etc/passwd'), o), /must be a \.ttf or \.otf/);
});

test('msdf-text: wrong words are refused in words', async () => {
  const o = () => order();
  assert.match(await said(mount('msdf-text', { text: 'Dubai' },
    '<p>Abu Dhabi</p>'), o()), /must hold the same text/);
  assert.match(await said(mount('msdf-text', { text: ' ' }, '<p> </p>'),
    o()), /holds no words|no fallback/);
  const long = 'a'.repeat(121);
  assert.match(await said(mount('msdf-text', { text: long },
    `<p>${long}</p>`), o()), /121 letters; 120 is the most/);
});

test('ar-viewer: a plain model of the order is placed, the viewer is '
  + 'inside the one script, and no second script is added', async () => {
  const o = order({ 'bottle.glb': glb(), 'poster.png': Buffer.alloc(900, 1) });
  const r = await run(mount('ar-viewer', { src: 'bottle.glb',
    poster: 'poster.png', alt: 'A copper bottle' },
  '<img src="poster.png" alt="A copper bottle">'), o);
  assert.equal(r.ok, true, String(r.faults));
  assert.equal([...r.html.matchAll(/<script\b/g)].length, 1);
  assert.doesNotMatch(r.html, /https?:\/\/[^"' ]*\.js/);
  const code = fs.readFileSync(path.join(o.dir, 'mf-runtime.js'), 'utf8');
  assert.match(code, /model-viewer/);
  assert.ok(r.runtime.gzip <= LIMITS.runtime, 'inside the runtime cap');
  assert.deepEqual(assembledFaults(r.html, o.dir), []);
  // the viewer's decoders are not in the page: no WebAssembly starts
  assert.doesNotMatch(r.html, /wasm-unsafe-eval/);
  assert.equal(code.includes('WebAssembly.instantiate(i,{})'), false);
});

test('ar-viewer: a model that needs a decoder, AR words in the mount, a '
  + 'blank alt, a missing model are each refused in words', async () => {
  const o = order({ 'p.glb': glb(), 'm.glb': glb(['KHR_texture_basisu']),
    'poster.png': Buffer.alloc(900, 1) });
  const t = (props, inner = '<img src="poster.png" alt="x">') => said(
    mount('ar-viewer', { poster: 'poster.png', alt: 'A bottle', ...props },
      inner), o);
  assert.match(await t({ src: 'm.glb' }),
    /needs a decoder \(KHR_texture_basisu/);
  assert.match(await t({ src: 'p.glb' }, '<p>See it in your space</p>'),
    /must not speak of AR/);
  assert.match(await t({ src: 'p.glb', alt: ' ' }), /"alt" must say/);
  assert.match(await t({ src: 'gone.glb' }), /must be a file of this order/);
  assert.equal(await t({ src: 'p.glb' }), undefined);
});

for (const compression of ['meshopt', 'draco']) {
  test(`ar-viewer: a ${compression} model is unpacked, then placed`,
    async () => {
      const ap = await import('../packages/asset-pipe/src/index.ts');
      const made = await ap.optimise(await ap.exportGlb(ap.makeBottle()),
        { compression, textures: 'none' });
      const o = order({ 'm.glb': Buffer.from(made.glb),
        'poster.png': Buffer.alloc(900, 1) });
      const r = await run(mount('ar-viewer', { src: 'm.glb',
        poster: 'poster.png', alt: 'A bottle' },
      '<img src="poster.png" alt="A bottle">'), o);
      assert.equal(r.ok, true, String(r.faults));
      const io = await ap.makeIO();
      const doc = await io.readBinary(fs.readFileSync(
        path.join(o.dir, 'm.glb')));
      const used = doc.getRoot().listExtensionsUsed()
        .map((e) => e.extensionName);
      assert.deepEqual(used.filter((n) => /meshopt|draco/i.test(n)), []);
      assert.ok(doc.getRoot().listMeshes().length > 0);
    });
}

// the compressed bytes are destroyed, the glTF header stays readable
const spoil = (glbBytes) => {
  const out = Buffer.from(glbBytes);
  out.fill(0xff, 20 + out.readUInt32LE(12) + 8);
  return out;
};

for (const compression of ['meshopt', 'draco']) {
  test(`ar-viewer: a ${compression} model that fails to decode is refused `
    + 'and left as it was', async () => {
    const ap = await import('../packages/asset-pipe/src/index.ts');
    const made = await ap.optimise(await ap.exportGlb(ap.makeBottle()),
      { compression, textures: 'none' });
    const bytes = spoil(made.glb);
    const o = order({ 'm.glb': bytes, 'poster.png': Buffer.alloc(900, 1) });
    assert.match(await said(mount('ar-viewer', { src: 'm.glb',
      poster: 'poster.png', alt: 'A bottle' },
    '<img src="poster.png" alt="A bottle">'), o), /needs a decoder/);
    assert.ok(fs.readFileSync(path.join(o.dir, 'm.glb')).equals(bytes));
  });
}

const wavOf = (dir, name) => {
  const b = fs.readFileSync(path.join(dir, name));
  return { b, n: (b.length - 44) / 2, rate: b.readUInt32LE(24),
    pcm: (i) => b.readInt16LE(44 + i * 2) };
};
const CUES = [{ id: 'press', voice: 'tick', on: 'click', selector: '#buy' },
  { id: 'warm', voice: 'chime', on: 'hover', selector: '.card' },
  { id: 'arrive', voice: 'rise', on: 'enter', chapter: 'mid' }];
const INNER = '<div class="card"><button id="buy">Buy</button></div>';
const props = (more = {}) => ({ bed: 'pad', cues: CUES,
  chapters: [{ id: 'mid', from: 0.3, to: 0.7 }], ...more });

test('audio-bed: the build makes the sound files and the manifest, and '
  + 'the cues are bound as asked', async () => {
  const o = order();
  const r = await run(mount('audio-bed', props(), INNER), o);
  assert.equal(r.ok, true, String(r.faults));
  const p = propsOf(r.html, 'audio-bed');
  assert.deepEqual(p.items.map((i) => `${i.role}:${i.id}`),
    ['cue:press', 'cue:warm', 'cue:arrive', 'bed:bed']);
  for (const i of p.items) {
    assert.equal(fs.statSync(path.join(o.dir, i.url)).size, i.bytes);
    assert.match(i.url, /^mf-sound-[a-z-]+\.wav$/);
  }
  assert.deepEqual(p.bindings, [
    { cue: 'press', on: 'click', selector: '#buy' },
    { cue: 'warm', on: 'hover', selector: '.card' },
    { cue: 'arrive', on: 'enter', chapter: 'mid' }]);
  assert.equal(p.bedId, 'bed');
  assert.deepEqual(p.chapters, [{ id: 'mid', from: 0.3, to: 0.7 }]);
});

test('audio-bed: the files are real 16-bit mono WAV; a cue has sound '
  + 'and fades; the bed loops without a seam', async () => {
  const o = order();
  await run(mount('audio-bed', props(), INNER), o);
  const tick = wavOf(o.dir, 'mf-sound-press.wav');
  assert.equal(tick.b.subarray(0, 4).toString(), 'RIFF');
  assert.equal(tick.b.subarray(8, 12).toString(), 'WAVE');
  assert.equal(tick.rate, RATE);
  assert.equal(tick.n, Math.round(0.09 * RATE));
  const peak = Math.max(...Array.from({ length: tick.n }, (_, i) =>
    Math.abs(tick.pcm(i))));
  assert.ok(peak > 3000, 'the cue has sound');
  assert.ok(Math.abs(tick.pcm(tick.n - 1)) < 400, 'the cue ends quiet');
  const bed = wavOf(o.dir, 'mf-sound-bed.wav');
  assert.equal(bed.n, 4 * RATE);
  const step = Math.abs(bed.pcm(0) - bed.pcm(bed.n - 1));
  const slope = Math.max(...Array.from({ length: 200 }, (_, i) =>
    Math.abs(bed.pcm(i + 1) - bed.pcm(i))));
  assert.ok(step <= slope * 2, `a seam of ${step} against steps of ${slope}`);
});

test('audio-bed: a sound file of the order is the bed or a cue', async () => {
  const o = order({ 'wind.ogg': Buffer.alloc(3000, 7),
    'knock.mp3': Buffer.alloc(900, 3) });
  const r = await run(mount('audio-bed', { bed: 'wind.ogg', cues: [
    { id: 'knock', src: 'knock.mp3', on: 'click', selector: '#buy' }] },
  INNER), o);
  assert.equal(r.ok, true, String(r.faults));
  const p = propsOf(r.html, 'audio-bed');
  assert.deepEqual(p.items.map((i) => [i.id, i.url, i.bytes]),
    [['knock', 'knock.mp3', 900], ['bed', 'wind.ogg', 3000]]);
  assert.equal(fs.existsSync(path.join(o.dir, 'mf-sound-bed.wav')), false);
});

test('audio-bed: bad cues, chapters and beds are refused in words',
  async () => {
    const t = (more, inner = INNER) => said(mount('audio-bed',
      props(more), inner), order());
    assert.match(await t({ cues: [{ ...CUES[0], selector: '#nope' }] }),
      /#nope is not an element of the mount/);
    assert.match(await t({ cues: [{ ...CUES[0], selector: 'div p' }] }),
      /must be #id, \.class or a tag name/);
    assert.match(await t({ cues: [CUES[2]], chapters: [] }),
      /chapter "mid" is not one of "chapters"/);
    assert.match(await t({ chapters: [{ id: 'mid', from: 0.8, to: 0.2 }] }),
      /0 <= from < to <= 1/);
    assert.match(await t({ cues: [{ ...CUES[0], voice: 'boom' }] }),
      /voice "boom" is not one of tick, chime, low, rise/);
    assert.match(await t({ cues: [{ ...CUES[0], voice: '', src: 'x.ogg' }] }),
      /must be a sound file of this order/);
    assert.match(await t({ cues: [CUES[0], CUES[0]] }), /share an id/);
    assert.match(await t({ bed: 'pad.exe' }), /empty, "pad" or a sound file/);
    assert.match(await t({ cues: [], bed: '' }),
      /at least one cue or a bed/);
    assert.match(await t({ cues: Array.from({ length: 9 }, (_, i) => (
      { ...CUES[0], id: `c${i}` })) }),
      /too many items|at most 8/);
  });
