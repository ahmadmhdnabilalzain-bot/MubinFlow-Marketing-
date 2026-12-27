// The spend gate's no holds a piece with one open row for its order, with
// the gate's reason and what to do; it ends when the picture is made; a run
// that dies before the row files it next time. The real card step and the
// real concept preview, stand-ins only.
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { previewOne } from './lib/preview-run.mjs';
import { concept, facts, PNG, seams, verdict }
  from './lib/preview-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const NO = 'usage refused: the job has reached its cap';
const gateRows = (file, job) => openRows(file, job)
  .filter((r) => r.matter.startsWith('preview-gate:'));

/** `run`, dying at the first write of a held row. */
async function diesAtRow(run) {
  const real = fs.renameSync;
  let died = false;
  fs.renameSync = (from, to) => {
    if (!died && /held\.json$/.test(String(to))) {
      died = true;
      throw new Error('stopped');
    }
    return real.call(fs, from, to);
  };
  try { await run(); } catch { /* the death */ } finally {
    fs.renameSync = real;
  }
  assert.ok(died, 'no row was written');
}

async function holdsAndEnds({ run, n, file, job, rows }) {
  await diesAtRow(run);
  await run();
  await run();
  assert.equal(gateRows(file, job).length, rows,
    JSON.stringify(openRows(file, job)));
  for (const r of gateRows(file, job)) {
    assert.match(r.why, /reached its cap/);
    assert.match(r.why, /run the picture step again/);
  }
  // the clock's look never takes the row away with the gate still shut
  const [row] = gateRows(file, job);
  await releaseRow(file, job, { matter: row.matter, clock: true });
  assert.equal(gateRows(file, job).length, rows);
  n.shut = false;
  await run();
  assert.deepEqual(gateRows(file, job), []);
}

test('card step: the gate refuses a picture', async () => {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  const step = (name) => runCardStep(name, { file, deps,
    jobNumber: 'job-1' });
  await step('concept-cards');
  const n = { shut: true };
  const image = deps.image;
  deps.image = async (q) => {
    if (n.shut) throw new Error(NO);
    return image(q);
  };
  const { shown } = JSON.parse(fs.readFileSync(path.join(path.dirname(file),
    'docs', 'concept-cards.json'), 'utf8'));
  await holdsAndEnds({ run: () => step('card-preview'), n, file,
    job: 'job-1', rows: shown.length });
});

test('concept preview: the gate refuses a picture', async () => {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const i = facts({ orderId: 'o1' }, { m, ledger: { cost: 0 } });
  i.jobsRoot = path.join(i.docs, 'jobs');
  process.env.MF_JOBS_ROOT = i.jobsRoot;
  const s = seams({ verdicts: [verdict('pass')] });
  const n = { shut: true };
  const d = { ...s.d, image: async () => {
    if (n.shut) throw new Error(NO);
    return { png: PNG, costUsd: 0 };
  } };
  await holdsAndEnds({ run: () => previewOne(concept(), i, d), n,
    file: path.join(i.docs, 'order.json'), job: 'INT-test', rows: 1 });
});
