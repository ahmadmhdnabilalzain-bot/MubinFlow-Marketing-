// 4rh: client-facing Arabic is formal unless the client asked for a
// dialect. Every Arabic line of the org store and of the web messages
// is searched for common Gulf markers; a planted one is caught.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dialectIn } from './lib/dialect-markers.mjs';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`,
  import.meta.url), 'utf8'));
const lines = (o, p = '') => (typeof o === 'string' ? [[p, o]]
  : Array.isArray(o) ? [[p, o.join('')]]
    : Object.entries(o ?? {}).flatMap(([k, v]) => lines(v,
      p ? `${p}.${k}` : k)));
const found = (f) => lines(read(f)).filter(([, t]) => dialectIn(t)
  .length > 0).map(([p, t]) => `${p}: ${dialectIn(t)}: ${t}`);
const STORES = ['org/client-arabic/ar.json',
  'apps/web/src/messages/ar.json'];

for (const f of STORES) {
  test(`4rh: client-facing Arabic is formal unless the client asked `
    + `for a dialect (${f})`, () => {
    assert.ok(lines(read(f)).length > 10);
    assert.deepEqual(found(f), []);
  });
}

test('4rh: a planted dialect word is caught in either store', () => {
  const planted = [
    '\u0647\u0630\u0627 \u0645\u0648 \u0644\u0643\u0645.',
    '\u0646\u062d\u062a\u0627\u062c \u0634\u0648\u064a \u0645\u0639\u0644'
      + '\u0648\u0645\u0627\u062a.',
    '\u062c\u0631\u0651\u0628\u0648\u0627 \u0645\u0631\u0629 \u062b\u0627'
      + '\u0646\u064a\u0629.'];
  for (const t of planted) {
    assert.ok(dialectIn(t).length > 0, t);
  }
  // the same check over a store holding one planted line
  for (const f of STORES) {
    const copy = structuredClone(read(f));
    const first = Object.keys(copy)[0];
    const inner = Object.keys(copy[first])[0];
    copy[first][inner] = planted[0];
    const hit = lines(copy).filter(([, t]) => dialectIn(t).length);
    assert.equal(hit.length, 1, f);
  }
  const formal = '\u0644\u0645 \u0646\u062a\u0645\u0643\u0646 \u0645\u0646'
    + ' \u062d\u0641\u0638 \u0647\u0630\u0627.';
  assert.deepEqual(dialectIn(formal), []);
});
