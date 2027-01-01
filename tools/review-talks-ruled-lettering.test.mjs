// Lettering ruled against: the designer is told the ruling and draws once
// more, and the drawing stands only where the judge then takes it.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { had, lifting, ruled, jobTalks } from './lib/had-testkit.mjs';
import { talksAt, upSeats } from './lib/judge-talk.mjs';
import { letteringFiles } from './lib/logo-symbol-ports.mjs';
import { options } from './lib/lettering-draw.mjs';
import { letterName } from './lib/lettering-pick.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { reopen } from './lib/talk-ruling.mjs';
import { openRows } from './lib/held-rows.mjs';

const ORDER = 'Cut the other letter.';
const [first, ...others] = options('inter', 'Zaytoon');
const [other] = others;

async function run(takes) {
  const talks = jobTalks();
  const tasks = [];
  let drawn = 0;
  const got = await letterName({ name: 'Zaytoon', face: 'inter', talks,
    ask: async (task) => {
      tasks.push(task);
      // once ruled on, another of the offered changes each time
      const ruledOnce = task.includes(ORDER);
      const next = ruledOnce ? others[drawn++ % others.length] : first;
      const choice = next.id;
      return JSON.stringify({ choice, why: 'the cut leans like a leaf' });
    },
    judge: async () => {
      const ok = takes && tasks.at(-1).includes(ORDER);
      return { ok, reasons: [ok ? 'it reads well' : 'weak'] };
    },
    up: upSeats(async (_, c) => (c.task.startsWith(TALK_FORM.rule)
      ? ruled(ORDER, false) : had('I have it.'))) });
  return { got, talk: talks.at(-1), tasks };
}

test('the designer is told the ruling and the judge takes it', async () => {
  const { got, talk, tasks } = await run(true);
  assert.equal(got.ok, true, got.faults?.join());
  assert.equal(got.change.letter, other.letter);
  assert.equal(tasks.filter((t) => t.includes(`ruled: ${ORDER}`)).length, 1);
  assert.ok(talk.acted);
  const last = talk.turns.findLast((t) => t.kind === 'confirm'
    && t.by === 'creative-director');
  assert.equal(last.text, 'it reads well');
});

// free work: the judge's no sends it back, and after two the manager is
// asked again for one more drawing (talk-ruling.mjs)
test('a ruled drawing the judge keeps refusing is not used', async () => {
  const { got, talk } = await run(false);
  assert.equal(got.ok, false);
  assert.equal(talk.acted, undefined);
  const tries = talk.turns.filter((t) => /^A try /.test(t.text)).length;
  assert.ok(tries >= 1 && tries <= 3, `${tries} tries`);
});

/** A name drawn in an order folder whose side confirms only once told;
 * the judge never likes it and the ruling lets it stand. */
function inFolder() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lettering-rows-'));
  const w = { talks: jobTalks(), kept: new Map(), has: false, drawn: 0 };
  w.go = () => letterName({ name: 'Zaytoon', face: 'inter', talks: w.talks,
    job: 'INT-1', dir,
    made: { get: (k) => w.kept.get(k), put: (k, v) => w.kept.set(k, v) },
    ask: async () => {
      w.drawn += 1;
      return JSON.stringify({ choice: first.id,
        why: 'the cut leans like a leaf' });
    },
    judge: async () => ({ ok: false, reasons: ['weak'] }),
    up: upSeats(async (_, c) => lifting(c.task) ?? (c.task
      .startsWith(TALK_FORM.rule) ? ruled('It stands.', true)
      : w.has ? had('I have it.')
        : '{"confirmed":false,"words":"Say it again."}')) });
  w.rows = () => openRows(path.join(dir, 'order.json'), 'INT-1');
  w.done = () => fs.rmSync(dir, { recursive: true, force: true });
  return w;
}

test('a ruled talk left unconfirmed: one row from the first run, nothing '
  + 'drawn on a later one', async () => {
  const w = inFolder();
  assert.equal((await w.go()).ok, false);
  assert.equal(w.rows().length, 1);
  const before = w.drawn;
  const held = await w.go();
  assert.equal(w.drawn, before, 'drawn again while held');
  assert.match(held.faults.join(), /is held: .*not confirmed/);
  assert.equal(w.rows().length, 1);
  assert.equal(w.rows()[0].matter, w.talks.at(-1).id);
  w.done();
});

