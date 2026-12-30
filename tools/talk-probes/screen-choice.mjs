// Runs the real choice of views for the screen-choice channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import { chooseViews, choiceProblems } from '../lib/screen-choice.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { SAME, step, makes, seesNew, walking }
  from './plant.mjs';
import { onDisk } from './shelf.mjs';

const product = { name: 'Projects', does: 'runs building work',
  screens: [{ id: 'home', bytes: Buffer.from('home') },
    { id: 'moved', bytes: Buffer.from('the screen MOVED7Q') }] };

const answers = (verdict) => async (q) => {
  if (q.seat === 'choose') {
    // under the walk: the change is there only where the ruling was told
    const view = walking() && makes(q) ? 'moved' : 'home';
    return { text: `{"views":["${view}"],"why":"w"}` };
  }
  // the reader says of the change only what the screens it is shown carry
  if (walking() && q.seat === 'read' && seesNew(q)) {
    return { text: '{"says":"runs building work MOVED7Q"}' };
  }
  if (walking() && q.system?.includes('Confirm or not')) {
    verdict();
    return { text: answer(seesNew(q))() };
  }
  if (q.seat === 'read') return { text: '{"says":"runs building work"}' };
  if (q.seat === 'check') return { text: '{"verdict":"right","why":"yes"}' };
  if (q.system.includes('Rule on')) return {
    text: ruled('Keep the home view.') };
  if (q.system.includes('you have this ruling')) {
    return { text: had('I have it.') };
  }
  return { text: verdict() };
};

const seats = (verdict) => counted(answers(verdict));

const answer = (settled) => () => JSON.stringify({ settled,
  words: settled ? 'I take these views.' : 'It does not show a job.' });

export default async function probe() {
  const held = {};
  await assert.rejects(chooseViews(product, { held, ask: seats(() => {
    throw new Error('director run failed');
  }) }), /director run failed/);
  const block = choiceProblems([{ product: product.name,
    views: ['home'], rounds: held.rounds, talks: held.talks }],
  [product.name]);
  const good = await chooseViews(product, { ask: seats(answer(true)) });
  // what the step keeps between runs
  const state = { talks: onDisk([]) };
  const never = await step(() => chooseViews(product,
    { held: state, ask: seats(answer(false)) }),
  (n) => choiceProblems([{ product:
    product.name, views: ['home'], rounds: n.rounds, talks: n.talks }],
  [product.name]).join('; '), SAME);
  return { block, confirmed: good.talks[0], third: never.talks[0] };
}
