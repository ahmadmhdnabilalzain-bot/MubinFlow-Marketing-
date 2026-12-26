// One tool command of three pieces through the paid door, for
// paid-answers-run.test.mjs: `ends` says how it ends.
import 'tsx';
import { claudeAsk } from '../lib/claude-ask.mjs';
import { heldRow } from '../lib/held-row.mjs';
import { piece } from '../lib/paid-answers.mjs';
import { asTalk } from '../lib/paid-held.mjs';
import { withUsage } from '../lib/usage.mjs';

const ends = process.argv[2];
const ask = (name, step = 'draft', as = { work: 'draft' }) => withUsage({
  job: 'INT-run', step,
  role: 'logo-designer', service: 'logo-and-identity' }, () => claudeAsk({
  model: 'claude-sonnet-5-6', system: 'You answer.', task: name,
  ...as, read: (text) => text }));

if (ends.startsWith('both')) {
  let open;
  const gate = new Promise((r) => { open = r; });
  await Promise.all([
    piece('a', async () => { await ask('a1'); await gate; await ask('a2'); }),
    piece('b', async () => { await ask('b1'); open(); }),
  ]);
  if (ends === 'both-fail') throw new Error('refused after both');
} else for (const name of ['one', 'two', 'three']) {
  await piece(name, () => ask(name));
  if (ends === 'crash' && name === 'two') throw new Error('crashed');
  if (ends === 'refused' && name === 'three') {
    throw new Error('refused after the loop');
  }
}
if (ends === 'talk') {
  await piece('talk', () => asTalk(() => ask('Do you have it?', 'have',
    { channel: 'floor-judge' })));
}
if (ends === 'held') {
  heldRow({ order: 'INT-run', matter: 'x', seat: 's', why: 'a talk waits' });
  process.exitCode = 1;
}
