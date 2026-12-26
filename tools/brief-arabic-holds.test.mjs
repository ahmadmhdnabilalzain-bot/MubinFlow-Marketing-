// The brief's Arabic on the shared talk road (LEDGER 5ef): a death after
// any save ends confirmed, buys nothing twice and leaves no row; a seat
// that never answers properly is held with one row; a refused text is
// never filed. Real step, stand-in seats, a moved clock, USD 0.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BRIEF_ARABIC_SEAT, briefArabic } from './lib/brief-arabic.mjs';
import { briefWriter } from './lib/brief-arabic-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const LINES = ['Open daily.', 'Next step'];
const BAD = ['يفتح كل يوم سيئ', 'الخطوة التالية سيئ'];
const GOOD = ['يفتح كل يوم', 'الخطوة التالية'];
const say = (settled, words = 'As read.') => JSON.stringify({ settled,
  words, open: settled ? [] : [{ id: 'line-1', why: 'wrong sense' },
    { id: 'line-2', why: 'wrong sense' }] });

/** `ar`'s lines for the lines `q` asks for. */
const said = (q, ar) => JSON.stringify(JSON.parse(q.task)
  .map((l) => ar[LINES.indexOf(l)]));

/** One stand-in per move; `odd` overrides a move with what it answers. */
function seats({ ruledRoad, odd = {} }) {
  const calls = [];
  const move = (q) => {
    const t = `${q.system}${q.task}`;
    if (/"stands"/.test(t)) return 'rule';
    if (/--- the ruling ---/.test(t)) return 'have';
    if (q.seat === BRIEF_ARABIC_SEAT) return 'maker';
    return /^\[/.test(q.task) ? 'read' : 'check';
  };
  const answers = {
    maker: (q) => said(q, !ruledRoad
      || q.system.includes('The ruling, which you follow') ? GOOD : BAD),
    read: () => say(!ruledRoad),
    rule: () => ruled('Say the offer only.', false),
    have: () => had('I have it.'),
    check: (q) => JSON.stringify({ settled: !q.task.includes('سيئ'),
      words: 'As read.' }),
  };
  const ask = async (q) => {
    const m = move(q);
    calls.push({ m, q });
    const text = (odd[m] ?? answers[m])(q);
    return { text };
  };
  return { ask, calls, count: (m) => calls.filter((c) => c.m === m).length };
}

/** An order file and one run of the step on it, as the command does. */
function bench(stand) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bah-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1' }));
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  let saves = 0;
  const write = (o) => fs.writeFileSync(file, JSON.stringify(
    { ...o, approvals: read().approvals }));
  const run = async (dieAt = 0) => {
    const keep = (o) => {
      write(o);
      saves += 1;
      if (saves === dieAt) throw new Error('planted: the run died');
    };
    const r = await briefArabic(read(), LINES, 1,
      { ask: stand.ask, keep, file });
    if (r.order) write(r.order);
    return r;
  };
  return { run, read, saves: () => saves,
    rows: () => read().approvals ?? [] };
}

/** Runs every 11 minutes until the step files or `hours` pass. */
async function hours(t, b, n) {
  let last;
  for (let i = 0; i < n * 60; i += 11) {
    last = await b.run().catch((e) => e);
    if (last.briefArabic) return last;
    t.mock.timers.tick(11 * 60_000);
  }
  return last;
}

for (const ruledRoad of [false, true]) {
  const name = ruledRoad ? 'ruled' : 'plain';
  test(`${name}: a death after any save buys nothing twice`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const clean = seats({ ruledRoad });
    const whole = bench(clean);
    const first = await whole.run();
    assert.equal(first.briefArabic.ar, GOOD.join('\n'));
    for (let k = 1; k <= whole.saves(); k += 1) {
      const stand = seats({ ruledRoad });
      const b = bench(stand);
      await assert.rejects(b.run(k));
      const r = await hours(t, b, 2);
      assert.equal(r.briefArabic?.ar, GOOD.join('\n'), `save ${k}: ${r}`);
      assert.deepEqual(b.rows(), [], `save ${k}: a row stays`);
      assert.ok(stand.count('maker') <= clean.count('maker'),
        `save ${k}: ${stand.count('maker')} translations`);
    }
  });
}

const ODD = {
  'a silent reader': { read: () => '' },
  'a reader that throws': { read: () => { throw new Error('down'); } },
  'a yes with no words': { read: () => say(true, '...') },
  'a flag that is text': { read: () => '{"settled":"true","words":"ok"}' },
  'a silent manager': { rule: () => '' },
  'a manager that throws': { rule: () => { throw new Error('down'); } },
  'a silent side': { have: () => '' },
  'a silent check': { check: () => '' },
  'a check with no words': { check: () => '{"settled":true,"words":"!"}' },
};

for (const [name, odd] of Object.entries(ODD)) {
  test(`30 hours of ${name}: held, one row, few asks`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const stand = seats({ ruledRoad: true, odd });
    const b = bench(stand);
    const r = await hours(t, b, 30);
    assert.equal(r.briefArabic, undefined);
    assert.equal(b.read().briefArabic, undefined);
    assert.equal(b.rows().length, 1, JSON.stringify(b.rows()));
    // 3 askings, then one a wake: 10, 60 and every 360 minutes
    const m = Object.keys(odd)[0];
    assert.ok(stand.count(m) <= 14, `${m} asked ${stand.count(m)} times`);
  });
}

const MAKERS = {
  'the same text': (q) => said(q, BAD),
  nothing: () => '',
  'an empty object': () => '{}',
  'a throw': () => { throw new Error('down'); },
};

for (const [name, maker] of Object.entries(MAKERS)) {
  test(`the maker answers the ruling with ${name}: two tries, a row`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
      let tries = 0;
      const stand = seats({ ruledRoad: true, odd: { maker: (q) => {
        if (!q.system.includes('The ruling, which you follow')) {
          return said(q, BAD);
        }
        tries += 1;
        return maker(q);
      } } });
      const b = bench(stand);
      await hours(t, b, 30);
      assert.equal(tries, 2);
      assert.equal(b.read().briefArabic, undefined);
      assert.equal(b.rows().length, 1, JSON.stringify(b.rows()));
    });
}

test('the refused Arabic reaches the seat whole, with the ruling', async () => {
  const stand = seats({ ruledRoad: true });
  await bench(stand).run();
  const told = stand.calls.findLast((c) => c.m === 'maker').q.system;
  assert.ok(told.includes('Say the offer only.'));
  assert.ok(told.includes(JSON.stringify(BAD)), told);
});

test('a second run gives back what is filed and asks nobody', async () => {
  const stand = seats({ ruledRoad: true });
  const b = bench(stand);
  await b.run();
  const before = stand.calls.length;
  const again = await b.run();
  assert.equal(again.briefArabic.ar, GOOD.join('\n'));
  assert.equal(stand.calls.length, before);
  assert.equal(b.read().briefArabic.ar, GOOD.join('\n'));
});
