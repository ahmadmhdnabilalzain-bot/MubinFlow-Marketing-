// The judges that passed an answer which judged nothing: each is run on
// such answers, through its own road, and none may pass.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { directorReview } from './lib/app-look/review.mjs';
import { contextOf } from './lib/app-look/seat.mjs';
import { parseRead } from './lib/card-preview-read.mjs';
import { readSheetCheck, sheetTalk } from './lib/document-sheet-talk.mjs';
import { judgingDoors } from './lib/social-order-judge.mjs';
import { resumer } from './lib/social-order-sorted.mjs';
import { askRead } from './lib/unread-ask.mjs';
import { sheetOf } from './lib/document-sheet.mjs';
import { changeRows, openRows } from './lib/held-rows.mjs';

const JUDGED_NOTHING = ['{}', '{"error":"cannot see the pictures"}',
  '{"faults":"cut off at the top"}', '{"faults":{"x":"cut off"}}',
  '{"problems":{"a":["cut off"],"b":[]}}', '[]', '', '"..."'];

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'js-'));
  return { dir, file: path.join(dir, 'order.json') };
}
const rows = (dir) => {
  const under = [path.join(dir, 'people', 'held.json'),
    path.join(dir, 'held.json')];
  const file = under.find((f) => fs.existsSync(f)) ?? under[0];
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
};

test('app-look: two unread answers hold the step on the clock', async () => {
  for (const text of JUDGED_NOTHING) {
    const { dir, file } = order();
    let asked = 0;
    const ask = async () => { asked += 1; return { text }; };
    const ctx = contextOf(file, { job: 'APP-1' }, { ask });
    const run = () => directorReview(ctx, { step: 'screens-1',
      ids: ['a', 'b'], what: 'w', files: [], ask: 'fit?' });
    await assert.rejects(run, /no readable answer/, text);
    assert.equal(asked, 2, text);
    assert.equal(rows(dir).length, 1, text);
    assert.equal(rows(dir)[0].clock, true);
    // run again before the row's time: nothing is bought
    await assert.rejects(run, /no readable answer/, text);
    assert.equal(asked, 2, text);
    // released (by a person or the clock), it asks once
    changeRows(file, 'APP-1', rows(dir)[0].matter, () => null);
    await assert.rejects(run, /no readable answer/, text);
    assert.equal(asked, 3, text);
    assert.equal(rows(dir).length, 1, text);
  }
});

test('app-look: a readable answer after the hold lifts the row', async () => {
  const { dir, file } = order();
  let text = '{}';
  const ctx = contextOf(file, { job: 'APP-1' },
    { ask: async () => ({ text }) });
  const run = () => directorReview(ctx, { step: 'screens-1', ids: ['a'],
    what: 'w', files: [], ask: 'fit?' });
  await assert.rejects(run);
  text = '{"faults":{"a":[]}}';
  changeRows(file, 'APP-1', rows(dir)[0].matter, () => null);
  assert.deepEqual(await run(), { a: [] });
  assert.deepEqual(rows(dir), []);
});

test('the document sheet: an unread check confirms nothing', async () => {
  const bad = ['{}', '{"error":"I could not read the document"}',
    '{"lost":"the price","wrong":[]}', '{"lost":[],"wrong":"2"}'];
  for (const said of bad) {
    assert.equal(readSheetCheck(said).kind, 'unreadable', said);
    const held = { talks: [], sheet: ['a line'], save: async () => {} };
    let asked = 0;
    await assert.rejects(sheetTalk(held, 's/1', 'f', { keep: (x) => x,
      ask: async () => ({ text: '{}' }), mend: async () => [],
      check: async () => { asked += 1; return { ...JSON.parse(said), said }; },
    }), undefined, said);
    assert.equal(held.talks.some((t) => t.state === 'confirmed'), false);
  }
});

test('the card reader: what was asked must be said', () => {
  const lines = ['Headline'];
  const logo = { differences: [] };
  const good = { lines, faults: [], logo,
    screens: [{ id: 'a', differences: [] }] };
  for (const bad of [{ lines, logo }, { ...good, faults: 'soft hand' },
    { ...good, faults: { a: 'x' } }, { ...good, error: 'x' },
    { ...good, faults: [true] }, { ...good, logo: undefined },
    { ...good, logo: { differences: 'redrawn' } },
    { ...good, screens: [] }, { ...good, screens: { id: 'a' } }]) {
    assert.equal(parseRead(JSON.stringify(bad), ['a']), null,
      JSON.stringify(bad));
  }
  assert.ok(parseRead(JSON.stringify({ ...good, note: null }), ['a']));
  // a clean pass carries nothing else
  assert.equal(parseRead(JSON.stringify({ ...good, notes: ['x'] }), ['a']),
    null);
});

