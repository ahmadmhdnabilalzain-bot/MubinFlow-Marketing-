// Runs the real signer loop of `make` (make-return): the account manager
// returns the client brief and signs the mended one, or returns it three
// times, the seat above signs and the account manager is never content.
// The sessions are scripted and act through the real tool host and store
// (nothing paid).
import 'tsx';
import { counted } from './calls.mjs';
import { BAKERY_AR } from '../fixtures/talk-probe-samples.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { makeDispatch } from '../lib/visual-flow-make.mjs';
import { recordProblems } from '../lib/visual-flow-records.mjs';
import { needsOf } from '../visual-flow.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, write, writesRead,
} from '../lib/make-testkit.mjs';
import { had, lifting, ruled } from '../lib/had-testkit.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { makes, seesNew, step, walking }
  from './plant.mjs';
import { talkProblems } from '../lib/talks.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '../..');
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
  input.document.body.sectorWords += makes(r);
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
  if (asks(r, TALK_FORM.rule)) return says(ruled('it stands.')).run(r);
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
      talking(inOrder(...steps(read(file)))));
    const at = path.join(w.dir, 'docs', 'client-brief-signoff-talks.json');
    const exit = process.exitCode ?? 0;
    // the sign-off command once more on the same order
    // no script is left to replay: the talk's question is what comes next
    const again = () => run(name, () => ['', '', ''].map(() => says(
      had('I have it.'))), w, file);
    return { exit, order: read(file), talks: JSON.parse(fs.readFileSync(at,
      'utf8')), again };
  } finally {
    console.log = log;
    process.exitCode = 0;
    if (before === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = before;
  }
}

export default async function probe() {
  const good = await run('talk-make', (o) => [...round(o, 1),
    submits(briefInput(o, 'for-review', 2, [fixed('s1-1')])),
    signs('demo-bakery', 'client-brief', 'pass', 2, ['s1-1']),
    // the signer who returned it says its points are met
    says('{"settled":true,"words":"my points are met"}')]);
  // three returns move the sign-off up: the seat above passes it, and the
  // one who returned it is still not content
  let kept;
  const up = (o) => [...round(o, 1),
    ...round(o, 2), ...round(o, 3),
    submits(briefInput(o, 'for-review', 4, [fixed('s3-1')])),
    signs('demo-bakery', 'client-brief', 'pass', 4, ['s3-1']),
    open(),
    // a mended maker is run again on the ruling
    onRuling(briefInput(o, 'for-review', 5)),
    onNew(),
    signs('demo-bakery', 'client-brief', 'pass', 5)];
  const never = await step(async () =>
    (kept = await run('talk-make-up', up)), (n) => (n.exit
    ? talkProblems(n.talks).join('; ') || 'exit 1' : ''),
  () => kept.again());
  const rec = good.order.records.findLast((r) => r.talks);
  const block = recordProblems(good.order, [{ ...rec, talks: rec.talks
    .map((t) => ({ ...t, state: 'answered' })) }], agents);
  return { block, confirmed: good.talks[0], third: never.talks[0] };
}
