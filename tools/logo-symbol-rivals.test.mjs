// A symbol is kept unlike the rivals' logos the client gave at intake.
// Stand-in pictures and ports; nothing is paid.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { rivalPictures, withRivals } from './lib/logo-symbol-rivals.mjs';
import { makeSymbol } from './lib/logo-symbol-road.mjs';
import {
  shapePicture, standInGuide, standInIdea, standInSymbols,
} from './lib/logo-symbol-sample.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rivals-'));
const order = (files) => {
  const dir = fs.mkdtempSync(path.join(tmp, 'order-'));
  fs.mkdirSync(path.join(dir, 'rivals'));
  for (const [name, bytes] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, 'rivals', name), bytes);
  }
  return dir;
};
const symbols = () => standInSymbols(standInGuide(tmp));

test('every picture in the order\'s rivals folder is read', async () => {
  const found = await rivalPictures(order({ 'b.png': shapePicture(1),
    'a.png': shapePicture(3) }));
  assert.deepEqual(found.map((f) => f.id), ['rival a.png', 'rival b.png']);
  assert.deepEqual(await rivalPictures(tmp), []);
});

test('a symbol like a rival picture is refused', async () => {
  const ports = await withRivals(symbols(),
    order({ 'palm.png': shapePicture(3) }));
  const same = await makeSymbol(standInIdea(3), { sector: 'hospitality',
    ports });
  assert.equal(same.ok, false);
  assert.match(same.faults.join(), /looks like rival palm\.png/);
  const other = await makeSymbol(standInIdea(1), { sector: 'hospitality',
    ports });
  assert.equal(other.ok, true, other.faults?.join());
});

test('a rival file that is no picture stops it', async () => {
  await assert.rejects(rivalPictures(order({ 'list.pdf': 'not a picture' })));
});
