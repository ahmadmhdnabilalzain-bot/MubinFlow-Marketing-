// Runs the real approval for the approval-consult channel.
import 'tsx';
import assert from 'node:assert/strict';
import { trailProblems } from '../lib/approval-gate.mjs';
import { counted } from './calls.mjs';
import { matrix, ok, run, seats } from './approval-kit.mjs';
import { makes, step, walking } from './plant.mjs';
import { talkProblems } from '../lib/talks.mjs';

const ROW = { kind: 'sign-off', role: 'creative-director',
  artifact: 'copy-deliverable' };
const ask2 = () => ({ verdict: 'consult', reasons: ['one doubt'],
  consult: { seat: 'copywriter', question: 'Is the tone right?' } });

/** An approval the flow holds, with what its talks still wait for. */
const heldWords = (talks) => (r) => (r.status === 'held'
  ? `held: ${talkProblems(talks).join('; ')}` : '');

export default async function probe() {
  const open = [];
  await assert.rejects(run({ talks: open, ask: async (i) => {
    if (i.kind === 'consult') throw new Error('the consulted run failed');
    return ask2();
  } }), /consulted run failed/);
  const good = [];
  await run({ talks: good,
    ask: seats({ 'creative-director': [ask2, ok] }) });
  // four asks: the third unsettled answer goes up; told a ruling, the maker
  // of the document changes it
  let doc = 'the first draft';
  // walked to its end, only a maker told the ruling changes the document
  const write = counted(async (_who, why) => {
    if (!why.length) return 'the first draft';
    return walking() ? doc + makes(why) : 'the draft, reworked';
  });
  await write('copywriter', []);
  const never = [];
  const over = (says) => run({ talks: never, work: () => doc,
    rework: async (_a, why) => { doc = await write('copywriter', why); },
    ask: seats({ 'creative-director': says }) });
  // on the next run the director, with the ruling had, passes the document
  await step(() => over([ask2, ask2, ask2, ask2, ok]), heldWords(never),
    () => over([ok]));
  return { block: trailProblems({ talks: open }, ROW, matrix),
    confirmed: good[0], third: never[0] };
}
