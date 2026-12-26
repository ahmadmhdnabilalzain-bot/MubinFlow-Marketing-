// A document ruled "stands" and not yet confirmed by both is not filed.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, write, writesRead,
} from './lib/make-testkit.mjs';

const { makeDispatch } = await import('./lib/visual-flow-make.mjs');
const { needsOf } = await import('./visual-flow.mjs');
const root = path.resolve('.');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const WORDS = 'Say where the customers live.';

const fixed = (point) => ({ point, done: 'Put right.' });
const round = (order, v) => [
  submits(briefInput(order, 'for-review', v,
    v > 1 ? [fixed(`s${v - 1}-1`)] : [])),
  signs('demo-bakery', 'client-brief', 'return', v,
    v > 1 ? [`s${v - 1}-1`] : [])];
const open = () => says('{"settled":false,"words":"the aim is not there"}');
const answer = (settled) => says(JSON.stringify({ settled, words: 'Seen.' }));

/** Version `v` with a sentence the earlier ones do not have. */
const anew = (order, v) => {
  const i = briefInput(order, 'for-review', v);
  const { customers } = i.document.body;
  i.document.body.customers = { ...customers,
    idealCustomerWhere: 'Dubai, within reach of the clinic' };
  return submits(i);
};
const same = (order, v) => submits(briefInput(order, 'for-review', v));

/** Three returns, the seat above signs, the returner is still not
 * content, the manager rules the document is not used. */
const toRuling = (o) => [...round(o, 1), ...round(o, 2), ...round(o, 3),
  submits(briefInput(o, 'for-review', 4, [fixed('s3-1')])),
  signs('demo-bakery', 'client-brief', 'pass', 4, ['s3-1']),
  open(), says(ruled(WORDS, false)), says(had('I have it.')),
  says(had('I have it.'))];

/** `make` run once per list in `runs`, on one order. */
async function play(name, ...runs) {
  const w = workdir(name);
  const before = process.env.MF_JOBS_ROOT;
  const log = console.log;
  process.env.MF_JOBS_ROOT = w.jobs;
  const out = [];
  console.log = (...a) => out.push(a.join(' '));
  const tasks = [];
  try {
    const file = openOrder(w.dir);
    const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
    const make = (artifact, steps) => {
      const s = inOrder(...steps);
      const session = { run: (r) => {
        tasks.push(JSON.stringify(r));
        return s.run(r);
      } };
      return makeDispatch('make', file, artifact, opts, { read, write,
        needsOf, agents, root, session });
    };
    await make('business-read', [writesRead(readText()),
      says('VERDICT: approved\nSCORE: 95/100\nOk.')]);
    const at = path.join(w.dir, 'docs', 'client-brief-signoff-talks.json');
    const got = [];
    for (const steps of runs) {
      if (steps.first) await steps.first(file, w.job);
      const from = tasks.length;
      await make('client-brief', steps(read(file)));
      got.push({ order: read(file), talk: JSON.parse(fs.readFileSync(at,
        'utf8'))[0],
        tasks: tasks.slice(from), out: out.splice(0).join('\n') });
    }
    return got;
  } finally {
    console.log = log;
    process.exitCode = 0;
    if (before === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = before;
    fs.rmSync(w.dir, { recursive: true, force: true });
  }
}

const notHad = () => says('{"confirmed":false,"words":"I do not have it."}');
const stands = (o) => [...toRuling(o).slice(0, -3),
  says(ruled('Use it as it is.', true)),
  ...Array.from({ length: 6 }, notHad)];
const FILED = /AWAITING client-brief|SIGNED client-brief/;
const rows = (r) => (r.order.approvals ?? [])
  .filter((x) => x.kind === 'held').map((x) => x.matter);

test('ruled "stands" and unconfirmed: held with one row, released, filed',
  async () => {
    const free = () => [says(had('I have it.')), says(had('I have it.')),
      says(had('I have it.')), says(had('I have it.'))];
    free.first = async (file, job) => {
      const { matter } = read(file).approvals.find((x) => x.kind === 'held');
      await releaseRow(file, job, { matter, words: 'Ask them again.',
        by: 'the owner' });
    };
    const [a, b, c] = await play('ruled-unhad', stands, () => [], free);
    for (const r of [a, b]) {
      assert.doesNotMatch(r.out, FILED);
      assert.match(r.out, /REFUSED make-.*(held|confirmed)/);
      assert.deepEqual(rows(r), [r.talk.id]);
    }
    assert.equal(b.tasks.length, 0, 'the rerun asks and pays nothing');
    assert.match(c.out, FILED);
    assert.equal(c.talk.state, 'confirmed');
    assert.deepEqual(rows(c), []);
  });
