// Another hand may write while an answer is being bought: the answer bought
// is kept and used, a note merges, and a talk that keeps changing ends held
// with a row, never on "moved since it was read".
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { tryLock } from './lib/file-lock.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { peopleTalks } from './lib/people-talk.mjs';

const no = { believed: false, words: 'The skin is waxy.' };

/** `hand(talk, n)` is what the other hand does to the talk at ask `n`. */
function order(hand) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-cost-'));
  const file = path.join(dir, 'people', 'talks.json');
  let asks = 0;
  let rulings = 0;
  let haves = 0;
  const talk = peopleTalks({ job: 'J-9', dir, ask: async (c) => {
    asks += 1;
    if (fs.existsSync(file)) {
      const talks = JSON.parse(fs.readFileSync(file, 'utf8'));
      hand(talks[0], asks);
      fs.writeFileSync(file, JSON.stringify(talks));
    }
    if (c.task.startsWith(TALK_FORM.rule)) {
      rulings += 1;
      return { text: ruled('Mend it.', false) };
    }
    if (c.task.startsWith(TALK_FORM.have)) {
      haves += 1;
      return { text: had('I have it.') };
    }
    return { text: had('No.') };
  } });
  const hear = (take) => talk.heard({ key: 'a', verdict: no,
    bytes: Buffer.from(take), carried: null, prompt: 'p' });
  const run = async () => {
    await hear('a1');
    await hear('a2');
    return talk.spent({ key: 'a' });
  };
  const talks = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  return { dir, run, talks, counts: () => ({ rulings, haves }) };
}

const note = (t, n) => t.turns.push({ by: 'account-manager', kind: 'event',
  text: `Note ${n}.`, at: '2026-12-26T00:00:00.000Z' });

test('a note at every ask: one ruling, each side asked once, notes kept',
  async () => {
    const w = order(note);
    await w.run();
    assert.deepEqual(w.counts(), { rulings: 1, haves: 2 });
    const turns = w.talks()[0].turns.map((t) => t.text);
    assert.ok(turns.some((x) => /^Note \d+\.$/.test(x)), 'a note stays');
    assert.ok(turns.includes('Mend it.'), 'the ruling is on the talk');
  });

test('a talk that keeps changing ends held with a row, not on a throw',
  async () => {
    const w = order((t, n) => { t.question = `asked again ${n}`; });
    await assert.rejects(w.run(), (e) => Boolean(e.held));
    const rows = openRows(path.join(w.dir, 'order.json'));
    assert.equal(rows.length, 1);
    assert.match(rows[0].why, /keeps changing/);
  });

test('a wait for the talk file that ends files a held row', async () => {
  const w = order(() => {});
  const file = path.join(w.dir, 'people', 'talks.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const release = tryLock(`${file}.lock`);
  await assert.rejects(w.run(), (e) => Boolean(e.held));
  release();
  const rows = openRows(path.join(w.dir, 'order.json'));
  assert.equal(rows.length, 1);
  assert.match(rows[0].why, /is held by process \d+: waited/);
});
