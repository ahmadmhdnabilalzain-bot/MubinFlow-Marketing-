// Product text in a picture is never drawn too small to read: the build
// measures filed type size times drawn scale.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { layoutFaults } from './lib/site-build/gates.mjs';
import { rowsBox } from './lib/site-build/rows.mjs';
import { panel } from './lib/site-build/pages/panel.mjs';
import { productBody } from './lib/site-build/pages/product.mjs';
import { tooWide, typed } from './lib/site-build/pages/type-size.mjs';
import { plantScreens } from './lib/planted-screens.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'type-'));

const page = (css, style) => '<!doctype html><html lang="en"><head>'
  + '<meta name="viewport" content="width=device-width"><title>t</title>'
  + '</head><body style="margin:0"><img alt="Screen" src="data:image/'
  + 'svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%222880'
  + '%22 height=%221800%22/%3E" width="2880" height="1800" '
  + `data-type="12" data-css="${css}" style="height:auto;${style}">`
  + '</body></html>';

test('planted fault: a desktop drawn small stops the build', async () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'small.html'), page(1440, 'width:50%'));
  fs.writeFileSync(path.join(dir, 'good.html'),
    page(430, 'width:430px;max-width:100%'));
  const { faults } = await layoutFaults(dir, ['small.html', 'good.html']);
  assert.match(faults.get('small.html').join('\n'),
    /768 px: Screen: text draws at 3\.[0-9] px/);
  assert.match(faults.get('small.html').join('\n'), /1440 px: Screen:/);
  assert.deepEqual(faults.get('good.html'), []);
});

test('a filed type size reaches the picture and picks the twin', () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'text.json'), JSON.stringify({
    a: { text: 12, scale: 2 }, 'a-phone': { text: 13, scale: 3 } }));
  const screens = typed({ a: { src: '/a.png', w: 2880, h: 1800,
    phone: { src: '/p.png', w: 1290, h: 2000 } } },
  ['a', 'a-phone'].map((id) => ({ id,
    file: path.join(dir, `${id}.png`) })));
  assert.deepEqual(screens.a.phone.type, { text: 13, scale: 3 });
  assert.equal(tooWide(screens.a), true);
  assert.match(panel(screens.a, 'x', 'A', { measured: true }),
    /data-type="12" data-css="1440"/);
  assert.doesNotMatch(panel(screens.a, 'x', 'A'), /data-type/);
});

test('every screen on the order has its type size filed', () => {
  const order = plantScreens(JSON.parse(fs.readFileSync(
    `${LIVE}/order.json`, 'utf8')));
  const shown = order.screenAssets.filter((a) => !/results|approvals/
    .test(a.id));
  for (const { id, file } of shown) {
    const filed = JSON.parse(fs.readFileSync(path.join(path.dirname(file),
      'text.json'), 'utf8'));
    assert.ok(filed[id]?.text > 0, id);
  }
});

test('a crop that would keep only a heading is refused', async () => {
  const file = path.join(tmp(), 'posts.png');
  // a heading, then one tall card that no row can cross
  await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" '
    + 'width="720" height="730"><rect width="720" height="730" '
    + 'fill="#f4f6f8"/><rect x="20" y="10" width="90" height="22"/><rect '
    + 'x="10" y="60" width="700" height="660" fill="none" stroke="#000" '
    + 'stroke-width="2"/></svg>')).png().toFile(file);
  assert.equal(await rowsBox(file, 0.625), null);
});

test('a wide desktop gives way to its twin beside the words', () => {
  const type = { text: 12, scale: 2 };
  const screen = { src: 'a.png', w: 2880, h: 1800, type, phone: {
    src: 'p.png', w: 1290, h: 2000, type: { text: 12, scale: 3 } } };
  const lead = [{ k: 'h1', t: 'H' }];
  const words = { lead, sections: [[{ k: 'h2', t: 'Quote' }]] };
  const page = { name: 'insurance brokers', doc: { en: words },
    copy: { callsToAction: [] } };
  const group = { product: { en: 'MubinFlow - Insurance Brokers' },
    live: { en: 'Live' }, note: { en: 'Example' }, screens: ['a'] };
  const html = productBody(page, 'en', { screens: { a: screen },
    first: { groups: [group] }, captures: [] }, () => '#');
  assert.match(html, /pp-side pp-phones/);
  assert.match(html, /pp-mobile[^]*?src="p\.png"[^]*?data-css="430"/);
});
