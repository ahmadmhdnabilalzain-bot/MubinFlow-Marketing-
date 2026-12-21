// Ledger debt, worker 2 (LEDGER 4mx): 4so, the only exceptions to "no
// capability a rival has that we lack" are selling domains or hosting,
// markets outside the UAE, and UGC or shoots until talent is
// registered. The capability map holds no other 4so exception.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXCEPTIONS, SERVICES, fileProblems, readGaps, rowProblems,
} from './lib/rival-gaps.mjs';

test('4so: the 4so exception kinds are exactly the owner\'s three', () => {
  assert.deepEqual([...EXCEPTIONS].sort(),
    ['domains-hosting', 'outside-uae', 'ugc-shoots']);
});

test('4so: no row of the capability map holds any other 4so kind', () => {
  let seen = 0;
  for (const service of SERVICES) {
    const data = readGaps(service);
    if (!data) continue;
    for (const row of data.rows) {
      if (row.exception?.ledger !== '4so') continue;
      seen += 1;
      assert.ok(EXCEPTIONS.includes(row.exception.kind),
        `${service} ${row.id}: ${row.exception.kind}`);
    }
    assert.deepEqual(fileProblems(service, data), [], service);
  }
  assert.ok(seen >= 1, 'the map uses the 4so exceptions');
});

test('4so: planted: a row with another 4so kind is refused', () => {
  const row = { id: 'x.y.z', status: 'exception', gap: 'g',
    exception: { ledger: '4so', kind: 'anything-else', why: 'because' } };
  const p = rowProblems(row, new Set()).join('\n');
  assert.match(p, /an exception names 4so/);
});
