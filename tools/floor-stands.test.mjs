// The floor's "stands" asks the two seats like every road: a hard finding
// stays refused with one row, a matter of taste passes with none.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { askedIfStands, holdRuled } from './lib/floor-hold.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { passes } from './lib/talk-state.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/index.ts');

// words the lists know nothing of: the two seats decide what they are
const TIGHT = 'The space under the headline feels tight.';

async function judged(kind, said = TIGHT, print = 'A') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fl-'));
  process.env.MF_JOBS_ROOT = root;
  const out = path.join(root, 'INT-x', 'verdicts', 'verdict.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let asked = 0;
  const ask = async (_role, task) => {
    const mark = lifting(task, kind);
    if (mark) {
      asked += 1;
      return mark;
    }
    if (task.includes('"takes"')) return '{"takes":false,"words":"Fine."}';
    return task.includes('"confirmed"') ? had('I have it.')
      : ruled('It stands as made.', true);
  };
  const seats = judgeSeats({ job: 'INT-x', ask });
  const a = { out, root, job: 'INT-x', kind: 'logo', subject: 'mark' };
  let talk;
  for (let n = 1; n <= 5 && talk?.state !== 'confirmed'; n += 1) {
    talk = await marketingTalkJudged(talkShelf(path.dirname(out)), {
      id: 'floor:logo', client: 'c', channel: 'floor-judge',
      opener: 'creative-director', answerer: 'web-developer',
      at: new Date(Date.now() + n).toISOString(), open: said, words: said,
      ...(n > 1 ? { mended: 'I looked.' } : {}) }, seats);
    talk = (await askedIfStands({ outcome: 'fail', talk },
      { talks: talkShelf(path.dirname(out)), seats }, print)).talk;
    await holdRuled(a, talk);
  }
  const file = path.join(root, 'INT-x', 'people', 'held.json');
  const rows = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  talk = talkShelf(path.dirname(out)).get('floor:logo');
  const shelf = talkShelf(path.dirname(out));
  /** The verdict a later judging of the piece `print` comes to. */
  const again = async (print, outcome = 'pass') => {
    const v = await askedIfStands({ outcome,
      talk: shelf.get('floor:logo') }, { talks: shelf, seats }, print);
    await holdRuled(a, v.talk);
    return { passes: passes(v), rows: fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, 'utf8')) : [] };
  };
  return { talk, rows, asked, again };
}

test('a hard finding let stand: the seats are asked, one row', async () => {
  const { talk, rows, asked } = await judged('defect');
  assert.ok(asked > 0, 'no seat was asked');
  assert.equal(talk.lifted, false);
  assert.equal(passes({ outcome: 'pass', talk }), false);
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.match(rows[0].why, /stands/);
});

test('a matter of taste let stand: lifted, no row', async () => {
  const { talk, rows, asked } = await judged('mood');
  assert.ok(asked > 0, 'no seat was asked');
  assert.equal(talk.lifted, true);
  assert.equal(passes({ outcome: 'pass', talk }), true);
  assert.deepEqual(rows, []);
});

test('a finding the lists call hard: refused with one row', async () => {
  const { talk, rows } = await judged('mood', 'The mark is misspelt.');
  assert.equal(talk.lifted, false);
  assert.equal(passes({ outcome: 'pass', talk }), false);
  assert.equal(rows.length, 1, JSON.stringify(rows));
});

test('a new piece that passes ends it; the refused one back stays out',
  async () => {
    const { again } = await judged('defect');
    const same = await again('A');
    assert.equal(same.passes, false);
    assert.equal(same.rows.length, 1);
    const next = await again('B');
    assert.equal(next.passes, true);
    assert.deepEqual(next.rows, []);
    for (let n = 0; n < 2; n += 1) {
      const back = await again('A');
      assert.equal(back.passes, false);
      assert.equal(back.rows.length, 1, JSON.stringify(back.rows));
    }
    assert.equal((await again('C')).passes, true);
  });
