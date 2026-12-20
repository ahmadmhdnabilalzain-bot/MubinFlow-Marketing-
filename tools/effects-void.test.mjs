// LEDGER 4tl: every earlier "we won" verdict is void. The file says so
// and no rival row cites it; a planted row proves the check can fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SERVICES, fileProblems, readGaps } from './lib/rival-gaps.mjs';

const root = new URL('..', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(`${root}${f}`, 'utf8'));

test('4tl: org/effects-verdicts.json is marked void', () => {
  const v = read('org/effects-verdicts.json');
  assert.equal(v.void?.ledger, '4tl');
  assert.ok(Array.isArray(v.verdicts));
});

test('4tl: no rival row cites the void verdicts', () => {
  for (const s of SERVICES) {
    const hits = readGaps(s).rows.filter((r) =>
      JSON.stringify(r).includes('effects-verdicts')).map((r) => r.id);
    assert.deepEqual(hits, [], s);
  }
});

test('planted 4tl: a row that cites the file is refused', () => {
  const d = structuredClone(readGaps('website'));
  d.rows[0].proof = 'org/effects-verdicts.json';
  d.rows[0].status = 'closed-with-proof';
  assert.match(fileProblems('website', d).join('\n'), /void \(4tl\)/);
  const e = structuredClone(readGaps('website'));
  e.rows[1].ours = ['see org/effects-verdicts.json'];
  assert.match(fileProblems('website', e).join('\n'), /void \(4tl\)/);
});
