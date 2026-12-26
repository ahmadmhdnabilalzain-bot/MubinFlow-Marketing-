// A ruled talk whose maker's work cannot meet it still ends where someone
// sees it (LEDGER 5dp): one held row, a bounded number of asks over forty
// runs, and nothing claimed made that was not. Stand-in seats.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { judgeTalk, upSeats } from './lib/judge-talk.mjs';
import { pairTalk } from './lib/pair-talk.mjs';

const RUNS = 40;
const ORDER = 'Set the headline in the heavier face.';

/** A pair talk ruled against, then `RUNS` more runs on `version`. */
async function pair(version) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ends-pair-'));
  const file = path.join(dir, 'row.json');
  fs.writeFileSync(file, '{}');
  let asks = 0;
  const say = async (_agent, c) => {
    asks += 1;
    if (c.task.startsWith('The manager ruled')) {
      return '{"takes":true,"words":"I will set it heavier."}';
    }
    if (c.task.includes('"settled"')) {
      return '{"settled":false,"words":"Still thin."}';
    }
    if (c.task.startsWith('Rule on')) return ruled(ORDER, false);
    return had('I have it.');
  };
  const run = (n, v) => pairTalk(file, { round: n, version: v,
    outcome: 'lose', reasons: { verdict: ['weak type'] } },
  { maker: 'logo-designer', say }).catch(() => {});
  let talk;
  for (let n = 1; n <= 8 && talk?.stands !== false; n += 1) {
    talk = await run(n, 'one');
  }
  for (let n = 0; n < RUNS; n += 1) await run(9 + n, version);
  return { asks, rows: openRows(path.join(dir, 'order.json')) };
}

for (const [how, version] of [['with no version known', undefined],
  ['with the same version', 'one']]) {
  test(`pair talk ${how}: one row, and the asking stops`, async () => {
    const got = await pair(version);
    assert.equal(got.rows.length, 1, `rows after ${RUNS} runs`);
    assert.ok(got.asks < RUNS / 2, `${got.asks} asks`);
  });
}

test('judge talk: a maker that made nothing is not told of as made again',
  async () => {
    const talks = [];
    const up = upSeats(async (_who, { task }) => (task.startsWith('Rule on')
      ? ruled('Cut it.', false) : had('I have it.')));
    for (let n = 0; n < RUNS; n += 1) {
      await judgeTalk(talks, { base: 'INT-h/x', channel: 'media-review',
        material: () => 'the take', opener: 'creative-director',
        answerer: 'web-developer', about: 'the piece', answer: 'v1', up,
        remake: async () => {},
        look: async () => ({ settled: false, words: 'crowded' }) })
        .catch(() => {});
    }
    const claimed = talks.flatMap((t) => t.turns).filter((x) =>
      x.text === 'The work was made again.');
    assert.deepEqual(claimed, []);
  });
