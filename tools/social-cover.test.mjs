// A cover drawn by code of the client's own screens, for a piece whose
// brief asks to show the product itself (4zb: never the usual first
// picture; most covers are a scene).
import fs from 'node:fs';
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { coverFaults, coverIds, coverTold, drawCover, wholeCover }
  from './lib/social-cover.mjs';
import { layoutReasons } from './lib/social-layout-seam.mjs';
import { pictureSteps } from './lib/social-order-picture.mjs';
import { madeSocialOrder } from './lib/made-social.mjs';
import { openFolderOrder } from './lib/social-order-folder.mjs';
import { memoryRecords } from '../packages/worker-service/src/records.ts';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const root = path.resolve(import.meta.dirname, '..');
const made = madeSocialOrder();
// a product screen is mostly light: a white page with one dark bar
const page = path.join(made.dir, 'screen.png');
await sharp({ create: { width: 1440, height: 900, channels: 3,
  background: '#ffffff' } }).composite([{ input: { create: { width: 1440,
  height: 90, channels: 3, background: '#12302a' } }, top: 0, left: 0 }])
  .png().toFile(page);
const shots = made.order.screenAssets.map((s) => ({ ...s,
  file: path.join(made.dir, `${s.id}.png`) }));
for (const s of shots) fs.copyFileSync(page, s.file);
fs.writeFileSync(path.join(made.dir, 'screens.json'), JSON.stringify(
  shots.map((s) => ({ id: s.id, label: 'Example' }))));
const records = memoryRecords();
await openFolderOrder(records, madeSocialOrder(undefined, {},
  { screenAssets: shots }).dir, ['en']);
const brand = await records.get('social-brand', made.key);
const ASK = `product: ${shots.map((s) => s.id).join(', ')}`;

test('a scene stays a scene; a product cover names its screens', () => {
  assert.equal(coverIds('A baker pulls a tray at dawn.'), null);
  assert.equal(coverIds(ASK).length, 4);
  assert.deepEqual(coverFaults(ASK, brand.screens), []);
  assert.match(coverTold(ASK), /whole, edge to edge/);
});

test('planted: a screen nobody filed goes back to the writer', async () => {
  const w = { kind: 'post', picture: 'product: orders, client-claims, '
    + 'broker-renewals', design: { copy: { en: { headline: 'A' } } } };
  assert.match((await layoutReasons(w, ['en'], brand.screens)).join(),
    /no filed screen: orders/);
  assert.match(coverFaults('product: client-claims', brand.screens).join(),
    /three or four/);
});

test('the cover is drawn, never bought, and shown whole', async () => {
  let paid = 0;
  const { picture } = pictureSteps({ dir: () => '/nowhere',
    make: async () => { paid += 1; },
    cover: (c, o, w) => drawCover(w.picture, brand),
    finish: async () => ({ files: [] }) });
  const r = await picture('c', 'o', 'p1', { kind: 'carousel',
    picture: ASK });
  assert.equal(paid, 0);
  const { width, height } = await sharp(r.bytes).metadata();
  assert.deepEqual([width, height], [2160, 2700]);
  // calm above for the words, the product below
  const part = async (top, height) => sharp(await sharp(r.bytes)
    .extract({ left: 0, top, width: 2160, height }).png().toBuffer())
    .stats(); // stats() alone reads the whole picture
  const calm = await part(0, 1000);
  assert.ok(calm.channels.slice(0, 3).every((x) => x.max < 90));
  const shown = await part(1200, 1300);
  assert.ok(shown.channels.every((x) => x.max > 240));
  const doc = wholeCover({ frames: [{ picture: { source: 'photo',
    crop: [0.1, 0, 0.9, 0.9], scrim: 'top' } }] }, ASK);
  assert.deepEqual(doc.frames[0].picture, { source: 'photo', asIs: true,
    radius: 0,
    box: { x: 0, y: 0, w: 1080, h: 1350 } });
});
