// A phone reads the product's own phone screens: the twin filed beside
// each desktop picture, and the further captures a product page shows.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { focusScreens } from './lib/site-build/pages/focus.mjs';
import { panel, phoneFirst, whole } from './lib/site-build/pages/panel.mjs';
import { placed } from './lib/site-build/pages/product.mjs';
import { productOf } from './lib/site-build/pages/product-facts.mjs';
import { screenAssetsOf } from './lib/preview-screens.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const DIR = 'docs/briefs/site-v3-client/screens/insurance-brokers';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const DESK = 'MubinFlow - Insurance Brokers';

test('each filed screen has its phone twin, listed and labelled', () => {
  const listed = read(`${DIR}/screens.json`);
  const ids = listed.map((r) => r.id);
  for (const s of listed) assert.ok(fs.existsSync(`${DIR}/${s.file}`));
  const wide = ids.filter((id) => !id.endsWith('-phone'));
  assert.ok(wide.includes('broker-quotes'));
  assert.ok(wide.includes('broker-renewals'));
  for (const id of wide) assert.ok(ids.includes(`${id}-phone`), id);
  for (const s of listed) {
    assert.equal(s.label, 'Example: demo with fictional data');
  }
  // no screen or card with a VAT line
  assert.ok(!ids.some((id) => /cover|quotation-/.test(id)));
});

test('the order lists them as the screen list does', () => {
  const order = read('jobs/mubinflow-ae-site/order.json');
  const filed = order.screenAssets.filter((a) => a.product === DESK);
  assert.equal(screenAssetsOf({ screenAssets: filed }).length, 12);
  assert.deepEqual(filed.map((a) => [a.id, a.file]), read(`${DIR}/screens`
    + '.json').map((s) => [s.id, `${DIR}/${s.file}`]));
});

test('a screen takes its twin, and the twin is not cropped', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'twin-'));
  fs.mkdirSync(path.join(out, 'assets'));
  for (const id of ['broker-home', 'broker-home-phone']) {
    await sharp(path.join(DIR, `${id}.webp`)).png()
      .toFile(path.join(out, `assets/${id}.png`));
  }
  const at = (id, w, h) => ({ src: `assets/${id}.png`, w, h });
  const got = await focusScreens(out, {
    'broker-home': at('broker-home', 2880, 1800),
    'broker-home-phone': at('broker-home-phone', 1290, 983) },
  ['broker-home', 'broker-home-phone']);
  const { phone } = got['broker-home'];
  assert.equal(phone.src, 'assets/broker-home-phone.png');
  assert.deepEqual(phone.webp.map((v) => v.w), [645, 1290]);
  assert.equal(got['broker-home-phone'].focus, undefined);
});

const shot = { src: 'a.png', w: 20, h: 10, webp: [{ src: 'a.webp', w: 20 }],
  detail: { src: 'd.png', w: 4, h: 3, webp: { src: 'd.webp', w: 4 } },
  phone: { src: 'p.png', w: 9, h: 7, webp: [{ src: 'p.webp', w: 9 }] } };

test('a phone takes the twin, a wide screen the desktop crop', () => {
  const html = panel(whole(shot), 'pp-shot', 'A', { crop: true });
  assert.match(html, /pp-clean pp-phone/);
  assert.match(html, /max-width:40rem\)" width="9"[^>]*srcset="p\.webp 9w"/);
  assert.doesNotMatch(html, /d\.webp/);
  assert.match(phoneFirst(shot, '<img>'), /p\.webp/);
  assert.equal(phoneFirst({ ...shot, phone: undefined }, '<img>'), '<img>');
});

test('further captures stand beside the sections, not on the desk', () => {
  const ctx = { first: { groups: [{ product: { en: DESK },
    screens: ['broker-home', 'client-claims'] }] },
  screens: { 'broker-home': {}, 'client-claims': {}, 'broker-quotes': {},
    'broker-quotes-phone': {} },
  captures: ['broker-home', 'broker-quotes', 'broker-quotes-phone']
    .map((id) => ({ id, product: DESK })) };
  const p = productOf({ name: 'Insurance Brokers' }, ctx);
  assert.deepEqual(p.screens, ['broker-home', 'client-claims',
    'broker-quotes']);
  const sections = [[{ t: 'How does a quote become a policy?' }],
    [{ t: 'What do your clients see?' }]];
  const at = placed(p, sections);
  assert.equal(at.opening[0], 'broker-home');
  assert.deepEqual(at.scenes, [['broker-quotes'], ['client-claims']]);
});
