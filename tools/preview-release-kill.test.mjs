// A release after two refused takes, the released take then judged good:
// the piece passes with no row left, also where the release run dies at
// any of its writes; a take that never arrived is never called refused.
// Real preview runs, stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { count, out, rows, run, tmp } from './lib/preview-kill-kit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { openRows } from './lib/held-rows.mjs';

const fileWith = (dir, row) => fs.readdirSync(dir, { recursive: true })
  .map((f) => path.join(dir, f)).filter((f) => /held\.json$/.test(f))
  .find((f) => fs.readFileSync(f, 'utf8').includes(row.matter));

/** Two refused runs and the release of the row they left. */
async function released(kind) {
  const dir = tmp();
  for (let n = 0; n < 2; n += 1) await run(kind, dir, 'refused');
  const [row] = rows(dir);
  const order = path.join(path.dirname(fileWith(dir, row)), 'order.json');
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  await releaseRow(order, row.order, { matter: row.matter,
    words: 'One more.', by: 'account-manager' });
  assert.deepEqual(openRows(order, row.order)
    .filter((r) => r.matter === row.matter), []);
  return dir;
}

/** The release run dies at write `nth` (0: not at all), then two clean. */
async function after(kind, nth) {
  const dir = await released(kind);
  const first = await run(kind, dir, 'pass', nth);
  if (nth && first.status !== 9) return false;
  await run(kind, dir, 'pass');
  await run(kind, dir, 'pass');
  const at = `write ${nth}: ${JSON.stringify([count(dir), out(dir),
    rows(dir)])}`;
  const got = out(dir);
  if (got.outcome === 'passed') {
    assert.deepEqual(rows(dir), [], at);
  } else {
    assert.equal(rows(dir).length, 1, at);
    // held only where the released take was lost, and said so
    assert.match(got.reasons.join(' '), /did not arrive/, at);
    assert.doesNotMatch(got.reasons.join(' '), /refused too/, at);
  }
  assert.ok(count(dir).image <= 3, at);
  if (!nth) assert.equal(got.outcome, 'passed', at);
  return true;
}

for (const kind of ['concept', 'card']) {
  test(`${kind}: a released take that passes, passes`, async () => {
    await after(kind, 0);
  });
  test(`${kind}: the release run killed at each write`, async () => {
    let nth = 1;
    for (let more = true; more; nth += 4) {
      const some = await Promise.all([0, 1, 2, 3].map((n) =>
        after(kind, nth + n)));
      more = some.every(Boolean);
    }
    assert.ok(nth > 4);
  });
}
