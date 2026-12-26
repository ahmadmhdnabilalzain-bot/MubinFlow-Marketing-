// Runs the real `make website-concept` (concept-judge) through the tool
// host with scripted seats: the director asks for changes, the maker
// makes the document again, the director reads it again.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { good, keptOf, make, prepare, versioned }
  from '../lib/concept-flow-kit.mjs';
import { scriptedAsk } from '../lib/concept-testkit.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { inOrder, read, session } from '../lib/make-testkit.mjs';
import { recordProblems } from '../lib/gen-loop-record.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { reading, step } from './plant.mjs';

const maker = (input) => session(counted(async (r) => {
  const doc = input();
  await r.dispatch('artifact_check', doc);
  await r.dispatch('artifact_submit', doc);
  r.emit({ kind: 'message', text: 'Submitted for review.' });
}));

const REVIEW = 'You are the creative director. Review';

/** `verdicts` for the director's reviews; the talk's own seats answered. */
function seats(verdicts, alike) {
  const base = scriptedAsk(verdicts);
  return async (a) => {
    const words = a.task.startsWith(TALK_FORM.rule) ? ruled('not filed.', false)
      : a.task.startsWith(TALK_FORM.have) ? had('I have it.')
        // the distinctness judge never finds the five unlike enough
        : alike && a.system.startsWith('You judge whether two')
          ? '{"difference": 2, "reason": "one story twice"}' : null;
    return words ? { text: words, model: a.model, costUsd: 0, units: {} }
      : base.ask(a);
  };
}

async function run(name, verdicts, alike, keep = {}) {
  const w = await prepare(name);
  const one = versioned(good(w, await keptOf()));
  const talks = () => JSON.parse(fs.readFileSync(path.join(w.dir, 'docs',
    'website-concept-talks.json'), 'utf8'));
  const all = counted(seats(verdicts, alike));
  // the first review of new pictures reads what is there: it makes nothing.
  // The same pictures reviewed again is a call bought twice, and counts.
  const review = reading(all);
  const reviewed = new Set();
  const ask = (a) => {
    if (!a.task.startsWith(REVIEW)) return all(a);
    // the pictures are named in the task: it is what tells them apart
    const seen = a.task;
    const first = !reviewed.has(seen);
    reviewed.add(seen);
    return first ? review(a) : all(a);
  };
  // set before the first run, which may stop part way
  keep.again = async () => ({ r: await make(w, {}, inOrder(maker(one)),
    ask) });
  // the fifth run is the one a ruling sends the maker back for
  const r = await make(w, {}, inOrder(maker(one), maker(one), maker(one),
    maker(one), maker(one)), ask);
  return { r, talks: talks(), order: read(w.file) };
}

async function unchecked(fn) {
  const keys = ['MAKE_TEST_UNCHECKED', 'NODE_TEST_CONTEXT'];
  const saved = keys.map((k) => process.env[k]);
  keys.forEach((k) => { process.env[k] ||= '1'; });
  try { return await fn(); } finally {
    keys.forEach((k, i) => {
      if (saved[i] === undefined) delete process.env[k];
      else process.env[k] = saved[i];
    });
  }
}

export default async function probe() {
  const good1 = await run('talk-ok', ['changes-asked', 'approved']);
  assert.equal(good1.r.code, 0, good1.r.out);
  // the director is never content: the run stops on its revision limit
  // with the talk open
  const stuck = await run('talk-stuck', ['changes-asked']);
  assert.equal(stuck.r.code, 1, stuck.r.out);
  // the distinctness judge never is: three rounds, then the ruling. The
  // maker here submits faults unchecked (a test-only switch), so each
  // revision reaches the judge again
  const kept = {};
  const never = await step(() => unchecked(async () => (await run(
    'talk-up', ['approved'], true, kept))), (x) => (x.r.code ? x.r.out : ''),
  () => unchecked(() => kept.again()));
  if (!/^(unhad|stop|quiet|late)/.test(process.env.TALK_PLANT ?? '')) {
    assert.match(never.r.out, /make-ruled-out/);
  }
  return { block: recordProblems({ version: 1, talks: stuck.talks }),
    confirmed: good1.talks[0], third: never.talks[0] };
}
