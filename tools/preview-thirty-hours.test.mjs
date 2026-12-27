// Thirty hours of hourly reruns, on a clock the test moves, with talk
// seats that say nothing, fail, answer blanks or answer oddly, and a
// picture door that never delivers: two paid pictures at the most, one
// row for the held piece, and the calls stay bounded. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const STORIES = ['silent-talk', 'throws', 'empty', 'odd', 'no-picture'];
const HOUR = 3_600_000;

const rows = (dir) => fs.readdirSync(dir, { recursive: true })
  .filter((f) => /(^|\/)(held|order)\.json$/.test(f))
  .flatMap((f) => {
    const v = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    return (Array.isArray(v) ? v : v.approvals ?? [])
      .filter((r) => r.kind === 'held');
  });

for (const kind of ['concept', 'card']) {
  const run = (await import(`./fixtures/preview-kill-${kind}.mjs`)).default;
  for (const story of STORIES) {
    test(`${kind}, ${story}: thirty hours`, async (t) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hours-'));
      process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
      const calls = {};
      const called = (k) => {
        calls[k] = (calls[k] ?? 0) + 1;
        fs.appendFileSync(path.join(dir, 'calls.log'), `${k}\n`);
      };
      mock.timers.enable({ apis: ['Date'], now: Date.parse(
        '2026-01-01T00:00:00Z') });
      let row;
      for (let hour = 0; hour <= 30; hour += 1) {
        row = await run(dir, story, called);
        mock.timers.tick(HOUR);
      }
      mock.timers.reset();
      t.diagnostic(`${JSON.stringify(calls)} ${rows(dir).length} row(s)`);
      assert.equal(row.outcome, 'held', JSON.stringify(row));
      assert.ok((calls.image ?? 0) <= 2, JSON.stringify(calls));
      assert.ok((calls.writer ?? 0) <= 4, JSON.stringify(calls));
      assert.ok((calls.judge ?? 0) <= 2, JSON.stringify(calls));
      assert.ok((calls.talk ?? 0) <= 40, JSON.stringify(calls));
      assert.equal(rows(dir).length, 1, JSON.stringify(rows(dir)));
    });
  }
}
