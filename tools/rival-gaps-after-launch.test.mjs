// The after-launch status (LEDGER 4wa, 4we, 4wh): a deferred row names
// the decision and a due date, and does not hold the launch gate.
// Planted faults prove each check can fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFERRALS, SERVICES, fileProblems, launchGate, readGaps }
  from './lib/rival-gaps.mjs';

const clone = (x) => JSON.parse(JSON.stringify(x));
/** A copy of a file with one row deferred, and every other row shut. */
function deferred(service, id, by = '4wa', due = '2027-01-31') {
  const d = clone(readGaps(service));
  for (const r of d.rows) {
    if (r.exception) continue;
    Object.assign(r, { status: 'closed-with-proof', proof: 'LEDGER.md' });
    delete r.deferredBy; delete r.due;
  }
  const row = d.rows.find((r) => r.id === id);
  Object.assign(row, { status: 'after-launch', deferredBy: by, due });
  delete row.proof;
  return { d, row };
}
const ID = 'social-content.feedbird.arabic';

test('the deferrals are 4wa, 4we and 4wh', () => {
  assert.deepEqual(DEFERRALS, ['4wa', '4we', '4wh']);
});

test('an after-launch row with its decision and date passes the gate', () => {
  const { d } = deferred('social-content', ID);
  const g = launchGate('social-content', d);
  assert.deepEqual(g.problems, []);
  assert.deepEqual(g.open, []);
  assert.deepEqual(g.deferred, [ID]);
  assert.equal(g.ok, true);
});

test('planted: after-launch with no deferredBy fails', () => {
  const { d, row } = deferred('social-content', ID);
  delete row.deferredBy;
  const g = launchGate('social-content', d);
  assert.match(g.problems.join('\n'), /after-launch needs deferredBy/);
  assert.equal(g.ok, false);
});

test('planted: a ledger id outside 4wa, 4we, 4wh fails', () => {
  for (const by of ['4wb', '4wd', '4so', 'owner:4me', '', null]) {
    const { d } = deferred('social-content', ID, by);
    assert.match(fileProblems('social-content', d).join('\n'),
      /after-launch needs deferredBy/, String(by));
  }
  for (const by of DEFERRALS) {
    const { d } = deferred('social-content', ID, by);
    assert.deepEqual(fileProblems('social-content', d), [], by);
  }
});

test('planted: after-launch with no due, or a bad date, fails', () => {
  for (const due of [undefined, '', '2027-1-31', '31/01/2027',
    '2027-02-30', 20270131]) {
    const { d, row } = deferred('social-content', ID, '4wa', due);
    if (due === undefined) delete row.due;
    assert.match(fileProblems('social-content', d).join('\n'),
      /after-launch needs a due date/, String(due));
  }
});

test('planted: deferredBy or due on another status fails', () => {
  const { d, row } = deferred('social-content', ID);
  row.status = 'closed-with-proof'; row.proof = 'LEDGER.md';
  assert.match(fileProblems('social-content', d).join('\n'),
    /belong to after-launch rows only/);
});

test('planted: an open row still blocks beside a deferred one', () => {
  const { d } = deferred('social-content', ID);
  const other = d.rows.find((r) => r.id !== ID
    && r.status === 'closed-with-proof');
  other.status = 'open';
  const g = launchGate('social-content', d);
  assert.deepEqual(g.open, [other.id]);
  assert.equal(g.ok, false);
});

test('4wa: every Arabic aspect row is deferred, not open', () => {
  const rows = SERVICES.flatMap((s) => readGaps(s).rows)
    .filter((r) => r.unit === 'owner:4me');
  assert.ok(rows.length >= 41);
  for (const r of rows) {
    assert.equal(r.aspect, 'arabic', r.id);
    assert.equal(r.status, 'after-launch', r.id);
    assert.equal(r.deferredBy, '4wa', r.id);
    assert.equal(r.due, '2027-01-31', r.id);
  }
});

test('4wh: the three video rows are deferred, not excepted', () => {
  const ids = ['video-a.higgsfield.trained-character',
    'video-a.runway.enlarge-new-frames',
    'video-a.primordial-soup.relight-hybrid'];
  const rows = readGaps('social-content').rows;
  for (const id of ids) {
    const r = rows.find((x) => x.id === id);
    assert.equal(r.status, 'after-launch', id);
    assert.equal(r.deferredBy, '4wh', id);
    assert.equal(r.due, '2027-01-31', id);
    assert.equal(r.exception, undefined, id);
  }
});

test('4wd: the two edit-any-time rows are a 4wd exception', () => {
  const rows = readGaps('website').rows;
  for (const id of ['website.figma.cap29', 'website.wix.cap34']) {
    const r = rows.find((x) => x.id === id);
    assert.equal(r.status, 'exception', id);
    assert.equal(r.exception.ledger, '4wd', id);
    assert.equal(r.exception.kind, 'app-edits', id);
  }
});
