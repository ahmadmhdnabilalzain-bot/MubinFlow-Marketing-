// The step-record roads, stopped at every write in turn: the next runs leave
// exactly one row under the job, lose no talk and buy no answer twice. In
// parts, one test file each, so that every file ends within its limit.
import { walkThrow } from './walk-throws.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mock, test } from 'node:test';
import { copyReviewRoad, filmBarRoad, gateRoad, interactionRoad,
  pictureRoad, siteCopyRoad } from './told-testkit.mjs';

/** A write that dies at number `at` (0: none); `n` counts them. */
function dying(at) {
  const count = { n: 0 };
  const mocks = ['writeFileSync', 'renameSync'].map((name) => {
    const real = fs[name];
    return mock.method(fs, name, (...args) => {
      count.n += 1;
      if (count.n === at) throw new Error('DIED');
      return real(...args);
    });
  });
  return { count, restore: () => mocks.forEach((m) => m.mock.restore()) };
}

/** Three runs over 30 hours; the writes of the first die at `at`. */
async function driven(road, at) {
  mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2026-12-26T00:00:00Z') });
  const write = dying(at);
  let writes;
  try {
    await road.run().catch(walkThrow);
    writes = write.count.n;
    write.restore();
    for (const h of [15, 15]) {
      mock.timers.tick(h * 3600_000);
      await road.run().catch(walkThrow);
    }
  } finally {
    write.restore();
    mock.timers.reset();
  }
  return { writes, rows: road.rows(), calls: road.calls() };
}

const roads = {
  'Arabic gate, order': () => gateRoad({ where: 'order', silent: true }),
  'Arabic gate, folder': () => gateRoad({ where: 'folder', silent: true }),
  'site copy': () => siteCopyRoad({ silent: true }),
  'film bar': filmBarRoad,
  'copy review': copyReviewRoad,
  'interaction step': interactionRoad,
  picture: pictureRoad,
};

/** The test of each road named. */
export function crashTests(names) {
  for (const name of names) {
    const make = roads[name];
    test(`${name}: stopped at every write, still one row`, async (t) => {
      const clean = await driven(make(t), 0);
      assert.equal(clean.rows.length, 1, JSON.stringify(clean.rows));
      assert.ok(clean.writes > 0, 'the road writes nothing');
      t.diagnostic(`writes ${clean.writes}, asks ${clean.calls}`);
      const bad = [];
      for (let at = 1; at <= clean.writes; at += 1) {
        const got = await driven(make(t), at);
        const rows = got.rows.length;
        // an answer lost before it was filed may be asked once more
        if (rows !== 1 || got.rows[0]?.order !== clean.rows[0].order
          || got.calls > clean.calls + 1) {
          bad.push(`write ${at}: ${rows} rows, ${got.calls} asks of `
            + `${clean.calls}`);
        }
      }
      assert.deepEqual(bad, []);
    });
  }
}
