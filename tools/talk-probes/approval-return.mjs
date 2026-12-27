// Runs the real approval for the approval-return channel.
import 'tsx';
import assert from 'node:assert/strict';
import { trailProblems } from '../lib/approval-gate.mjs';
import { back, made, matrix, ok, run, seats }
  from './approval-kit.mjs';
import { step, walking } from './plant.mjs';
import { talkProblems } from '../lib/talks.mjs';

const ROW = { kind: 'sign-off', role: 'creative-director',
  artifact: 'copy-deliverable' };

/** An approval the flow holds, with what its talks still wait for. */
const heldWords = (talks) => (r) => (r.status === 'held'
  ? `held: ${talkProblems(talks).join('; ')}` : '');

const prior = () => 3;

export default async function probe() {
  const open = [];
  let n = 0;
  await assert.rejects(run({ talks: open, stand: true, ask: async (i) => {
    if (i.kind === 'answer') return { words: 'I shortened line 1.' };
    if (i.kind === 'review' && n++) throw new Error('the seat run failed');
    return back();
  } }), /seat run failed/);
  const block = trailProblems({ talks: open }, ROW, matrix);
  // the seat is back: the same command ends the talk it left open
  await run({ talks: open, stand: true,
    ask: seats({ 'creative-director': [ok] }) });
  assert.deepEqual(open.filter((t) => t.state !== 'confirmed'), []);
  const good = [];
  await run({ talks: good, stand: true,
    ask: seats({ 'creative-director': [back, ok] }) });
  // the director returns three times, the seat above signs, the director
  // never is content: the matter goes up to a ruling
  const never = [];
  const { doc, honest } = made();
  const over = (o, says = back) => run({ talks: never, ...doc, ask: seats({
    'creative-director': [says], 'managing-director': [ok] }, honest), ...o });
  // the next run counts the returns on file, as the real command does; under
  // the walk the director then reads the changed document
  await step(() => over(), heldWords(never), () => over({ prior },
    walking() ? honest : back));
  return { block, confirmed: good[0], third: never[0] };
}
