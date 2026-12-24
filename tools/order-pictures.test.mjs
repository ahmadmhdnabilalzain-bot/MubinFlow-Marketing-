// A signer's pictures from the order folder: those a document names and
// those filed under its folder, and nothing from outside.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { orderPictures } from './lib/order-pictures.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'opx-'));

test('pictures under the document folder and by name, inside only', () => {
  const order = tmp();
  const outside = path.join(tmp(), 'secret.png');
  fs.writeFileSync(outside, 'x');
  const dir = path.join(order, 'docs', 'concept-preview', 'warm');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'preview.png'), 'p');
  fs.writeFileSync(path.join(dir, 'notes.txt'), 'n');
  fs.symlinkSync(outside, path.join(order, 'link.png'));
  const o = orderPictures(order, order);
  assert.deepEqual(o.madePictures('concept-preview'),
    ['docs/concept-preview/warm/preview.png']);
  assert.deepEqual(o.madePictures('website-build'), []);
  assert.ok(o.pictureFile('docs/concept-preview/warm/preview.png'));
  assert.equal(o.pictureFile(outside), null);
  assert.equal(o.pictureFile('link.png'), null);
  assert.equal(o.pictureFile('../secret.png'), null);
  assert.equal(o.pictureFile('docs/concept-preview/warm/notes.txt'), null);
});
