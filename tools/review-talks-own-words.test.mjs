// A talk's question, answer and verdict are the seat's own words: what
// code measured is an event, never a turn (tools/talk-guard.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { namesOf, saidByCode, treeOf } from './lib/talk-guard.mjs';
import { answerReturns, closeReturns }
  from './lib/site-return-talk.mjs';
import { ADULTS, judgePeople } from './lib/people-judge.mjs';
import { peopleTalks } from './lib/people-talk.mjs';

const read = (p) => (fs.existsSync(p)
  ? namesOf(treeOf(fs.readFileSync(p, 'utf8'), p), p, () => null) : null);

function codeWords(file) {
  const p = new URL(file, import.meta.url).pathname;
  const tree = treeOf(fs.readFileSync(p, 'utf8'), p);
  return saidByCode(tree, namesOf(tree, p, read)).map(([line]) => line);
}

for (const file of ['approval-run', 'approval-talks', 'picture-judge',
  'website-interaction', 'concept-edit-talk']) {
  test(`${file}: no turn is written by code`, () => {
    assert.deepEqual(codeWords(`./lib/${file}.mjs`), []);
  });
}

test('people: code\'s adults line steers the remake, it is not said',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'own-'));
    const reply = JSON.stringify({ believed: true, tells: [], change: '',
      youngest: 19 });
    const verdict = await judgePeople({ bytes: Buffer.from('x'),
      models: {}, cut: () => [{ name: 'c.png', bytes: Buffer.from('c') }],
      ask: async (c) => ({ text: c.step === 'locate'
        ? '{"boxes":[]}' : reply }) });
    assert.equal(verdict.change, ADULTS);
    // the look gave no words, so the judge is asked for its own
    const own = 'I refuse it: one person looks nineteen.';
    await peopleTalks({ job: 'J', dir, ask: async () => ({ text: own }) })
      .heard({ key: 'k', verdict, bytes: 'b' });
    const kept = fs.readdirSync(dir, { recursive: true })
      .filter((f) => String(f).endsWith('.json'))
      .map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join();
    assert.match(kept, /looks nineteen/);
    assert.doesNotMatch(kept, /thirty or older/);
    fs.rmSync(dir, { recursive: true, force: true });
  });

test('site-return: a closed point is confirmed in the reviewer\'s words',
  async () => {
    const point = { id: 'g1', by: 'gulf-reader', kind: 'blocking',
      state: 'open', version: 1, text: 'It reads as translated.' };
    const asked = [];
    const ctx = { order: {}, cacheDir: fs.mkdtempSync(path.join(os.tmpdir(),
      'own-')), seat: async ({ step, task }) => {
      asked.push(step);
      return JSON.stringify(step === 'talk-returns'
        ? { verdicts: JSON.parse(task).map(({ id }) => ({ id,
          settled: true, words: 'Now it reads well.' })) }
        : { done: 'Written anew.' });
    } };
    await answerReturns(ctx, {}, { artifact: 'website-copy', version: 2,
      points: [point], done: { g1: 'Written anew.' } });
    await closeReturns(ctx, {}, 'website-copy', { version: 2,
      status: 'signed-off', reviews: [],
      ledger: [{ ...point, state: 'fixed', closedIn: 2 }] });
    assert.deepEqual(asked, ['talk-returns']);
    assert.equal(ctx.order.talks[0].turns.at(-1).text, 'Now it reads well.');
    fs.rmSync(ctx.cacheDir, { recursive: true, force: true });
  });
