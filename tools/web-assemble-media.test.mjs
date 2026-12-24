// The media group of the page runtime (R2B-media, LEDGER 4vy): every
// media block mounts from data-mf-block and data-mf-props, a bad prop is
// refused in words, a file that is not on the order's list is refused,
// and the model's own parts are checked at build time. Each placed page
// is bundled (one script, its hash in script-src).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { assemble, summaryOf, assembledFaults, fileNotes }
  from './lib/web-assemble.mjs';
import { ADAPTERS, UNPLACEABLE } from './lib/web-runtime/registry.mjs';
import { glbFacts, MODEL_MAX } from './lib/web-media-files.mjs';
import { catalogue } from './lib/web-mounts.mjs';

register();
const S = '../packages/site-runtime/scripts';
const glb = async (name, fn) => (await import(`${S}/${name}.ts`))[fn]();
const shatterGlb = async () => (await (await import(
  `${S}/make-shatter-glb.ts`)).makeShatterGlb()).glb;

const dirWith = async (extra = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-'));
  const put = (f, b) => {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), b);
  };
  put('models/explode.glb', await glb('make-explode-glb', 'makeExplodeGlb'));
  put('models/clip.glb', await glb('make-clip-glb', 'makeClipGlb'));
  put('models/phone.glb', await glb('make-phone-glb', 'makePhoneGlb'));
  put('models/box.glb', await glb('make-glb', 'makeGlb'));
  put('models/shards.glb', await shatterGlb());
  put('media/poster.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');
  put('media/loop.webm', 'x');
  put('media/loop.mp4', 'x');
  put('media/film/master.m3u8', '#EXTM3U');
  put('media/film/poster.jpg', 'x');
  for (const [f, b] of Object.entries(extra)) put(f, b);
  const files = fs.readdirSync(dir, { recursive: true }).filter((f) =>
    fs.statSync(path.join(dir, f)).isFile());
  return { dir, files };
};
const mount = (id, props) => `<div data-mf-block="${id}" data-mf-props='${
  JSON.stringify(props)}'><p>Readable fallback text.</p></div>`;
const page = (...m) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + `<title>T</title></head><body><h1>Hi</h1>${m.join('')}</body></html>`;
const run = (html, o) => assemble(html, { dir: o.dir, files: o.files });
const refuse = async (o, id, props) => (await run(page(mount(id, props)),
  o)).faults?.join(' | ') ?? 'accepted';

test('the media blocks all have an adapter and a one-line registry row',
  () => {
    const cat = catalogue();
    const media = ['alpha-loop', 'hls-film', 'explode-product', 'clip-scrub',
      'shatter-shards', 'screen-device', 'ktx2-model', 'portal-scene',
      'post-grade', 'atmos-hero'];
    for (const id of media) {
      assert.ok(cat.has(id), id);
      assert.ok(ADAPTERS[id], `${id} has no adapter`);
    }
    // a long prop list is in the block's section of enums.md (4vb)
    const sum = summaryOf();
    const line = sum.slice(sum.indexOf('explode-product:'));
    const doc = fs.readFileSync('skills/web-blocks/enums.md', 'utf8');
    const sec = doc.split('\n## ').find((x) => x.startsWith(
      'explode-product\n')) ?? '';
    assert.ok(/glbUrl:string/.test(line.split('\n')[0])
      || (/props: <\d+ props in skills\/web-blocks\/enums\.md#explode-p/
        .test(line) && /glbUrl:string/.test(sec)),
    'glbUrl is written where the maker reads it');
    assert.ok(ADAPTERS['ar-viewer']);
  });

