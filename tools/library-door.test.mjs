// LEDGER 5ad: no visual enters the design library except through our own
// seats, with generated pictures, the review and the owner's yes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { callsOf, doorFaults } from './lib/library-door.mjs';
import { ourCounts } from './lib/library-parity.mjs';

const { designs } = JSON.parse(fs.readFileSync('org/library-approved.json',
  'utf8'));
const guides = { guides: { opened: ['page-layout'] } };
const calls = new Map([
  ['m', { outcome: 'ok', provider: 'anthropic', pool: guides }],
  ['bare', { outcome: 'ok', provider: 'anthropic', pool: {} }],
  ['p', { outcome: 'ok', provider: 'fal', units: { images: 1 } }],
  ['r', { outcome: 'ok', role: 'creative-director', pool: guides }]]);
const right = { kind: 'section', id: 'a', job: 'j', made: ['m'],
  pictures: ['p'], review: { call: 'r', passed: true }, yes: 'good one' };
const says = (d, ours = { section: 17 }) => doorFaults({ ours,
  designs: d ? [{ ...right, ...d }] : [], callsFor: () => calls,
  ledger: 'Owner: "good one".' }).join('; ');

test('5ad: the library as it stands came through the door', () => {
  assert.deepEqual(doorFaults({ ours: ourCounts('.'), designs,
    callsFor: (job) => callsOf('.', job),
    ledger: fs.readFileSync('LEDGER.md', 'utf8') }), []);
});
test('5ad: a design made, pictured, reviewed and approved enters', () => {
  assert.equal(says({}), '');
});
test('5ad: planted: a design with no record is refused', () => {
  assert.match(says(null), /section: 1 design\(s\) came in with no record/);
});
test('5ad: planted: each missing step is named', () => {
  assert.match(says({ made: [] }), /no call of our seats/);
  assert.match(says({ made: ['x'] }), /not in the job's usage/);
  assert.match(says({ made: ['bare'] }), /opened no guide/);
  assert.match(says({ pictures: [] }), /no generated picture/);
  assert.match(says({ pictures: ['m'] }), /not a generated one/);
  assert.match(says({ review: { call: 'm', passed: true } }), /no review/);
  assert.match(says({ review: { call: 'r' } }), /did not pass/);
  assert.match(says({ yes: 'fine' }), /no yes of the owner/);
});
test('5ad: no open brief asks a worker to make visuals by hand', () => {
  const dir = 'docs/briefs/';
  const bad = fs.readdirSync(dir).filter((f) => /^w-library/.test(f))
    .filter((f) => /You make the designs yourself/i.test(
      fs.readFileSync(dir + f, 'utf8')));
  assert.deepEqual(bad, []);
});
