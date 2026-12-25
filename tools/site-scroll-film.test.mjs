// A made frame set reaches a flow page as a film does: the build is
// given its folder, the page places the scroll-film block, and the gate
// counts it as made only when it is the record's own frames.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { register } from 'tsx/esm/api';
import { chromium } from 'playwright';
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
// the motion step's named copy of the still (a page's picture needs a
// name a reader understands)
const stillBeside = (dir) => {
  const still = path.join(dir, '../product-turning-still.webp');
  fs.copyFileSync(path.join(dir, 'still/desk-0.webp'), still);
  return { still };
};
const orderOf = (dir) => ({ client: 'c', records: [
  { artifact: 'website-design', kind: 'make', richMedia: {
    routes: [{ kind: 'made-3d', why: 'the product turns' }],
    references: ['https://example.com'] } },
  { artifact: 'website-motion', kind: 'make', costUsd: 0.1,
    renderedFrom: 'scene.json', files: [],
    frameSet: { dir, digest: folderDigest(dir), ...stillBeside(dir) } }] });

test('the build is given the frame folder and told the block', () => {
  const dir = frameDir(), order = orderOf(dir);
  const still = path.join(dir, '../product-turning-still.webp');
  assert.deepEqual(motionFiles(order), [dir, still]);
  const got = buildInputs(order, {}, { ask: () => {} });
  assert.ok(got.files.includes(dir), got.refusal);
  assert.match(got.note, /scroll-film/);
  assert.match(got.note, /src="assets\/product-turning-still\.webp"/);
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

const sharp = createRequire(new URL('../packages/site-workspace/'
  + 'package.json', import.meta.url))('sharp');

/** A built page with the block far down (past the browser's own distance
 * for lazy pictures), and real frames. */
async function built() {
  const out = temp();
  const pic = (w, h) => sharp({ create: { width: w, height: h, channels: 3,
    background: '#456' } });
  const dir = path.join(out, 'assets/seq');
  put(dir, 'set.json', '{"desk":8,"phone":8}');
  for (const s of ['desk-l', 'desk-s', 'phone']) {
    for (let i = 0; i < 8; i++) {
      put(dir, `${s}/f00${i}.avif`, await pic(32, 18).avif().toBuffer());
    }
  }
  put(dir, 'still/desk-0.webp', await pic(32, 18).webp().toBuffer());
  const files = fs.readdirSync(out, { recursive: true }).filter((f) =>
    fs.statSync(path.join(out, f)).isFile());
  const html = page({ folder: 'assets/seq', alt: 'x' })
    .replace('<h1>Hi</h1>', '<h1>Hi</h1><div style="height:900vh"></div>')
    .replace('<img ', '<img loading="lazy" ');
  const r = await assemble(html, { dir: out, files });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  fs.writeFileSync(path.join(out, 'index.html'), r.html);
  return out;
}

/** Opens the page; the frame set's files asked so far, by name. */
async function visit(browser, out, o) {
  const p = await browser.newPage(o);
  const asked = [];
  await p.route('http://site.test/**', (route) => {
    const rel = new URL(route.request().url()).pathname.slice(1)
      || 'index.html';
    if (rel.startsWith('assets/seq/')) asked.push(rel.slice(11));
    const type = { html: 'text/html', js: 'text/javascript' }[
      rel.split('.').pop()];
    const file = path.join(out, rel);
    return fs.existsSync(file) ? route.fulfill({ path: file,
      ...(type ? { contentType: type } : {}) })
      : route.fulfill({ status: 404 });
  });
  await p.goto('http://site.test/');
  await p.waitForFunction('window.__mf?.done === true');
  await p.waitForTimeout(300);
  const near = () => p.locator('[data-mf-block]').scrollIntoViewIfNeeded()
    .then(() => p.waitForTimeout(800));
  return { p, asked, near };
}

test('the block loads nothing until it is near; a phone takes the phone '
  + 'set; reduced motion takes one still', async () => {
  const out = await built();
  const browser = await chromium.launch();
  try {
    const phone = await visit(browser, out,
      { viewport: { width: 390, height: 844 } });
    assert.deepEqual(phone.asked, []);
    await phone.near();
    assert.ok(phone.asked.some((f) => f.startsWith('phone/')), 'phone');
    assert.ok(!phone.asked.some((f) => f.startsWith('desk-')), 'no desk');
    const still = await visit(browser, out, { reducedMotion: 'reduce',
      viewport: { width: 1440, height: 900 } });
    await still.near();
    await still.p.mouse.wheel(0, 2000);
    await still.p.waitForTimeout(500);
    const frames = still.asked.filter((f) => f.startsWith('desk-l/'));
    assert.deepEqual([...new Set(frames)], ['desk-l/f000.avif']);
  } finally { await browser.close(); }
});
