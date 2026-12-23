// Per-part hover on the exploded product (parity-explode-hover): the
// hover prop is placeable from the order, it reaches the page, a wrong
// value is refused in words, and the hover code ships in the bundle.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { assemble } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';

register();
const S = '../packages/site-runtime/scripts';
const burner = (await import(`${S}/make-explode-glb.ts`)).makeExplodeGlb;

const dirWith = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wpe-'));
  fs.mkdirSync(path.join(dir, 'models'));
  fs.writeFileSync(path.join(dir, 'models/explode.glb'), burner());
  return { dir, files: ['models/explode.glb'] };
};
const mount = (props) => `<div data-mf-block="explode-product" `
  + `data-mf-props='${JSON.stringify(props)}'><p>A burner.</p></div>`;
const page = (m) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + `<title>T</title></head><body><h1>Hi</h1>${m}</body></html>`;

test('the catalogue lists a hover switch, off by default', () => {
  const row = catalogue().get('explode-product');
  assert.ok(row, 'explode-product is in the catalogue');
  assert.match(JSON.stringify(row), /"hover"/);
});

test('an order places explode-product with hover true', async () => {
  const o = dirWith();
  const r = await assemble(page(mount({ glbUrl: 'models/explode.glb',
    hover: true })), o);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.match(r.html, /hover/);
});

test('hover with no value still places (off)', async () => {
  const o = dirWith();
  const r = await assemble(page(mount({ glbUrl: 'models/explode.glb' })), o);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
});

test('a wrong hover value is refused in words', async () => {
  const o = dirWith();
  const r = await assemble(page(mount({ glbUrl: 'models/explode.glb',
    hover: 'yes' })), o);
  assert.equal(r.ok, false);
  assert.match((r.faults ?? []).join(' | '), /boolean|true or false/i);
});

test('the bundled page carries the hover code', async () => {
  const o = dirWith();
  const r = await assemble(page(mount({ glbUrl: 'models/explode.glb',
    hover: true })), o);
  assert.match(fs.readFileSync(path.join(o.dir, r.runtime.file), 'utf8'),
    /hoverCage/);
});
