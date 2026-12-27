// A new "if it exists, read it" look in tools/lib fails here. Where the
// thing read was paid for, it goes through keptPaid (needed-file.mjs): a
// look that fails is not "not there". The looks listed in the fixture stood
// before this rule; the list only gets shorter.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const LIB = new URL('lib/', import.meta.url);
const { files } = JSON.parse(fs.readFileSync(new URL(
  'fixtures/kept-looks.json', import.meta.url), 'utf8'));
const LOOK = new RegExp('existsSync\\(([\\w.]+)\\)\\s*\\)?\\s*'
  + '(\\?|(\\{\\s*(c\\.used\\.add\\(\\w+\\);\\s*)?)?return)'
  + '[^;]{0,80}?readFileSync\\(\\1', 'g');
const count = (text) => [...text.matchAll(LOOK)].length;

test('the guard sees the look it is for', () => {
  assert.equal(count('x = fs.existsSync(f)\n  ? fs.readFileSync(f) : null'),
    1);
  assert.equal(count('if (fs.existsSync(f)) return fs.readFileSync(f);'), 1);
});

test('no new look takes a failed one for an absent file', () => {
  const found = Object.fromEntries(fs.readdirSync(LIB)
    .filter((n) => n.endsWith('.mjs'))
    .map((n) => [n, count(fs.readFileSync(new URL(n, LIB), 'utf8'))])
    .filter(([, c]) => c > 0));
  assert.deepEqual(found, files);
});