test('video blocks mount from their mounts and bundle with one hash',
  async () => {
    const o = await dirWith();
    const r = await run(page(
      mount('alpha-loop', { alt: 'Bag', poster: 'media/poster.svg',
        webm: 'media/loop.webm', mov: '' }),
      mount('hls-film', { base: 'media/film/', master: 'master.m3u8',
        poster: 'poster.jpg' }),
      mount('screen-device', { glbUrl: 'models/phone.glb', screen: 'Screen',
        video: 'media/loop.mp4', videoPhone: 'media/loop.mp4',
        poster: 'media/poster.svg' })), o);
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    assert.deepEqual(r.blocks.sort(), ['alpha-loop', 'hls-film',
      'screen-device']);
    assert.match(r.html, /data-mf-block="screen-device"/);
    assert.match(r.html, /"master":"media\/film\/master\.m3u8"/);
    assert.match(r.html, /"poster":"media\/film\/poster\.jpg"/);
    assert.deepEqual(assembledFaults(r.html, o.dir), []);
  });

test('model blocks mount: explode, clip, shatter', async () => {
  const o = await dirWith();
  const r = await run(page(
    mount('explode-product', { glbUrl: 'models/explode.glb' }),
    mount('clip-scrub', { glbUrl: 'models/clip.glb' }),
    mount('shatter-shards', { glbUrl: 'models/shards.glb' })), o);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.equal(r.blocks.length, 3);
});

test('blocks with no file prop are given the order model by name',
  async () => {
    const o = await dirWith();
    for (const id of ['post-grade', 'atmos-hero', 'portal-scene']) {
      const r = await run(page(mount(id, {})), o);
      assert.equal(r.ok, true, `${id} ${JSON.stringify(r.faults)}`);
      assert.match(r.html, /_files/);
      assert.match(r.html, /models\/(box|clip|explode|phone)\.glb/);
    }
  });

test('a KTX2 model block mounts with its plain copy', async () => {
  const o = await dirWith();
  const r = await run(page(mount('ktx2-model', { url: 'models/box.glb',
    fallbackUrl: 'models/box.glb' })), o);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
});

test('a bad prop is refused in words', async () => {
  const o = await dirWith();
  assert.match(await refuse(o, 'explode-product', { glbUrl:
    'models/explode.glb', spread: 'wide' }), /expected number/);
  assert.match(await refuse(o, 'clip-scrub', { glbUrl: 'models/clip.glb',
    trigger: 'hover' }), /not one of the listed values/);
  assert.match(await refuse(o, 'hls-film', { base: 'media/film/', extra: 1 }),
    /not allowed/);
  assert.match(await refuse(o, 'post-grade', { dither: 'plain' }),
    /not one of the listed values/);
});

test('a file that is not on the order\'s list is refused', async () => {
  const o = await dirWith();
  assert.match(await refuse(o, 'explode-product', { glbUrl:
    'models/other.glb' }), /must be a file of this order/);
  const away = 'https://cdn.example/v.mp4', ok = /must be a file of this/;
  assert.match(await refuse(o, 'screen-device', { glbUrl:
    'models/phone.glb', screen: 'Screen', video: away, videoPhone: '',
  poster: 'media/poster.svg' }), ok);
  assert.match(await refuse(o, 'alpha-loop', { alt: 'x', poster:
    '../secret.png', webm: '', mov: '' }), ok);
  assert.match(await refuse(o, 'hls-film', { base: 'media/other/',
    master: 'master.m3u8', poster: 'poster.jpg' }), /not a file in the order/);
  assert.match(await refuse(o, 'hls-film', { base: 'media/film/',
    master: 'main.m3u8', poster: 'poster.jpg' }), /"master" \("main.m3u8"\)/);
});

