// Pictures renamed after their words never take each other's file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { renamePictures } from './lib/site-layer-apply.mjs';

test('audit-finish-pictures: two pictures with the same words keep two '
  + 'files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'names-'));
  fs.mkdirSync(path.join(dir, 'img'));
  for (const n of ['1', '2']) {
    fs.writeFileSync(path.join(dir, `img/IMG_${n}.png`), `picture ${n}`);
  }
  const page = path.join(dir, 'index.html');
  const img = (n) => `<img src="/img/IMG_${n}.png" alt="A birthday cake">`;
  fs.writeFileSync(page, img(1) + img(2));
  const made = renamePictures(dir, { brand: 'Demo' }, [page]);
  assert.equal(new Set(made.map((m) => m.to)).size, 2);
  assert.deepEqual(made.map((m) => fs.readFileSync(path.join(dir, m.to),
    'utf8')), ['picture 1', 'picture 2']);
});
