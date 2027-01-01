// The make-judge and loop-review talks when a call breaks or says nothing
// readable: a mend tried twice and then held until released, a first
// judging asked on the clock, and no answer without a word ever taken.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { reopen } from './lib/talk-ruling.mjs';
import { UsageRefusal } from './lib/usage.mjs';

const START = Date.parse('2026-12-01T08:00:00Z');
const MIN = 60_000;
const made = (c) => String(c.task).includes('--- the made thing ---');
const json = (o) => JSON.stringify(o);
const bent = [{ what: 'the handle is bent', where: 'left', rule: 'bar' }];
const faults = (list, c) => json({ adjustments: list, checked:
  c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
const said = (settled, words = settled ? 'Mended.' : 'Still bent.') =>
  json({ settled, words });
const outcome = (text) => json({ outcomes: [{ index: 0, status: 'applied',
  reason: '' }], text });

/** A job folder run; `over` replaces steps, `w.calls` counts them. */
function world(over, { kind = 'picture', take = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'made-fault-'));
  const w = { dir, calls: {}, renders: 0 };
  const count = (name, fn) => (c) => {
    w.calls[name] = (w.calls[name] ?? 0) + 1;
    return fn(c, w);
  };
  const steps = { review: (c) => faults(made(c) ? bent : [], c),
    adjust: () => outcome(`draft v${w.renders + 2}`),
    confirm: () => said(false), rule: () => ruled('Use it.', true),
    have: () => had('I have it.'), ack: () => had('I have it.'), ...over };
  const model = fakeModel(Object.fromEntries(Object.entries(steps)
    .map(([n, f]) => [n, count(n === 'review' ? 'judge' : n, f)])));
  const what = kind === 'picture' ? job({ kind, madeBy: 'web-developer',
    premakeConfig: openGate(), ...(take
      ? { shelf: { dir: path.join(dir, 'shelf'), take } } : {}) }) : job();
  w.run = () => generate(what, { config: config(false), model,
    folder: { dir, job: 'INT-fault' },
    render: async () => {
      w.draw?.();
      return { content: `made ${++w.renders}`, model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from(`x${w.renders}`) }] };
    } })
    .then(() => 'delivered', (e) => { w.why = e.message; return 'held'; });
  w.rows = () => {
    const file = path.join(dir, 'held.json');
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))
      .filter((r) => r.kind === 'held') : [];
  };
  return w;
}

/** A person releases the held talk on the loop's part file. */
function release(dir) {
  const at = path.join(dir, 'talks', fs.readdirSync(path.join(dir, 'talks'))
    .find((n) => n.startsWith('loop-') && !n.includes('waiting')));
  const part = JSON.parse(fs.readFileSync(at, 'utf8'));
  const talks = part.record.talks;
  talks[talks.length - 1] = reopen(talks.at(-1), 'Try again.');
  fs.writeFileSync(at, JSON.stringify(part));
}

/** A run every 10 minutes for 30 hours; the minutes `name` was called. */
async function thirty(w, name) {
  const at = [];
  for (let m = 0; m <= 30 * 60; m += 10) {
    mock.timers.setTime(START + m * MIN);
    const was = w.calls[name] ?? 0;
    await w.run();
    if ((w.calls[name] ?? 0) > was) at.push(m);
  }
  return at;
}

/** `body`, which holds the assertions, under a clock the test moves. */
async function onClock(t, body) {
  mock.timers.enable({ apis: ['Date'], now: START });
  t.after(() => mock.timers.reset());
  await body(t);
}
const clocked = (name, body) => test(name, (t) => onClock(t, body));

const boom = () => { throw new Error('the call never connected'); };
const nothing = () => '';

for (const [how, broke] of [['arrives broken', () => '{"outcomes":[]}']]) {
  for (const kind of ['picture', 'text']) {
    clocked(`a mend that ${how} (${kind}): twice, then held until released`,
      async (t) => {
        let down = true;
        let first = kind === 'text';
        const w = world({ review: (c) => faults(kind === 'text' || made(c)
          ? bent : [], c),
        adjust: (c, me) => {
          // the sheet's own first mend is the loop's, not the talk's
          if (first) { first = false; return outcome('draft v2'); }
          return down ? broke(c) : outcome(`draft v${me.renders + 3}`);
        },
        confirm: () => (down ? said(false) : said(true)) }, { kind });
        await thirty(w, 'adjust');
        t.diagnostic(`${kind} mend ${how}: calls ${w.calls.adjust}; rows ${
          w.rows().length}`);
        const tries = kind === 'text' ? 3 : 2;
        const paid = w.calls.adjust;
        assert.ok(paid <= tries * 3, `paid ${paid} times`);
        assert.equal(w.rows().length, 1);
        await thirty(w, 'adjust');
        assert.equal(w.calls.adjust, paid, 'held: nothing more is paid');
        down = false;
        release(w.dir);
        await w.run();
        assert.ok(w.calls.adjust > paid, 'released: the mend runs again');
      });
  }
}