test('held, released, the same drawing goes on and the row goes',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const w = inFolder();
    assert.equal((await w.go()).ok, false);
    assert.equal([...w.kept.values()][0].waiting, true);
    const before = w.drawn;
    w.talks[w.talks.length - 1] = reopen(w.talks.at(-1), 'Ask it now.');
    // released and still silent: it waits, one row, nothing drawn, and
    // the clock comes back to it
    assert.equal((await w.go()).ok, false);
    assert.equal(w.rows().length, 1);
    assert.equal(w.rows()[0].clock, true);
    assert.equal(w.drawn, before, 'drawn while waiting');
    // the seat's next time: ten minutes after its last call
    t.mock.timers.setTime(Date.now() + 11 * 60_000);
    w.has = true;
    const done = await w.go();
    assert.equal(done.ok, true, done.faults?.join());
    assert.equal(w.drawn, before, 'drawn again after the release');
    assert.equal(done.change.letter, first.letter);
    assert.equal([...w.kept.values()][0].waiting, false);
    assert.deepEqual(w.rows(), []);
    w.done();
  });

test('a drawing a talk has taken is not drawn or judged again', async () => {
  const talks = jobTalks();
  const kept = new Map();
  let calls = 0;
  const go = () => letterName({ name: 'Zaytoon', face: 'inter', talks,
    made: { get: (k) => kept.get(k), put: (k, v) => kept.set(k, v) },
    ask: async () => {
      calls += 1;
      return JSON.stringify({ choice: first.id,
        why: 'the cut leans like a leaf' });
    },
    judge: async () => {
      calls += 1;
      return { ok: true, reasons: ['clear'] };
    } });
  assert.equal((await go()).ok, true);
  const before = calls;
  assert.equal((await go()).ok, true);
  assert.equal(calls, before);
});

test('the drawing kept on file is the one a later run goes on with',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lettering-kept-'));
    let drawn = 0;
    // each run reads its talks and drawings from the order's files anew
    const go = () => letterName({ name: 'Zaytoon', face: 'inter',
      ...talksAt(path.join(dir, 'order-file', 'lettering-talks.json')),
      made: letteringFiles({ dir }).made,
      ask: async () => {
        drawn += 1;
        return JSON.stringify({ choice: first.id,
          why: 'the cut leans like a leaf' });
      },
      judge: async () => ({ ok: true, reasons: ['clear'] }) });
    const one = await go();
    const two = await go();
    assert.equal(two.ok, true, two.faults?.join());
    assert.deepEqual(two.lettering, one.lettering);
    assert.equal(drawn, 1);
    fs.rmSync(dir, { recursive: true, force: true });
  });

test('a kept drawing counts only for the brief it was drawn from',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lettering-brief-'));
    const orderFile = path.join(dir, 'intake-order.json');
    const intake = path.join(dir, 'intake.json');
    const signed = path.join(dir, 'docs', 'client-brief.json');
    fs.mkdirSync(path.dirname(signed));
    fs.writeFileSync(orderFile, JSON.stringify({ intake: { file: intake } }));
    const say = (file, v) => fs.writeFileSync(file, JSON.stringify(v));
    say(intake, { brief: 'a cafe' });
    say(signed, { envelope: { date: '1' }, body: { brief: 'a cafe' } });
    let drawn = 0;
    let judgedOn = 0;
    const talks = jobTalks();
    const go = () => letterName({ name: 'Zaytoon', face: 'inter', talks,
      made: letteringFiles({ dir, orderFile }).made,
      ask: async () => {
        drawn += 1;
        return JSON.stringify({ choice: first.id,
          why: 'the cut leans like a leaf' });
      },
      judge: async () => {
        judgedOn += 1;
        return { ok: true, reasons: ['clear'] };
      } });
    const runs = async () => {
      assert.equal((await go()).ok, true);
      return [drawn, judgedOn];
    };
    assert.deepEqual(await runs(), [1, 1]);
    // signed again with another date: the same brief
    say(signed, { envelope: { date: '2' }, body: { brief: 'a cafe' } });
    assert.deepEqual(await runs(), [1, 1]);
    say(signed, { envelope: {}, body: { brief: 'a bakery' } });
    assert.deepEqual(await runs(), [2, 2]);
    say(intake, { brief: 'a bakery, said anew' });
    assert.deepEqual(await runs(), [3, 3]);
    assert.deepEqual(await runs(), [3, 3]);
    fs.rmSync(dir, { recursive: true, force: true });
  });
