// A made frame set reaches a flow page as a film does: the build is
// given its folder, the page places the scroll-film block, and the gate
// counts it as made only when it is the record's own frames.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { assemble, assembledFaults } from './lib/web-assemble.mjs';
import { folderDigest, motionFiles, planFromRecords }
  from './lib/rich-media-record.mjs';
import { buildInputs } from './lib/build-assets.mjs';

register();
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sf-'));
const put = (dir, f, b) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
  fs.writeFileSync(path.join(dir, f), b);
};
const frameDir = () => {
  const dir = path.join(temp(), 'seq');
  put(dir, 'set.json', '{"desk":2,"phone":2}');
  for (const s of ['desk-l', 'desk-s', 'phone']) {
    for (const i of ['000', '001']) put(dir, `${s}/f${i}.avif`, `${s}${i}`);
  }
  put(dir, 'still/desk-0.webp', 'still');
  return dir;
};
// as the build copies it: assets/<the folder's name>
const copied = (out, dir = frameDir()) => fs.cpSync(dir,
  path.join(out, 'assets/seq'), { recursive: true });
const orderOf = (dir) => ({ client: 'c', records: [
  { artifact: 'website-design', kind: 'make', richMedia: {
    routes: [{ kind: 'made-3d', why: 'the product turns' }],
    references: ['https://example.com'] } },
  { artifact: 'website-motion', kind: 'make', costUsd: 0.1,
    renderedFrom: 'scene.json', files: [],
    frameSet: { dir, digest: folderDigest(dir) } }] });

test('the build is given the frame folder and told the block', () => {
  const dir = frameDir(), order = orderOf(dir);
  assert.deepEqual(motionFiles(order), [dir]);
  const got = buildInputs(order, {}, { ask: () => {} });
  assert.ok(got.files.includes(dir), got.refusal);
  assert.match(got.note, /scroll-film/);
  assert.match(got.note, /assets\/seq/);
});

test('the gate takes the record\'s frames and no others', async () => {
  const dir = frameDir(), order = orderOf(dir), out = temp();
  copied(out, dir);
  const good = planFromRecords(order, out);
  assert.deepEqual(good.problems, []);
  assert.deepEqual(good.plan.routes[0].files,
    ['assets/seq/still/desk-0.webp']);
  put(out, 'assets/seq/phone/f001.avif', 'another picture');
  assert.match(planFromRecords(order, out).problems.join(' '),
    /no made-3d file made for this order/);
});

const page = (props) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + '<title>T</title></head><body><h1>Hi</h1><div data-mf-block='
  + `"scroll-film" data-mf-props='${JSON.stringify(props)}'>`
  + '<img src="assets/seq/still/desk-0.webp" alt="The product"></div>'
  + '</body></html>';

test('the scroll-film block mounts on the order\'s own folder', async () => {
  const out = temp();
  copied(out);
  const files = fs.readdirSync(out, { recursive: true }).filter((f) =>
    fs.statSync(path.join(out, f)).isFile());
  const r = await assemble(page({ folder: 'assets/seq',
    alt: 'The product' }), { dir: out, files });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.deepEqual(r.blocks, ['scroll-film']);
  assert.deepEqual(assembledFaults(r.html, out), []);
  const no = await assemble(page({ folder: 'assets/other', alt: 'x' }),
    { dir: out, files });
  assert.match(no.faults.join(' '), /scroll-film: .*assets\/other/);
});