for (const [how, broke] of [['throws', boom], ['says nothing', nothing]]) {
  for (const kind of ['picture', 'text']) {
    clocked(`a mend that ${how} (${kind}): one row, asked without end`,
      async (t) => {
        let down = true;
        let first = kind === 'text';
        const w = world({ review: (c) => faults(kind === 'text' || made(c)
          ? bent : [], c),
        adjust: (c, me) => {
          if (first) { first = false; return outcome('draft v2'); }
          return down ? broke(c) : outcome(`draft v${me.renders + 3}`);
        },
        confirm: () => (down ? said(false) : said(true)) }, { kind });
        const at = await thirty(w, 'adjust');
        t.diagnostic(`${kind} mend ${how}: asked at ${at}; rows ${
          w.rows().length}`);
        // rule (c): due 10, 60, 360, 720 minutes after the first, then
        // every six hours; a run in between (one each 10) buys nothing
        assert.deepEqual(at, [0, 10, 60, 360, 720, 1080, 1440, 1800]);
        assert.equal(w.rows().length, 1);
        down = false;
        for (let m = 36; m <= 48 && w.rows().length; m += 6) {
          mock.timers.setTime(START + m * 60 * MIN);
          await w.run();
        }
        assert.deepEqual(w.rows(), [], w.why);
      });
  }
}

test('a mend refused by the spend gate stays a loud throw', async () => {
  const w = world({ adjust: () => {
    throw new UsageRefusal('the cap is reached'); } });
  assert.equal(await w.run(), 'held');
  assert.match(w.why, /the cap is reached/);
  assert.equal(w.rows().length, 1, 'one row says why');
  assert.match(w.rows()[0].why, /the cap is reached/);
});

const unsaid = () => 'hm';
for (const [how, broke] of [['throws', boom], ['says nothing', nothing],
  ['says no verdict', unsaid]]) {
  for (const take of [false, true]) {
    clocked(`a first judging that ${how}${take ? ', shelf that takes' : ''
    }: on the clock, one row, no rebuy`, async (t) => {
      let down = true;
      const w = world({ review: (c) => (made(c)
        ? (down ? broke(c) : faults([], c)) : faults([], c)) }, { take });
      const at = await thirty(w, 'judge');
      t.diagnostic(`first judging ${how}: judged at ${at.join(',')}; renders ${
        w.renders}; rows ${w.rows().length}`);
      assert.deepEqual(at, [0, 10, 60, 360, 720, 1080, 1440, 1800]);
      assert.equal(w.renders, 1);
      assert.equal(w.rows().length, 1);
      down = false;
      mock.timers.setTime(START + 36 * 60 * MIN);
      assert.equal(await w.run(), 'delivered');
      assert.deepEqual(w.rows(), []);
      assert.equal(w.renders, 1);
    });
  }
}

clocked('missed clock times are not made up', async () => {
  const w = world({ review: (c) => (made(c) ? boom() : faults([], c)) });
  await w.run();
  mock.timers.setTime(START + 720 * MIN);
  await w.run();
  const asked = w.calls.judge;
  mock.timers.setTime(START + 721 * MIN);
  await w.run();
  assert.equal(w.calls.judge, asked, 'one ask for the times missed');
});

const EMPTY = ['...', '{}', '{"confirmed":false}', '{"confirmed":true,'
  + '"words":"..."}', 'true'];

clocked('a maker\'s answer with no word is not taken', async () => {
  for (const answer of EMPTY) {
    mock.timers.setTime(START);
    const w = world({ adjust: () => outcome('draft v1'),
      ack: () => answer });
    assert.equal(await w.run(), 'held', answer);
    assert.equal(w.calls.confirm, undefined, `${answer} reached the judge`);
  }
});

clocked('a yes with no word delivers no ruled remake', async () => {
  let ruledYet = false;
  const w = world({
    adjust: (c) => outcome(String(c.task).includes('The ruling')
      ? 'draft straight' : 'draft v1'),
    rule: () => { ruledYet = true; return ruled('Mend it.', false); },
    confirm: (c, me) => (ruledYet && me.renders === 2
      ? '{"settled":true,"words":"..."}' : said(false)) });
  assert.equal(await w.run(), 'held');
});

