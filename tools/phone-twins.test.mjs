// A screen's phone version filed beside it reaches the build although the
// order lists only the screen, for every client.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { phoneTwins } from './lib/site-build/step.mjs';
import { typed } from './lib/site-build/pages/type-size.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'twins-'));
const file = (n) => path.join(dir, n);
for (const n of ['a.png', 'a-phone.png', 'b.png']) {
  fs.writeFileSync(file(n), 'x');
}
fs.writeFileSync(file('text.json'), JSON.stringify({ a: { text: 12,
  scale: 2 }, 'a-phone': { text: 14, scale: 2 } }));

test('a twin beside a screen is taken, once', () => {
  assert.deepEqual(phoneTwins([file('a.png'), file('b.png')]),
    [file('a-phone.png')]);
  assert.deepEqual(phoneTwins([file('a.png'), file('a-phone.png')]), []);
});

test('and it carries its own type measure', () => {
  const got = typed({ a: { src: 'a', phone: { src: 'p' } } },
    [{ id: 'a', file: file('a.png') }]);
  assert.equal(got.a.phone.type.text, 14);
});
