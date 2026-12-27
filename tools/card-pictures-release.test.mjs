// The client's own cards (card-pictures.mjs): a card the reader always
// faults is held after its two pictures with one row on the order, where
// the Account Manager and the sweep look, and a release with words buys
// exactly one more, written to those words. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { FORM } from './lib/talk-say.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { had } from './lib/had-testkit.mjs';

const WORDS = 'Show the lettering much larger.';
const JOB = 'job-1';

/** What a talk seat says when it answers every move. */
const seatSays = (task) => {
  if (task.startsWith(TALK_FORM.rule)) {
    return '{"stands":false,"words":"Set the type again."}';
  }
  if (task.startsWith(TALK_FORM.have)) return had('I have it.');
  if (task.startsWith(FORM.confirm)) {
    return '{"settled":false,"words":"it is still wrong"}';
  }
  return 'The lettering has to change.';
};

/** A reader that says nothing when asked to confirm, all else answered. */
const readerSilent = (task) => (task.startsWith(FORM.confirm) ? ''
  : seatSays(task));

/** An order whose first card the reader always faults. `talks`: its talk
 * seats answer; else the stand-in's reading is no word of theirs. */
async function faulted(talks) {
  const says = talks === 'silent' ? readerSilent : seatSays;
  const file = cardOrder();
  const root = path.dirname(file);
  process.env.MF_JOBS_ROOT = root;
  const { deps, calls } = standInDeps(file, { failImageFor: 0 });
  const written = [];
  const base = deps.ask;
  deps.ask = (q) => {
    if (q.prompting) written.push(q.task);
    else if (talks && q.channel === 'card-preview') {
      return { text: says(q.task), costUsd: 0 };
    }
    return base(q);
  };
  const step = (name) => runCardStep(name, { file, deps, jobNumber: JOB });
  assert.equal((await step('concept-cards')).ok, true);
  const images = () => calls.filter((c) => c === 'image').length;
  /** Every held row of every list under the order. */
  const filed = () => fs.readdirSync(root, { recursive: true }).map(String)
    .filter((f) => /(held|order)\.json$/.test(f)).flatMap((f) => {
      const v = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
      return (Array.isArray(v) ? v : v.approvals ?? [])
        .filter((r) => r.kind === 'held' && /card-preview/.test(r.matter));
    });
  return { file, step, images, filed, written };
}

test('held after two pictures, one row; a release buys one more',
  async () => {
    const c = await faulted(true);
    for (let n = 0; n < 3; n += 1) await c.step('card-preview');
    // five cards, and one remake of the faulted one
    assert.equal(c.images(), 6);
    sweepHeld(c.file, JOB);
    assert.equal(c.filed().length, 1, JSON.stringify(c.filed()));
    const [row] = openRows(c.file, JOB);
    const asked = c.written.length;
    await releaseRow(c.file, JOB, { matter: row.matter, words: WORDS,
      by: 'account-manager' });
    for (let n = 0; n < 3; n += 1) await c.step('card-preview');
    assert.equal(c.images(), 7, 'exactly one more');
    assert.ok(c.written.slice(asked).some((t) => t.includes(WORDS)));
    assert.equal(c.filed().length, 1, JSON.stringify(c.filed()));
  });

test('a silent talk on a card is told once', async () => {
  const c = await faulted(false);
  for (let n = 0; n < 2; n += 1) await c.step('card-preview');
  sweepHeld(c.file, JOB);
  assert.equal(c.filed().length, 1, JSON.stringify(c.filed()));
});

