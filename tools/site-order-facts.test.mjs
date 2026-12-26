// Three site rules read what the order says, never a product's or a
// screen's name: how a screen is cropped, and which products are started
// in the client app.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { stageHero, withCrops } from './lib/site-build/stage.mjs';
import { madeSiteOrder, madeSiteDocs } from './lib/made-site.mjs';
import { guardFaults } from './lib/site-guard.mjs';
import { screenAssetsOf } from './lib/preview-screens.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const pic = { src: 'a.webp', w: 100, h: 50 };
const text = { en: 'Stock' };
const group = (ids) => ({ product: text, screens: ids, to: '/stock' });
const hero = (screens) => stageHero([{ k: 'h1', t: 'Hello' }], {
  lang: 'en', direction: 'ltr', screens, links: ['/a', '/b'],
  first: { groups: [group(['one']), group(['two'])] } });

test('a screen is cropped as its record on the order says', () => {
  const crop = { width: 120, top: -12, start: -19, sizes: 230 };
  const html = hero(withCrops({ one: pic, two: pic },
    [{ id: 'one', crop }, { id: 'two' }]));
  const [first, second] = html.split('data-screen=').slice(1);
  assert.match(first, /data-sizes="[^"]* 230vw"/);
  assert.match(first,
    /style="inline-size:120%;margin:-12% 0 0;margin-inline-start:-19%"/);
  assert.match(second, /data-sizes="[^"]* 100vw"/);
  assert.doesNotMatch(second, /style="inline-size/);
});

test('the start of a product opened in the app is counted', async () => {
  const { order } = await madeSiteOrder();
  const plan = (await madeSiteDocs(order))['measurement-plan'].body;
  const faults = (list) => guardFaults(order, 'measurement-plan',
    { body: { ...plan,
      events: { list } } }).join('\n');
  assert.match(faults([{ event: 'lead_form_sent' }]),
    /the start of Nakhla - Bookings has no event/);
  assert.doesNotMatch(faults([{ event: 'lead_form_sent' },
    { event: 'bookings_start_clicked' }]), /has no event|the start of/);
});

test('a crop holds only for the picture it was set on', () => {
  const file = path.join(tempDir('crop-'), 'one.png');
  fs.writeFileSync(file, 'first take');
  const of = createHash('sha256').update('first take').digest('hex')
    .slice(0, 12);
  const order = { screenAssets: [{ id: 'one', product: 'Stock', file,
    crop: { width: 120, top: 0, start: 0, of } }] };
  assert.equal(screenAssetsOf(order).length, 1);
  fs.writeFileSync(file, 'taken again');
  assert.throws(() => screenAssetsOf(order), /is a new picture/);
});
