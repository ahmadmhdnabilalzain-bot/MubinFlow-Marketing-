// A floor-guidelines run that ends with a side silent in its talk, and
// nobody starts it again: the real command, with scripted seats, files the
// held row the order's run reads, and the release of that row lets the
// next run close the talk.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { orderRows } from './lib/held-rows.mjs';
import { releasePiece } from './lib/social-held.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SEATS = path.join(ROOT, 'tools/lib/floor-seats-testkit.mts');
const JOB = 'INT-floor-held';

async function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-held-'));
  const jobs = path.join(dir, 'jobs');
  const order = path.join(jobs, JOB, 'order.json');
  fs.mkdirSync(path.dirname(order), { recursive: true });
  fs.writeFileSync(order, JSON.stringify({ jobNumber: JOB }));
  const floor = (await import(pathToFileURL(SEATS).href)).root();
  const run = (quiet) => spawnSync(process.execPath, ['--import', 'tsx',
    'tools/floor-guidelines.mjs', '--members', SEATS, '--root', floor,
    '--parts-dir', path.join(dir, 'parts'), '--job', JOB], { cwd: ROOT,
    encoding: 'utf8', env: { ...process.env, MF_JOBS_ROOT: jobs,
      FG_ROOT: floor, ANTHROPIC_BASE_URL: 'http://127.0.0.1:9',
      QUIET: String(quiet) } });
  const talks = () => JSON.parse(fs.readFileSync(path.join(dir, 'parts',
    'talks.json'), 'utf8')).map((t) => t.state);
  return { jobs, order, run, talks };
}

test('a silent side of a floor-guide talk has a row, and it starts again',
  async () => {
    const w = await world();
    process.env.MF_JOBS_ROOT = w.jobs;
    const first = w.run(1);
    assert.equal(first.status, 1, first.stdout + first.stderr);
    assert.deepEqual(w.talks(), ['answered']);
    const [row, ...more] = orderRows(w.order, JOB);
    assert.deepEqual(more, []);
    assert.deepEqual([row.matter, row.to, row.seat, row.clock],
      ['floor-guide/general-type', 'account-manager', 'creative-director',
        true]);
    assert.match(row.why, /waits for creative-director, who gave no words/);
    // still silent on the next run: the same one row, its time kept
    w.run(0);
    assert.deepEqual(orderRows(w.order, JOB).map((r) => [r.matter, r.at]),
      [[row.matter, row.at]]);
    // the order's clock releases it, and the step is run again
    await releasePiece(path.dirname(w.order), JOB,
      { matter: row.matter, words: '', by: 'clock', clock: true });
    assert.deepEqual(orderRows(w.order, JOB), []);
    const again = w.run(99);
    assert.equal(again.status, 0, again.stdout + again.stderr);
    assert.deepEqual(w.talks(), ['confirmed']);
    assert.deepEqual(orderRows(w.order, JOB), []);
  });
