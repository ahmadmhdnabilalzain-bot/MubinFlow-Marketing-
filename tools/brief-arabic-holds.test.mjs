// The brief's Arabic on the shared talk road (LEDGER 5ef): a death after
// any save ends confirmed, buys nothing twice and leaves no row; a seat
// that never answers properly is held with one row; a refused text is
// never filed. Real step, stand-in seats, a moved clock, USD 0.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BRIEF_ARABIC_SEAT, briefArabic, currentArabic }
  from './lib/brief-arabic.mjs';
import { briefWriter } from './lib/brief-arabic-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const LINES = ['Open daily.', 'Next step'];
const BAD = ['يفتح كل يوم سيئ', 'الخطوة التالية سيئ'];
const GOOD = ['يفتح كل يوم', 'الخطوة التالية'];
/** The text under the eye, without what is said of refused ones. */
const work = (q) => q.task.split(' Refused before')[0];
const say = (settled, words = 'As read.') => JSON.stringify({ settled,
  words, putRight: settled, open: settled ? [] : ['line-1', 'line-2']
    .map((id) => ({ id, why: 'wrong sense' })) });

/** `ar`'s lines for the lines `q` asks for. */
const said = (q, ar) => JSON.stringify(JSON.parse(q.task)
  .map((l) => ar[LINES.indexOf(l.replace('daily!', 'daily.'))] ?? ar[0]));

/** One stand-in per move; `odd` overrides a move with what it answers.
 * A maker in a round writes something new each time, unless `still`. */
