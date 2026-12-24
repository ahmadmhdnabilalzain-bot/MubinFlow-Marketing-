// The stage blocks (W-REACH-ADAPTERS, group stage): each mounts from
// data-mf-block and data-mf-props, a bad prop is refused in words, a
// picture that is not a file of the order is refused, and the runtime
// holds only the blocks the page uses.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, summaryOf } from './lib/web-assemble.mjs';
import { ADAPTERS, PICTURE_HOST } from './lib/web-runtime/registry.mjs';
import { catalogue } from './lib/web-mounts.mjs';

const STAGE = ['cloth-layer', 'depth-relight',
  'blur-lens-effects', 'distort-effects', 'distort-feedback',
  'scene-events', 'scene-variables'];
const FILES = ['media/shop.png'];
const { DRAWN_BLOCKS } = await import('./lib/drawn-objects.mjs');
const { UNPLACEABLE } = await import('./lib/web-runtime/registry.mjs');
const { stageFaults } = await import('./lib/web-runtime/stage/checks.mjs');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ws-'));
const IMG = '<img src="media/shop.png" alt="The shop front">';
const mount = (id, props, inner = `${IMG}<p>Readable text.</p>`) =>
  `<div data-mf-block="${id}"${props ? ` data-mf-props='${props}'` : ''}>`
  + `${inner}</div>`;
const page = (...m) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + `<title>T</title></head><body><h1>Hi</h1>${m.join('\n')}</body></html>`;
const run = (html) => assemble(html, { dir: tmp(), files: FILES });
const say = async (m) => (await run(page(m))).faults?.join(' | ') ?? '';

test('every stage block has an adapter and is placed from its mount',
  async () => {
    for (const id of STAGE) assert.ok(ADAPTERS[id], `${id}: no adapter`);
    const a = await run(page(...['cloth-layer', 'depth-relight',
      'blur-lens-effects', 'distort-effects',
      'distort-feedback'].map((id) => mount(id))));
    assert.equal(a.ok, true, JSON.stringify(a.faults));
    assert.equal(a.blocks.length, 5);
    assert.match(a.html, /data-mf-block="cloth-layer"[^>]*\s+data-mf-at/);
    const b = await run(page(mount('scene-events', null, '<p>Text</p>')));
    assert.equal(b.ok, true, JSON.stringify(b.faults));
    assert.match(await say(mount('scene-variables', null, '<p>Text</p>')),
      /scene-variables: it cannot be placed/);
    assert.ok(b.runtime.gzip < 450000, `runtime ${b.runtime.gzip}`);
    assert.match(await say(mount('env-scene', null, '<p>Text</p>')),
      /env-scene: refused.*in code/);
  });

test('the runtime holds only the blocks the page uses', async () => {
  const one = await run(page(mount('scene-events', null, '<p>Text</p>')));
  const dir = tmp();
  await assemble(page(mount('scene-events', null, '<p>Text</p>')),
    { dir, files: FILES });
  const code = fs.readFileSync(path.join(dir, 'mf-runtime.js'), 'utf8');
  assert.equal(one.ok, true);
  assert.ok(!/WebGLRenderer/.test(code), 'three.js is not in this page');
  assert.ok(code.length < 60000, `${code.length} bytes`);
});

test('a bad prop is refused in words', async () => {
  assert.match(await say(mount('cloth-layer', '{"cols":500}')), /cols/);
  assert.match(await say(mount('cloth-layer', '{"pins":"middle"}')),
    /not one of the listed values/);
  assert.match(await say(mount('distort-feedback', '{"colour":"red"}')),
    /colour/);
  assert.match(await say(mount('sdf-solid', '{"shape":"cube"}')),
    /sdf-solid: refused.*objects are never drawn in code/);
  assert.match(await say(mount('env-scene', '{"family":"coast"}')),
    /env-scene: refused.*in code/);
  assert.match(await say(mount('depth-relight', '{"bump":9}')), /bump/);
});

test('a picture that is not a file of the order is refused', async () => {
  const other = '<img src="/media/other.png" alt="x"><p>Text</p>';
  assert.match(await say(mount('cloth-layer', null, other)),
    /"media\/other.png" is not a file of this order/);
  assert.match(await say(mount('depth-relight', null, 'Just words')),
    /must hold an <img> of a file of this order/);
  const web = '<img src="https://x.test/a.png" alt="x"><p>Text</p>';
  assert.match(await say(mount('distort-effects', null, web)),
    /not a file of this order/);
  for (const id of PICTURE_HOST) assert.ok(ADAPTERS[id], id);
});

test('effect params are checked by the layer stack', async () => {
  const f = await say(mount('blur-lens-effects',
    '{"effect":"bloom","params":{"nope":3}}'));
  assert.match(f, /blur-lens-effects: .+/);
  const ok = await say(mount('blur-lens-effects',
    '{"effect":"gaussian-blur","params":{}}'));
  assert.equal(ok, '');
});

test('page parameters must be names a style sheet can read', async () => {
  const specs = (param) => JSON.stringify({ specs: [{ kind: 'appear',
    param, from: 0, to: 1, duration: 300 }] });
  const t = '<p>Text</p>';
  assert.match(await say(mount('scene-events', specs('Bad Name'), t)),
    /not a usable parameter name/);
  assert.equal(await say(mount('scene-events', specs('amount'), t)), '');
  const v = (o) => JSON.stringify({ variables: [{ name: 'glow', kind:
    'number', min: 0, max: 1, default: 0.5, ...o }] });
  // refused on a page; its own value checks still name each mistake
  const own = async (props) => (await stageFaults({ id: 'scene-variables' },
    { variables: [], ...JSON.parse(props) }, t, [], {})).join(' | ');
  assert.match(await own(v({ kind: 'colour', colour: '#12' })),
    /is a colour and needs a colour like/);
  assert.match(await own(v({ min: 2 })), /min below max/);
  assert.match(await own(JSON.stringify({ variant: 'night' })),
    /starting variant "night" is not defined/);
  assert.equal(await own(v({})), '');
  assert.match(await say(mount('scene-variables', v({}), t)),
    /it cannot be placed on a client page/);
});

test('the maker is told which blocks need a picture of the order', () => {
  const s = summaryOf(catalogue());
  for (const id of STAGE.filter((x) => !DRAWN_BLOCKS[x]
    && !UNPLACEABLE[x])) {
    assert.match(s, new RegExp(`- ${id}:`));
  }
  for (const id of ['sdf-solid', 'env-scene']) {
    assert.doesNotMatch(s, new RegExp(`- ${id}:`), id);
  }
  assert.match(s, /- cloth-layer: .*<img src=\(a file of the order\)/);
});
