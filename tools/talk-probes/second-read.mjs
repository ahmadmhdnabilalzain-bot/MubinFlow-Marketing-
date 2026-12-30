// Runs the real approval, held after three returns at the top seat, then
// the shared fresh read, for the second-read channel.
import 'tsx';
import assert from 'node:assert/strict';
import { trailProblems } from '../lib/approval-gate.mjs';
import { back, made, matrix, ok, run, seats }
  from './approval-kit.mjs';
import { step } from './plant.mjs';
import { talkProblems } from '../lib/talks.mjs';

const ROW = { kind: 'sign-off', role: 'managing-director', artifact: 'sop' };
const road = async () => ({ road: 'another-road', words: 'Cut to one page.' });
const sop = (o) => run({ artifact: 'sop', secondRead: road, stand: true,
  ...o });

/** What the talks of a held approval still wait for. With none waiting
 * the hold is the second stop's (4er), which names its own seat. */
const heldWords = (talks) => (r) => {
  const open = r.status === 'held' ? talkProblems(talks).join('; ') : '';
  return open && `held: ${open}`;
};

export default async function probe() {
  const open = [];
  await assert.rejects(sop({ talks: open, rework: async (_a, why) => {
    if (why[0].startsWith('Second read')) throw new Error('the maker failed');
  }, ask: seats({ 'managing-director': [back] }) }), /maker failed/);
  const second = (t) => t.find((x) => x.channel === 'second-read');
  // the second read's talk alone: no other open talk may hold for it
  const block = trailProblems({ talks: [second(open)] }, ROW, matrix);
  // the maker is back: the same command ends both talks it left open
  await sop({ talks: open, prior: () => 1,
    ask: seats({ 'managing-director': [ok] }) });
  assert.deepEqual(open.filter((t) => t.state !== 'confirmed'), []);
  const good = [];
  await sop({ talks: good,
    ask: seats({ 'managing-director': [back, back, back, ok] }) });
  const never = [];
  const { doc, honest } = made();
  const over = (says, o) => sop({ talks: never, ...doc,
    ask: seats({ 'managing-director': says(honest) }, honest), ...o });
  // the next run counts the returns on file, as the real command does; the
  // director, with the ruling had, then passes the document
  await step(() => over(() => [back]), heldWords(never),
    () => over((yes) => [yes], { prior: () => 3 }));
  return { block, confirmed: second(good), third: second(never) };
}
