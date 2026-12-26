// An order, a record or a talk is written whole: beside, then renamed over
// (lib/atomic-write.mjs). This walk finds a writer that does not.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/** What names an order, a record or a talk in a write. */
const OURS = new RegExp('\\border\\b|order\\.json|ORDER_FILE|recFile|'
  + 'recordFile|recordPath|records\\.json|record\\.json|sidecar|waitFile|'
  + 'client-brief|docFile|envelope|\\btalks?\\b|held\\.json', 'i');
const NOT_ROAD = /test|standin|fixture|-cases|scenario|-live|probe|proof|bench/;

const sources = () => ['.', 'lib'].flatMap((at) => {
  const dir = new URL(`${at}/`, import.meta.url);
  return fs.readdirSync(dir, { recursive: at === 'lib' }).map(String)
    .filter((n) => n.endsWith('.mjs') && !NOT_ROAD.test(n))
    .map((n) => [`${at}/${n}`, fs.readFileSync(new URL(n, dir), 'utf8')]);
});

test('no order, record or talk is written half', () => {
  const half = sources().flatMap(([name, src]) => src
    .matchAll(/writeFileSync\(/g).map((m) => [name,
      src.slice(m.index, m.index + 200).split(';')[0]]).toArray()
    .filter(([, call]) => OURS.test(call))
    .map(([n, call]) => `${n}: ${call.split('\n')[0]}`));
  assert.deepEqual(half, []);
});
