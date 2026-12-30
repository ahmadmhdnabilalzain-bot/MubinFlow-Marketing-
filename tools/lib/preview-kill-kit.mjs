// Kit of the kill tests: a preview run that really dies at each of its file
// writes in turn, then runs twice cleanly: no more than two paid pictures
// ever, at most the one call in flight bought again, a held piece has its
// one row, and nothing refused is shown as passed. Stand-ins only.
import './open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { keptPaid } from './needed-file.mjs';

const KIT = fileURLToPath(new URL('../fixtures/preview-kill-run.mjs',
  import.meta.url));
export const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'kill-'));
export const run = (kind, dir, story, nth = 0) => new Promise((done) => {
  const p = spawn(process.execPath, ['--import', 'tsx', KIT, kind, dir,
    story, String(nth)], { env: { ...process.env,
    MF_JOBS_ROOT: path.join(dir, 'jobs') } });
  let err = '';
  p.stderr.on('data', (x) => { err += x; });
  p.on('close', (status) => done({ status, err }));
});
export const out = (dir) => JSON.parse(fs.readFileSync(`${dir}.out`, 'utf8'));
/** What the door's provider was sent, in a `door-` story. */
export const sent = (dir) => {
  const log = path.join(dir, 'fal.log');
  return keptPaid(log, 'call log', null)?.toString('utf8').split('\n')
    .filter(Boolean).length;
};
export const count = (dir) => ({ ...counted(dir),
  ...(sent(dir) !== undefined && { image: sent(dir) }) });
const counted = (dir) =>
  fs.readFileSync(path.join(dir, 'calls.log'), 'utf8')
  .trim().split('\n').reduce((a, k) => ({ ...a, [k]: (a[k] ?? 0) + 1 }), {});
export const rows = (dir) => fs.readdirSync(dir, { recursive: true })
  .filter((f) => /(^|\/)(held|order)\.json$/.test(f))
  .flatMap((f) => {
    const v = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    return (Array.isArray(v) ? v : v.approvals ?? [])
      .filter((r) => r.kind === 'held');
  });

/** The story run whole, three times: what it costs when nothing dies. */
async function clean(kind, story) {
  const dir = tmp();
  for (let n = 0; n < 3; n += 1) {
    const r = await run(kind, dir, story);
    assert.equal(r.status, 0, r.err);
  }
  return { dir, calls: count(dir), ...out(dir) };
}

async function killedAt(kind, story, nth, whole) {
  const dir = tmp();
  const died = await run(kind, dir, story, nth);
  if (died.status !== 9) return false;
  for (let n = 0; n < 2; n += 1) {
    const r = await run(kind, dir, story);
    assert.equal(r.status, 0, `write ${nth}: ${r.err}`);
  }
  const calls = count(dir);
  const at = `write ${nth}: ${JSON.stringify(calls)} against ${
    JSON.stringify(whole.calls)}; ${JSON.stringify(out(dir))}`;
  assert.ok((calls.image ?? 0) <= 2, at);
  // through the door nothing is ever sent twice
  if (story.startsWith('door-')) {
    assert.ok((calls.image ?? 0) <= whole.calls.image, at);
  }
  // settled, or held with its row: never stopped on the same failure
  assert.doesNotMatch(out(dir).reasons.join(' '),
    /is not a function|Cannot |undefined|half written/, at);
  for (const k of ['writer', 'judge', 'talk']) {
    assert.ok((calls[k] ?? 0) <= (whole.calls[k] ?? 0) + 2, at);
  }
  if (whole.outcome === 'held') assert.equal(out(dir).outcome, 'held', at);
  if (out(dir).outcome === 'held') {
    assert.equal(rows(dir).length, 1, `${at} ${JSON.stringify(rows(dir))}`);
  }
  return true;
}

/** The writes a part walks: every `of`th from `part`, six at a time. */
export const pointsFrom = (part, of, batch) => [0, 1, 2, 3, 4, 5]
  .map((n) => part + 1 + (batch * 6 + n) * of);

/** The kill test of each of `stories` of one kind of preview; `part` of
 * `of` where one file would run too long (preview-kill-parts.test.mjs
 * holds the parts to every point). */
export function killTests(kind, stories, part = 0, of = 1) {
  for (const story of stories) {
    test(`${kind}, ${story}: nothing bought twice, held is told`, async (t) => {
      const whole = await clean(kind, story);
      assert.ok((whole.calls.image ?? 0) <= 2, JSON.stringify(whole));
      const good = story.endsWith('pass');
      assert.equal(whole.outcome, good ? 'passed' : 'held',
        JSON.stringify(whole));
      assert.equal(rows(whole.dir).length, good ? 0 : 1,
        JSON.stringify([whole, rows(whole.dir)]));
      let points = 0;
      for (let batch = 0, more = true; more; batch += 1) {
        const some = await Promise.all(pointsFrom(part, of, batch).map(
          (nth) => killedAt(kind, story, nth, whole)));
        more = some.every(Boolean);
        points += some.filter(Boolean).length;
      }
      t.diagnostic(`${kind}, ${story}: ${points} kill points (part ${
        part + 1} of ${of})`);
      assert.ok(points > 0, 'no write was reached');
    });
  }
}