function seats({ ruledRoad, odd = {}, still = false }) {
  const calls = [];
  let last;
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
    check: (q) => JSON.stringify({ settled: !work(q).includes('سيئ'),
      putRight: !work(q).includes('سيئ'), words: 'As read.' }),
  };
  const ask = async (q) => {
    const m = move(q);
    calls.push({ m, q });
    let text = (odd[m] ?? answers[m])(q);
    if (m === 'maker' && !still && text === last
      && !q.system.includes('The ruling, which you follow')) {
      text = text.replaceAll('سيئ', 'سيئ ا');
    }
    if (m === 'maker') last = text;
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
  const run = async (dieAt = 0, lines = LINES) => {
    const keep = (o) => {
      write(o);
      saves += 1;
      if (saves === dieAt) throw new Error('planted: the run died');
    };
    const r = await briefArabic(read(), lines, 1,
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

const V2 = ['Open daily!', 'Next step'];
const lax = { on: false };
const later = async (t, b, n, lines) => {
  let r;
  for (let i = 0; i < n; i += 1) {
    r = await b.run(0, lines).catch((e) => e);
    if (r.briefArabic) return r;
    t.mock.timers.tick(11 * 60_000);
  }
  return r;
};
const clock = (t) => t.mock.timers.enable({ apis: ['Date'], now: Date.now() });

test('an open talk of old English does not hide the new', async (t) => {
  clock(t);
  let down = true;
  const stand = seats({ ruledRoad: false,
    odd: { read: () => (down ? '' : say(true)) } });
  const b = bench(stand);
  await later(t, b, 3, LINES);
  down = false;
  await later(t, b, 3, V2);
  const asked = stand.calls.length;
  const queued = b.read().arabicQueue.length;
  await later(t, b, 3, V2);
  assert.ok(currentArabic(b.read(), V2), 'the new Arabic is hidden');
  assert.equal(stand.calls.length, asked, 'asked again');
  assert.equal(b.read().arabicQueue.length, queued, 'queued again');
  assert.deepEqual(b.rows(), [], 'the old row stays');
});

for (const [name, then] of [['a new English version', [V2]],
  ['the English going back', [V2, LINES]]]) {
  test(`refused Arabic is never filed after ${name}`, async (t) => {
    clock(t);
    lax.on = false;
    const stand = seats({ ruledRoad: true, odd: {
      maker: (q) => said(q, !lax.on && q.system.includes(
        'The ruling, which you follow') ? GOOD : BAD),
      read: () => say(lax.on),
      check: (q) => JSON.stringify({ words: 'As read.', putRight: true,
        settled: lax.on || !work(q).includes('سيئ') }) } });
    const b = bench(stand);
    await later(t, b, 12, LINES);
    lax.on = true;
    for (const lines of then) await later(t, b, 3, lines);
    const { briefArabic: filed, briefArabicRefused: refused } = b.read();
    assert.ok(!refused.some((x) => x.ar === filed?.ar), filed?.ar);
    assert.notEqual(filed?.ar, BAD.join('\n'));
  });
}

for (const [name, draft] of [['not Arabic', JSON.stringify(LINES)],
  ['short', '["a"]']]) {
  test(`a first draft ${name}: one row, few translations`, async (t) => {
    clock(t);
    const stand = seats({ ruledRoad: false, odd: { maker: () => draft } });
    const b = bench(stand);
    await later(t, b, 165, LINES);
    assert.equal(b.rows().length, 1);
    assert.ok(stand.count('maker') <= 14, `${stand.count('maker')} paid`);
  });
}

test('a mend that is not Arabic, taken by the writer: a row', async (t) => {
  clock(t);
  let n = 0;
  const stand = seats({ ruledRoad: false, odd: {
    maker: (q) => (n++ ? JSON.stringify(JSON.parse(q.task)) : said(q, BAD)),
    read: (q) => say(!work(q).includes('سيئ')) } });
  const b = bench(stand);
  await later(t, b, 165, LINES);
  assert.equal(b.rows().length, 1);
});

test('"stands" never files Arabic the writer refused', async (t) => {
  clock(t);
  const stand = seats({ ruledRoad: true,
    odd: { rule: () => ruled('It goes as it is.', true) } });
  const b = bench(stand);
  await later(t, b, 165, LINES);
  assert.doesNotMatch(b.read().briefArabic?.ar ?? '', /سيئ/);
  const [first] = b.read().talks;
  assert.equal(first.stands, true, 'the manager\'s word is rewritten');
  assert.ok(first.turns.some((x) => x.kind === 'ruling'
    && x.text === 'It goes as it is.'));
  assert.ok(first.turns.some((x) => /a new Arabic text/.test(x.text)));
});

test('after "stands" the maker writes one more, and it is read', async (t) => {
  clock(t);
  const stand = seats({ ruledRoad: true,
    odd: { rule: () => ruled('It goes as it is.', true),
      read: (q) => say(!work(q).includes('سيئ')) } });
  const b = bench(stand);
  const r = await later(t, b, 3, LINES);
  assert.equal(r.briefArabic?.ar, GOOD.join('\n'), String(r));
  assert.deepEqual(b.rows(), []);
});

test('a repeat uses a try and is read once as the same; two hold it',
  async (t) => {
    clock(t);
    const stand = seats({ ruledRoad: true, still: true,
      odd: { maker: (q) => said(q, BAD) } });
    const b = bench(stand);
    await later(t, b, 30, LINES);
    const reads = stand.calls.filter((c) => c.m === 'read');
    assert.equal(reads.length, 2, 'asked again once, while a try is left');
    assert.ok(!reads[0].q.system.includes('the same text'));
    assert.ok(reads[1].q.system.includes('This is the same text'));
    assert.equal(stand.count('rule'), 0);
    assert.equal(stand.count('maker'), 3);
    assert.equal(b.rows().length, 1, JSON.stringify(b.rows()));
    const { why } = b.rows()[0];
    for (const said of [/sent the same text twice/, /"As read\."/,
      /a release, which gives the maker one more try/]) {
      assert.match(why, said);
    }
  });

// reader: after a "stands" that lifts nothing
const spin = async (t, b) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  for (let i = 0; i < 40; i += 1) {
    const r = await b.run().catch((e) => e);
    if (r.briefArabic) return;
    t.mock.timers.tick(11 * 60_000);
  }
};
const stands = (next) => seats({ ruledRoad: true, odd: {
  rule: () => ruled('It goes as it is.', true),
  maker: (q) => said(q, q.system.includes('The ruling, which you follow')
    ? next : BAD),
  read: (q) => (next !== BAD && q.task.includes(next[0])
    ? '{"settled":true,"words":"As read.","open":[]}' : say(false)) } });

test('the same text back is bought once, then only held', async (t) => {
  const stand = stands(BAD);
  const b = bench(stand);
  await spin(t, b);
  assert.equal(b.rows().length, 1);
  const paid = stand.calls.filter((c) => c.m === 'maker'
    && c.q.system.includes('The ruling, which you follow')).length;
  assert.ok(paid <= 2, `${paid} paid translations`);
});

for (const [name, next] of [['a full stop', [`${BAD[0]}.`, BAD[1]]],
  ['one hamza', [BAD[0].replace('سيئ', 'سيء'), BAD[1]]]]) {
  test(`the refused text with ${name} is still refused`, async (t) => {
    const b = bench(stands(next));
    await spin(t, b);
    assert.equal(b.read().briefArabic, undefined);
  });
}

const gone = () => {
  throw Object.assign(new Error('ENOENT'), { code: 'ENOENT',
    path: 'org/pack.md' });
};
for (const m of ['maker', 'read', 'rule']) {
  test(`a file of ours missing at the ${m}: the row says so`, async () => {
    const stand = seats({ ruledRoad: true, odd: { [m]: gone } });
    const b = bench(stand);
    await assert.rejects(b.run(), /ENOENT/);
    const [row] = b.rows();
    assert.match(row.why, /a file of ours is missing: org\/pack\.md/i);
    assert.equal(row.seat, 'operations-manager');
    assert.equal(b.rows().length, 1);
  });
}