test('the model\'s own parts are checked in words', async () => {
  const o = await dirWith();
  assert.match(await refuse(o, 'explode-product', { glbUrl:
    'models/box.glb' }), /holds 0 parts named "part_/);
  assert.match(await refuse(o, 'explode-product', { glbUrl:
    'models/explode.glb', prefix: 'zz_' }), /holds 0 parts named "zz_/);
  assert.match(await refuse(o, 'clip-scrub', { glbUrl: 'models/box.glb' }),
    /holds no animation clip/);
  assert.match(await refuse(o, 'clip-scrub', { glbUrl: 'models/clip.glb',
    clip: 'Nope' }), /has no clip "Nope"/);
  assert.match(await refuse(o, 'shatter-shards', { glbUrl:
    'models/box.glb' }), /fractured model/);
  assert.match(await refuse(o, 'screen-device', { glbUrl: 'models/box.glb',
    screen: 'Screen', video: 'media/loop.mp4', videoPhone: '',
    poster: 'media/poster.svg' }), /no mesh named "Screen"/);
});

test('a model too large, or not a model, is refused', async () => {
  const big = Buffer.alloc(MODEL_MAX + 100);
  const o = await dirWith({ 'models/big.glb': big, 'models/bad.glb': 'nope' });
  assert.match(await refuse(o, 'ktx2-model', { url: 'models/big.glb',
    fallbackUrl: '' }), /a page loads a model of at most/);
  assert.match(await refuse(o, 'ktx2-model', { url: 'models/bad.glb',
    fallbackUrl: '' }), /not a readable glTF/);
});

test('an order with no model refuses the blocks that need one', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-'));
  const o = { dir, files: ['media/poster.svg'] };
  for (const id of ['post-grade', 'atmos-hero', 'portal-scene']) {
    assert.match(await refuse(o, id, {}), /the order holds none/);
  }
});

test('no web-b block is held out of a page now; the three that '
  + 'need a build step are placed through it', async () => {
  // the loader (no preloader on a site) and the cursors with no relay
  assert.deepEqual(Object.keys(UNPLACEABLE),
    ['loader-intro', 'live-cursors', 'scene-variables']);
  const o = await dirWith();
  const say = (id) => refuse(o, id, {});
  assert.match(await say('msdf-text'), /must hold the same text/);
  assert.match(await say('audio-bed'), /at least one cue or a bed/);
  for (const id of ['ar-viewer', 'msdf-text', 'audio-bed']) {
    assert.match(summaryOf(), new RegExp(`- ${id}:`));
  }
});

test('a strands block is refused: it draws a furry dome', async () => {
  const o = await dirWith();
  const r = await run(page(mount('strands-hair', {})), o);
  assert.equal(r.ok, false);
  assert.match(String(r.faults), /objects are never drawn in code/);
});

test('a folder of an order is listed once, not file by file', () => {
  const film = ['assets/film/master.m3u8', 'assets/film/poster.jpg',
    ...Array.from({ length: 20 }, (_, i) => `assets/film/seg${i}.ts`)];
  const n = fileNotes([...film, 'assets/a.glb']);
  assert.match(n, /assets\/film\/ \(a folder of 22 files/);
  assert.match(n, /master\.m3u8/);
  assert.ok(!/seg7\.ts/.test(n));
  assert.match(n, /assets\/a\.glb/);
});

test('glbFacts reads names and clips', async () => {
  const o = await dirWith();
  const f = glbFacts(path.join(o.dir, 'models/clip.glb'));
  assert.ok(f.clips.length >= 1);
  assert.ok(f.bytes > 100);
});

const cspOfPage = (html) => /Content-Security-Policy"\s+content="([^"]*)"/
  .exec(html)[1];

test('wasm-unsafe-eval is in script-src only on a KTX2 model page',
  async () => {
    const o = await dirWith();
    const k = await run(page(mount('ktx2-model', { url: 'models/box.glb',
      fallbackUrl: 'models/box.glb' })), o);
    assert.equal(k.ok, true, JSON.stringify(k.faults));
    assert.match(cspOfPage(k.html),
      /script-src 'sha256-[^']+' 'wasm-unsafe-eval'/);
    const p = await run(page(mount('explode-product', { glbUrl:
      'models/explode.glb' })), o);
    assert.equal(p.ok, true, JSON.stringify(p.faults));
    assert.doesNotMatch(cspOfPage(p.html), /wasm-unsafe-eval/);
    // a page that does not place the block is refused if it carries it
    const bad = p.html.replace(/script-src '(sha256-[^']+)'/,
      "script-src '$1' 'wasm-unsafe-eval'");
    assert.match(assembledFaults(bad, o.dir).join(), /wasm-unsafe-eval/);
  });
