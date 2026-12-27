// A new look at a kept file fails here until it is classed: where the file
// is what was bought, it goes through boughtBytes (needed-file.mjs).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';

const LIB = new URL('lib/', import.meta.url);
const { files } = JSON.parse(fs.readFileSync(new URL(
  'fixtures/kept-reads.json', import.meta.url), 'utf8'));

/** The looks of each file of `dir` that has any. */
const looksIn = (dir) => Object.fromEntries(fs.readdirSync(dir)
  .filter((n) => n.endsWith('.mjs') && n !== 'needed-file.mjs').sort()
  .map((n) => [n, (fs.readFileSync(new URL(n, dir), 'utf8')
    .match(/\bkept(?:Bytes|Paid|Json|OrWait)\(/g) ?? []).length])
  .filter(([, c]) => c > 0));

test('every look at a kept file by itself is listed', () => {
  const planted = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-'));
  fs.writeFileSync(path.join(planted, 'new.mjs'), 'keptBytes(f);');
  assert.deepEqual(looksIn(pathToFileURL(`${planted}/`)), { 'new.mjs': 1 });
  assert.deepEqual(looksIn(LIB), files);
});
