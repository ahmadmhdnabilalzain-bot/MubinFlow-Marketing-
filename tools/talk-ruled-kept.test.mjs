// A talk a manager ruled on stays on the shelf: what is raised after it is
// a talk of its own, never one written over it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { fileHeld } from './lib/held-file.mjs';
import { openRows } from './lib/held-rows.mjs';
import { judgeSeats, onGateShelf, talkShelf } from './lib/talk-shelf.mjs';
import { held } from './lib/talk-ruling.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { pointedText } from './lib/points-testkit.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/talk-verdict.ts');

const kept = (dir) => fs.readdirSync(dir).map((n) =>
  JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')));

/** A shelf whose floor talk has been ruled on and had, and the judge. */
async function ruledShelf(dir = fs.mkdtempSync(path.join(os.tmpdir(),
  'ruled-kept-')), shelf = talkShelf(dir)) {
  const side = { agrees: true };
  const seats = judgeSeats({ job: 'INT-x', ask: async (_role, task) =>
    lifting(task) ?? pointedText(task.includes('"confirmed"')
      ? (side.agrees ? had('I have it.')
      : JSON.stringify({ confirmed: false, words: 'I will not.' }))
      : ruled('Cut the second panel.')) });
  let minute = 0;
  const judge = (words = 'Still crowded.') => marketingTalkJudged(shelf, {
    id: 'f1', client: 'c', channel: 'floor-judge',
    opener: 'creative-director', answerer: 'web-developer',
    at: `2026-01-01T00:${String(minute++).padStart(2, '0')}:00Z`,
    open: words, words, mended: minute > 1 ? 'I moved it.' : undefined },
  seats);
  const untilRuled = async (words) => {
    for (let n = 0; n < 6; n += 1) {
      const t = await judge(words);
      if (t.ruler && t.state === 'confirmed') return t;
    }
    throw new Error('no ruled and confirmed talk was reached');
  };
  return { dir, shelf, side, judge, untilRuled };
}

const rulers = (dir) => kept(dir).filter((t) => t.ruler);
const opening = (t) => t.turns[0].text;

test('a new matter does not replace the ruled talk', async () => {
  const { dir, judge, untilRuled } = await ruledShelf();
  await untilRuled();
  await judge();
  assert.equal(rulers(dir).length, 1, 'the ruled talk is gone');
});

test('two matters, each answered, land on their own talk', async () => {
  const { dir, shelf, untilRuled } = await ruledShelf();
  await untilRuled('Still crowded.');
  await untilRuled('The type is too small.');
  const texts = rulers(dir).map(opening).sort();
  assert.equal(texts.length, 2);
  assert.match(texts[0], /Still crowded/);
  assert.match(texts[1], /too small/);
  // a matter's talks are a line: the first stays, the next is `f1:2`
  assert.match(opening(shelf.get('f1')), /Still crowded/);
  assert.match(opening(shelf.get('f1:2')), /too small/);
});

test('a stop between the two writes loses nothing and copies once',
  async (t) => {
    const { dir, shelf, untilRuled, judge } = await ruledShelf();
    const first = await untilRuled();
    const real = fs.renameSync;
    let writes = 0;
    t.mock.method(fs, 'renameSync', (from, to) => {
      if (++writes === 2) throw new Error('stopped');
      return real(from, to);
    });
    await assert.rejects(judge(), /stopped/);
    t.mock.restoreAll();
    assert.equal(opening(shelf.get('f1')), opening(first));
    await judge();
    assert.equal(rulers(dir).length, 1, 'the ruled talk kept once');
    assert.equal(fs.readdirSync(dir).length, 2);
  });

test('an earlier talk of the id does not drop the held one\'s row',
  async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-kept-job-'));
    const order = path.join(root, 'INT-x', 'order.json');
    fs.mkdirSync(path.dirname(order), { recursive: true });
    fs.writeFileSync(order, JSON.stringify({ jobNumber: 'INT-x' }));
    await onGateShelf(root, 'INT-x', async (shelf) => {
      const dir = path.join(root, 'INT-x', 'talks', 'arabic-gate');
      const w = await ruledShelf(dir, shelf);
      await w.untilRuled('Still crowded.');
      w.side.agrees = false;
      let t;
      for (let n = 0; n < 8 && !(t && held(t)); n += 1) {
        t = await w.judge('The type is too small.');
      }
      assert.ok(held(t), 'the second talk is held');
      fileHeld(order, { matter: 'f1', talk: 'f1', seat: 'creative-director',
        why: 'f1 is held' });
    });
    assert.deepEqual(openRows(order, 'INT-x').map((r) => r.matter), ['f1']);
  });

test('a held later talk of the matter is taken up and stops the run',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-kept-line-'));
    const w = await ruledShelf(dir);
    await w.untilRuled('Still crowded.');
    w.side.agrees = false;
    let t;
    for (let n = 0; n < 8 && !(t && held(t)); n += 1) {
      t = await w.judge('The type is too small.');
    }
    assert.ok(held(t), 'the second talk is held');
    await assert.rejects(unfinished({ shelf: w.shelf, id: 'f1', dir,
      order: 'INT-x', matter: 'f1', rule: async () => ruled('Cut it.'),
      have: async () => '{"confirmed":false,"words":"No."}' }),
    { name: 'TalkHeld' });
  });