test('the helper counts over runs and holds with no verdict', async () => {
  const { dir } = order();
  const run = () => askRead({ root: dir, order: 'J-1', matter: 'J-1/x',
    seat: 'creative-director', ask: async () => 'no',
    read: () => ({ kind: 'unreadable', why: 'nothing' }) });
  await assert.rejects(run, (e) => e.held.clock === true
    && /answer could not be used/.test(e.held.why)
    && /[Rr]elease it and the judge is asked/.test(e.held.why));
  assert.equal(rows(dir)[0].matter, 'J-1/x');
});

test('social: a silent reader holds the order, the writer is not paid',
  async () => {
    const { dir } = order();
    let asked = 0;
    let writes = 0;
    const { seenBy } = judgingDoors({ lay: true, dir: () => dir,
      jobOf: () => 'J-1', resume: resumer(dir, () => 'J-1'),
      briefOf: async () => ({}), door: async (_s, _r, _c, _o, fn) => fn(),
      agents: { repair: async () => { writes += 1; } },
      stranger: async () => { asked += 1; return { unread: true }; } });
    const pic = path.join(dir, 'p.png');
    fs.writeFileSync(pic, 'x');
    await assert.rejects(seenBy('c', 'o', { id: 'p1', kind: 'post' },
      [{ path: pic, mediaType: 'image/png' }]), /no readable answer/);
    assert.equal(asked, 2);
    assert.equal(writes, 0);
    assert.deepEqual(rows(dir).map((r) => [r.matter, r.clock]),
      [['p1/unread-stranger', true]]);
  });

test('the sheet: held is one row for the order, found by the sweep',
  async (t) => {
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
    const before = process.env.MF_JOBS_ROOT;
    process.env.MF_JOBS_ROOT = jobs;
    t.after(() => {
      if (before === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = before;
    });
    const ask = async ({ role }) => ({ text: role === 'client-onboarding'
      ? '{"facts":[{"area":"product","say":"It sorts post","page":1}]}'
      : '{"error":"I could not read the document"}' });
    const run = () => sheetOf({ ask, name: 'a.pdf', doc: 'doc-1',
      order: 'J-1', text: '[Page 1, text layer]\nIt sorts post.',
      keep: { state: {} } });
    await assert.rejects(run, /no readable answer/);
    await assert.rejects(run, /no readable answer/);
    const orderAt = path.join(jobs, 'J-1', 'order.json');
    assert.deepEqual(openRows(orderAt, 'J-1').map((r) => [r.matter,
      r.clock]), [['J-1/unread-doc-1/sheet-1', true]]);
  });

test('app-look: the held row is found by the sweep', async () => {
  const { file } = order();
  const ctx = contextOf(file, { job: 'APP-1' },
    { ask: async () => ({ text: '{}' }) });
  await assert.rejects(directorReview(ctx, { step: 's', ids: ['a'],
    what: 'w', files: [], ask: 'fit?' }));
  assert.equal(openRows(file, 'APP-1').length, 1);
});

test('the clock asks at its time, and a saved answer is never bought',
  async () => {
    const { dir } = order();
    let asked = 0;
    let said = 'no';
    const run = (now) => askRead({ root: dir, order: 'J', matter: 'J/x',
      seat: 'copywriter', now, print: 'p1', ask: async () => { asked += 1;
        return said; },
      read: (a) => (a === 'yes' ? { kind: 'passed', a }
        : { kind: 'unreadable', why: 'no' }) });
    await assert.rejects(run('2026-01-01T00:00:00Z'));
    await assert.rejects(run('2026-01-01T00:09:00Z'));
    assert.equal(asked, 2);
    await assert.rejects(run('2026-01-01T00:10:00Z'));
    assert.equal(asked, 3);
    await assert.rejects(run('2026-01-01T00:30:00Z'));
    assert.equal(asked, 3);
    said = 'yes';
    assert.equal((await run('2026-01-01T01:00:00Z')).a, 'yes');
    assert.equal((await run('2026-01-01T02:00:00Z')).a, 'yes');
    assert.equal(asked, 4);
    assert.deepEqual(rows(dir), []);
  });
