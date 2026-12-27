// A new look at a kept file fails here until it is classed: where the file
// is what was bought, it goes through boughtBytes (needed-file.mjs).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const LIB = new URL('lib/', import.meta.url);
const { files } = JSON.parse(fs.readFileSync(new URL(
  'fixtures/kept-reads.json', import.meta.url), 'utf8'));

test('every look at a kept file by itself is listed', () => {
  const found = Object.fromEntries(fs.readdirSync(LIB)
    .filter((n) => n.endsWith('.mjs') && n !== 'needed-file.mjs').sort()
    .map((n) => [n, (fs.readFileSync(new URL(n, LIB), 'utf8')
      .match(/\bkept(?:Bytes|Paid|Json|OrWait)\(/g) ?? []).length])
    .filter(([, c]) => c > 0));
  assert.deepEqual(found, files);
});
