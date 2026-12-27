// Runs the real approval for the approval-consult channel.
import 'tsx';
import assert from 'node:assert/strict';
import { trailProblems } from '../lib/approval-gate.mjs';
import { made, matrix, ok, run, seats } from './approval-kit.mjs';
import { step } from './plant.mjs';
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
  const block = trailProblems({ talks: open }, ROW, matrix);
  // the seat is back: the same command ends the talk it left open
  await run({ talks: open,
    ask: seats({ 'creative-director': [ask2, ok] }) });
  assert.deepEqual(open.filter((t) => t.state !== 'confirmed'), []);
  const good = [];
  await run({ talks: good,
    ask: seats({ 'creative-director': [ask2, ok] }) });
  // four asks: the third unsettled answer goes up; told a ruling, the maker
  // of the document changes it
  const { doc, honest } = made();
  const never = [];
  const over = (says) => run({ talks: never, ...doc,
    ask: seats({ 'creative-director': says(honest) }, honest) });
  // on the next run the director, with the ruling had, passes the document
  await step(() => over((yes) => [ask2, ask2, ask2, ask2, yes]),
    heldWords(never), () => over((yes) => [yes]));
  return { block, confirmed: good[0], third: never[0] };
}
