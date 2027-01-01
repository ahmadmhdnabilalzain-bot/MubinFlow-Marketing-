// A document made on a ruling is read, though the run that made it
// used the last try and then stopped (make-return).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import 'tsx';
import { counted } from './talk-probes/calls.mjs';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf } from './visual-flow.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, write, writesRead,
} from './lib/make-testkit.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { seesNew, walking } from './talk-probes/plant.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);

const make = (file, artifact, opts, session) => makeDispatch('make', file,
  artifact, opts, { read, write, needsOf, agents, root,
    session: { run: counted((r) => session.run(r)) } });

const fixed = (point) => ({ point, done: 'Put right.' });
const round = (order, v) => [
  submits(briefInput(order, 'for-review', v,
    v > 1 ? [fixed(`s${v - 1}-1`)] : [])),
  signs('demo-bakery', 'client-brief', 'return', v,
    v > 1 ? [`s${v - 1}-1`] : [])];
/** The maker on the ruling: its brief says the change asked for. */
const onRuling = (input) => ({ run: (r) => {
  input.document.body.sectorWords += ` ruled ${Math.random()}`;
  return submits(input).run(r);
} });
/** The one who returned it, on the brief it is handed. */
const onNew = () => ({ run: (r) => says(!walking() || seesNew(r)
  ? '{"settled":true,"words":"Seen."}'
  : '{"settled":false,"words":"the aim is not there"}').run(r) });
const open = () => says('{"settled":false,"words":"the aim is not there"}');

/** A talk's own questions are answered by what they ask, never by the
 * next scripted line: a side that questions the ruling adds askings which
 * no script of makes and signatures foresees. */
const asks = (r, form) => JSON.stringify(r)
  .includes(JSON.stringify(form).slice(1, 60));
const talking = (session) => ({ run: (r) => {
  const two = typeof r.first === 'string' && lifting(r.first);
  if (two) return says(two).run(r);
  if (asks(r, TALK_FORM.rule)) {
    return says(ruled('Mend the aim.', false)).run(r);
  }
  if (asks(r, TALK_FORM.have)) return says(had('I have it.')).run(r);
  return session.run(r);
} });

/** An order with its read signed, then the brief made on `steps`. */
async function run(name, steps, w = workdir(name), opened) {
  const before = process.env.MF_JOBS_ROOT;
  process.env.MF_JOBS_ROOT = w.jobs;
  const log = console.log;
  console.log = () => {};
  try {
    const file = opened ?? openOrder(w.dir);
    const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
    if (!opened) {
      await make(file, 'business-read', opts, inOrder(writesRead(readText()),
        says('VERDICT: approved\nSCORE: 95/100\nOk.')));
    }
    await make(file, 'client-brief', opts,
      talking(inOrder(...steps(read(file)))))
      .catch((e) => e);
    const at = path.join(w.dir, 'docs', 'client-brief-signoff-talks.json');
    const exit = process.exitCode ?? 0;
    // the sign-off command once more on the same order
    // no script is left to replay: the talk's question is what comes next
    const again = (s) => run(name, s ?? (() => ['', '', ''].map(() => says(
      had('I have it.')))), w, file);
    return { exit, order: read(file), talks: JSON.parse(fs.readFileSync(at,
      'utf8')), again };
  } finally {
    console.log = log;
    process.exitCode = 0;
    if (before === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = before;
  }
}

test('make: killed on the second make on the ruling', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  let kept;
  let sets = 0;
  const maker = (v) => ({ run: (r) => {
    sets += 1;
    return onRuling(briefInput(kept, 'for-review', v)).run(r);
  } });
  const up = (o) => { kept = o; return [...round(o, 1),
    ...round(o, 2), ...round(o, 3),
    submits(briefInput(o, 'for-review', 4, [fixed('s3-1')])),
    signs('demo-bakery', 'client-brief', 'pass', 4, ['s3-1']),
    open(), maker(5), open()]; };
  let got = await run('zz-make', up);
  t.mock.timers.tick(3600_000);
  got = await got.again(() => [
    signs('demo-bakery', 'client-brief', 'return', 5, []), maker(6),
    { run: () => { throw new Error('process killed'); } }]);
  for (const h of [1, 7, 30]) {
    t.mock.timers.tick(h * 3600_000);
    got = await got.again(() => [
      signs('demo-bakery', 'client-brief', 'pass', 6, []), onNew(), onNew()]);
    const x = got.talks[0];
    if (x.acted) break;
  }
  assert.equal(sets, 2);
  assert.ok(got.talks[0].acted, 'the second make is read');
});
