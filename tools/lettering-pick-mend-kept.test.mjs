// A drawing made on a ruling is read after a killed run or a silent judge:
// the designer is not asked to draw it again (lettering-pick).
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/logo-tsx.mjs';
import { options } from './lib/lettering-draw.mjs';
import { upSeats } from './lib/judge-talk.mjs';
import { letterName } from './lib/lettering-pick.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { upWords } from './talk-probes/version-kit.mjs';

const pick = options('inter', 'Zaytoon')[0].id;

/** The judge takes only a drawing made on the ruling; its reading of that
 * one is silent `hush` times, or the run is killed at it. */
async function road(t, { hush = 0, kill = false }) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'letter-mend-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J1"}');
  // what a run saved outlives it
  let talks = [];
  let drawings = new Map();
  let first;
  let quiet = hush;
  let die = kill;
  let dead;
  let ruledAsks = 0;
  let rulings = 0;
  // asked a second time, the manager reads in the judge's place: it stands
  const manager = async (who, c) => {
    if (!c.task.startsWith('Rule on')) return upWords(c.task);
    rulings += 1;
    return rulings === 1 ? upWords(c.task)
      : '{"stands":true,"words":"It stands."}';
  };
  const judge = async ({ svg }) => {
    first ??= svg;
    if (svg === first) return { ok: false, reasons: ['weak'] };
    if (die) {
      die = false;
      dead = structuredClone({ talks, drawings });
      throw new Error('killed');
    }
    if (quiet) {
      quiet -= 1;
      throw noAnswer('the judge gave no answer');
    }
    return { ok: true, reasons: ['moved'] };
  };
  const ask = async (q) => {
    const told = String(q).includes('The manager ruled');
    if (told) ruledAsks += 1;
    return JSON.stringify({ choice: told ? pick.replace(/\d+$/, '6') : pick,
      why: 'the cut leans like a leaf' });
  };
  let got;
  for (let n = 0; n < 9; n += 1) {
    got = await letterName({ name: 'Zaytoon', face: 'inter', talks, dir,
      job: 'J1', judge, ask,
      made: { get: (k) => drawings.get(k),
        put: (k, v) => drawings.set(k, v) },
      up: upSeats(manager) }).catch((e) => e);
    // a killed run writes nothing more
    if (dead) {
      ({ talks, drawings } = dead);
      dead = undefined;
    }
    t.mock.timers.tick(240 * 3600_000);
  }
  assert.deepEqual([quiet, die], [0, false], 'every fault was met');
  assert.equal(ruledAsks, 1, 'the ruled drawing is drawn once');
  assert.equal(got.ok, true, got.message ?? got.faults?.join('; '));
}

test('a run killed at the reading reads the same drawing',
  (t) => road(t, { kill: true }));
for (const hush of [1, 4]) {
  test(`a judge silent ${hush} times reads the same drawing`,
    (t) => road(t, { hush }));
}
