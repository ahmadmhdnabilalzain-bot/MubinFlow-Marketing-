// A piece made on a ruling is read after a killed run or a silent judge:
// its maker is not handed the ruling again (pair-talk).
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pairTalk } from './lib/pair-talk.mjs';
import { ruledMet } from './lib/judge-talk.mjs';
import { noAnswer } from './lib/seat-silence.mjs';

const ORDER = 'Set the headline in the heavier face.';

function seats(t, answers = {}) {
  const asked = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pair-ruled-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const say = async (agent, c) => {
    asked.push({ agent, task: c.task });
    const met = await answers.meet?.(c);
    if (met !== undefined) return met;
    const { maker = true, asker = true } = answers;
    if (c.task.startsWith('The manager ruled')) {
      return JSON.stringify({ takes: maker,
        words: maker ? 'I will set it heavier.' : 'I will not.' });
    }
    if (c.task.includes('"settled"')) {
      return JSON.stringify({ settled: asker, words: asker
        ? 'It reads well now.' : 'Still thin.' });
    }
    if (c.task.startsWith('Rule on')) {
      return JSON.stringify({ stands: false, words: ORDER });
    }
    if (c.task.includes('confirm')) {
      return '{"confirmed": true, "words": "understood"}';
    }
    return 'noted';
  };
  return { file: path.join(dir, 'row.json'), say, asked };
}
const handed = (asked) => asked.filter((x) => x.agent === 'logo-designer'
  && x.task.startsWith('The manager ruled'));
const lost = (round, version) => ({ round, version, outcome: 'lose',
  reasons: { verdict: ['weak type'] } });

async function ruled(t, answers) {
  const s = seats(t, answers);
  fs.writeFileSync(s.file, '{}');
  let talk;
  const run = async (v) => {
    talk = await pairTalk(s.file, v, { maker: 'logo-designer', say: s.say });
    return talk;
  };
  for (let n = 1; n <= 8 && talk?.stands !== false; n += 1) {
    await run(lost(n, 'one'));
  }
  assert.equal(talk.stands, false);
  return { ...s, run, talk };
}


/** The ruled talk, then the new piece: its reading silent `hush` times,
 * or the run killed at it. */
async function newPiece(t, { hush = 0, kill = false }) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const answers = {};
  const s = await ruled(t, answers);
  let quiet = hush;
  let die = kill;
  let dead;
  answers.meet = (c) => {
    if (!c.task.includes('"settled"')) return undefined;
    if (die) {
      die = false;
      dead = fs.readFileSync(s.file);
      throw new Error('killed');
    }
    if (quiet) {
      quiet -= 1;
      throw noAnswer('the judge gave no answer');
    }
    return undefined;
  };
  let talk;
  for (let n = 0; n < 9; n += 1) {
    talk = await s.run({ ...lost(9 + n, 'two'), outcome: 'win' })
      .catch(() => talk);
    // a killed run writes nothing more
    if (dead) {
      fs.writeFileSync(s.file, dead);
      dead = undefined;
    }
    t.mock.timers.tick(240 * 3600_000);
  }
  assert.deepEqual([quiet, die], [0, false], 'every fault was met');
  assert.equal(handed(s.asked).length, 1, 'the maker is handed it once');
  assert.equal(ruledMet(talk), true, talk.turns.at(-1).text);
}

test('a run killed at the reading reads the same piece',
  (t) => newPiece(t, { kill: true }));
for (const hush of [1, 4]) {
  test(`a reader silent ${hush} times reads the same piece`,
    (t) => newPiece(t, { hush }));
}
