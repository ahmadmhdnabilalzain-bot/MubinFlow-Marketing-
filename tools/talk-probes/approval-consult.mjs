// Runs the real approval for the approval-consult channel.
import assert from 'node:assert/strict';
import { trailProblems } from '../lib/approval-gate.mjs';
import { matrix, ok, run, seats } from './approval-kit.mjs';

const ROW = { kind: 'sign-off', role: 'creative-director',
  artifact: 'copy-deliverable' };
const ask2 = () => ({ verdict: 'consult', reasons: ['one doubt'],
  consult: { seat: 'copywriter', question: 'Is the tone right?' } });

export default async function probe() {
  const open = [];
  await assert.rejects(run({ talks: open, ask: async (i) => {
    if (i.kind === 'consult') throw new Error('the consulted run failed');
    return ask2();
  } }), /consulted run failed/);
  const good = [];
  await run({ talks: good,
    ask: seats({ 'creative-director': [ask2, ok] }) });
  // a limit of four asks lets the third unsettled answer happen
  const never = [];
  await run({ talks: never, matrix: { ...matrix, maxConsults: 4 },
    ask: seats({ 'creative-director': [ask2, ask2, ask2, ask2, ok] }) });
  return { block: trailProblems({ talks: open }, ROW, matrix),
    confirmed: good[0], third: never[0] };
}