clocked('loop review: a check of the ruled draft that throws waits for the '
  + 'clock', async (t) => {
  let ruledYet = false;
  let down = true;
  const w = world({ review: (c) => faults(bent, c),
    rule: () => { ruledYet = true; return ruled('Say it shorter.', false); },
    adjust: (c) => outcome(String(c.task).includes('Say it shorter.')
      ? 'draft short' : 'draft v2'),
    confirm: (c) => {
      if (!ruledYet || !String(c.task).includes('draft short')) {
        return said(false);
      }
      return down ? boom() : said(true);
    } }, { kind: 'text' });
  const at = await thirty(w, 'confirm');
  t.diagnostic(`ruled check throws: asked at ${at.join(',')}; rows ${
    w.rows().length}`);
  assert.ok(at.includes(360), 'asked again on the clock');
  assert.equal(w.rows().length, 1);
});

for (const who of ['confirm', 'ack', 'have']) {
  clocked(`a call that throws (${who}): one ask a time on the clock`,
    async (t) => {
      const most = { now: 0, seen: 0 };
      const broke = () => { most.now += 1; return boom(); };
      const over = { confirm: () => said(who !== 'have'),
        [who]: broke };
      if (who === 'have') over.confirm = () => said(false);
      if (who === 'ack') over.adjust = () => outcome('draft v1');
      if (who === 'have') over.review = (c) => faults(bent, c);
      const w = world(over, { kind: who === 'have' ? 'text' : 'picture' });
      const at = [];
      for (let m = 0; m <= 30 * 60; m += 10) {
        mock.timers.setTime(START + m * MIN);
        most.now = 0;
        await w.run();
        if (most.now) at.push(m);
        most.seen = Math.max(most.seen, most.now);
      }
      t.diagnostic(`${who} throws: asked at ${at.join(',')}; most in one `
        + `run ${most.seen}`);
      assert.equal(most.seen, 1);
      assert.deepEqual(at, [0, 10, 60, 360, 720, 1080, 1440, 1800]);
    });
}

const nothingBack = { throws: boom, 'is blank': nothing };
for (const [how, broke] of Object.entries(nothingBack)) {
  clocked(`a ruled remake that ${how}: no try is spent, asked on the clock`,
    async () => {
      let down = true;
      let ruledYet = false;
      const w = world({
        adjust: (c) => {
          if (!String(c.task).includes('The ruling')) {
            return outcome('draft v1');
          }
          return down ? broke(c) : outcome('draft straight');
        },
        rule: () => { ruledYet = true; return ruled('Mend it.', false); },
        confirm: (c, me) => said(ruledYet && me.renders === 2) });
      const at = await thirty(w, 'adjust');
      assert.ok(at.filter((m) => m >= 360).length >= 3, `asked at ${at}`);
      assert.equal(w.renders, 1);
      assert.equal(w.rows().length, 1);
      down = false;
      mock.timers.setTime(START + 36 * 60 * MIN);
      assert.equal(await w.run(), 'delivered', w.why);
      assert.equal(w.renders, 2);
      assert.deepEqual(w.rows(), []);
    });
}

clocked('a ruled remake answered in prose is unread: the clock, no try',
  async () => {
    const w = world({
      adjust: (c) => (String(c.task).includes('The ruling') ? 'I will not.'
        : outcome('draft v1')),
      rule: () => ruled('Mend it.', false) });
    const at = await thirty(w, 'adjust');
    assert.ok(at.at(-1) >= 1440, `asked at ${at}`);
    assert.equal(w.renders, 1);
    assert.equal(w.rows().length, 1);
  });

clocked('the spend gate refuses the ruled remake: one row, the gate\'s',
  async () => {
    const w = world({
      adjust: (c) => outcome(String(c.task).includes('The ruling')
        ? 'draft straight' : 'draft v1'),
      rule: () => ruled('Mend it.', false) });
    let refused = 0;
    w.draw = () => {
      if (w.renders < 1) return;
      refused += 1;
      throw new UsageRefusal('the cap is USD 1.0000');
    };
    await thirty(w, 'adjust');
    assert.ok(refused > 0 && refused <= 6, `asked ${refused} times`);
    assert.deepEqual(w.rows().map((r) => r.matter), ['job-1/gate']);
  });