for (const [name, talks] of [['answering', true], ['silent', 'silent']]) {
  test(`${name} reader: three releases, one picture each, one row always`,
    async () => {
      const c = await faulted(talks);
      for (let n = 0; n < 3; n += 1) await c.step('card-preview');
      for (const [turn, images] of [[1, 7], [2, 8], [3, 9]]) {
        assert.equal(c.filed().length, 1, JSON.stringify(c.filed()));
        const [row] = openRows(c.file, JOB);
        await releaseRow(c.file, JOB, { matter: row.matter,
          words: `${WORDS} (${turn})`, by: 'account-manager' });
        for (let n = 0; n < 3; n += 1) await c.step('card-preview');
        assert.equal(c.images(), images, `release ${turn}`);
        sweepHeld(c.file, JOB);
        assert.equal(c.filed().length, 1, JSON.stringify(c.filed()));
      }
    });
}

// what a death in the middle of a plain write left, on a disk in use
test('a half-written card row is made again from what was paid',
  async () => {
    const c = await faulted(true);
    await c.step('card-preview');
    const dir = path.join(path.dirname(c.file), 'docs', 'card-preview');
    const torn = fs.readdirSync(dir, { recursive: true }).map(String)
      .filter((f) => f.endsWith('check.json'));
    assert.equal(torn.length, 5);
    for (const f of torn) fs.writeFileSync(path.join(dir, f), '{"card":"ca');
    for (let n = 0; n < 2; n += 1) await c.step('card-preview');
    assert.equal(c.images(), 6, 'nothing is bought again');
    assert.equal(c.filed().length, 1, JSON.stringify(c.filed()));
  });

test('a half-written row on a card with no try left does not throw',
  async () => {
    const c = await faulted('silent');
    for (let n = 0; n < 2; n += 1) await c.step('card-preview');
    const [row] = openRows(c.file, JOB);
    await releaseRow(c.file, JOB, { matter: row.matter, words: WORDS,
      by: 'account-manager' });
    for (let n = 0; n < 2; n += 1) await c.step('card-preview');
    const bought = c.images();
    const dir = path.join(path.dirname(c.file), 'docs', 'card-preview');
    for (const f of fs.readdirSync(dir, { recursive: true }).map(String)) {
      if (!f.endsWith('check.json')) continue;
      const half = fs.readFileSync(path.join(dir, f));
      fs.writeFileSync(path.join(dir, f), half.subarray(0, half.length / 2));
    }
    for (let n = 0; n < 2; n += 1) await c.step('card-preview');
    assert.equal(c.images(), bought, 'nothing is bought again');
    assert.equal(c.filed().length, 1, JSON.stringify(c.filed()));
    // that free run is no try: the next release still buys its one
    const [left] = openRows(c.file, JOB);
    await releaseRow(c.file, JOB, { matter: left.matter, words: WORDS,
      by: 'account-manager' });
    for (let n = 0; n < 2; n += 1) await c.step('card-preview');
    assert.equal(c.images(), bought + 1, 'the release buys one');
    assert.equal(c.filed().length, 1, JSON.stringify(c.filed()));
  });

// the two counts at once: a spent row and a ruled talk on the same card
test('one release is one picture, whichever of the two counts it',
  async () => {
    const c = await faulted(true);
    for (let n = 0; n < 2; n += 1) await c.step('card-preview');
    const [talk] = openRows(c.file, JOB);
    const order = JSON.parse(fs.readFileSync(c.file, 'utf8'));
    const ledger = path.join(path.dirname(c.file), 'docs', 'card-preview',
      `pictures-${talk.matter.split('card-preview-')[1]}.json`);
    const spent = { ...order.approvals.find((r) => r.matter === talk.matter),
      matter: `preview-makes:${talk.matter}`, talk: undefined,
      owner: undefined, makes: ledger };
    order.approvals.push(spent);
    fs.writeFileSync(c.file, JSON.stringify(order));
    let bought = c.images();
    for (const matter of [talk.matter, spent.matter]) {
      await releaseRow(c.file, JOB, { matter, words: WORDS,
        by: 'account-manager' });
      for (let n = 0; n < 3; n += 1) await c.step('card-preview');
      assert.equal(c.images(), bought + 1, `release of ${matter}`);
      bought = c.images();
    }
  });
