// depth-relight (T26, T28; unit cap-depth-relight): the block passes
// the owner's UI bans as they stand (no parallax word or class in what
// the catalogue prints), so the catalogue offers it, the build list names it
// as placeable, a stand-in order's concept asks for it, and the page
// that order builds holds it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scanText } from './check-ui-bans.mjs';
import { banOf } from './gen-web-blocks.mjs';
import { blockSection } from './lib/web-block-list.mjs';
import { WEB_BLOCKS } from '../packages/depth-relight/src/web-blocks.ts';
import { assemble, placeable, summaryOf } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';
import { SETS } from './live/web-orders/sets.mjs';

const ID = 'depth-relight';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wdr-'));

test('the bans do not refuse the block, whatever its words', () => {
  const d = WEB_BLOCKS.find((b) => b.id === ID);
  assert.equal(banOf(d), null);
  assert.deepEqual(scanText('index.html', `<div data-mf-block="${ID}" `
    + `data-x='${JSON.stringify(d.props)}'>`), []);
  assert.doesNotMatch(JSON.stringify(d), /parallax/i);
});

test('the catalogue offers it and the build list names it', () => {
  assert.ok(catalogue().get(ID), 'in org/web-blocks.json');
  assert.ok(placeable().some((d) => d.id === ID), 'placeable');
  assert.match(summaryOf(), new RegExp(`^- ${ID}: `, 'm'));
  assert.ok(blockSection().includes(`- ${ID}:`));
});

test('an order picks it and its page builds with the block', async () => {
  const s = SETS.depth;
  assert.deepEqual(s.blocks, [ID]);
  assert.ok(s.concept.heroTreatment.includes(ID));
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'media'));
  const html = '<!doctype html>\n<html lang="en" dir="ltr"><head><title>'
    + 'Majlis Lamps</title></head><body><h1>Majlis Lamps</h1>'
    + `<div data-mf-block="${ID}" data-mf-props='{"strength":0.03}'>`
    + '<img src="media/lamp.png" alt="A brass lamp"></div></body></html>';
  const r = await assemble(html, { dir, files: ['media/lamp.png'] });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.deepEqual(r.blocks, [ID]);
});
