// Runs the real filing step and its talk for the templates-beat channel.
import 'tsx';
import { counted } from './calls.mjs';
import path from 'node:path';
import { fileBeat } from '../templates-beat.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends, read, temp, makerWords } from './version-kit.mjs';
import { step } from './plant.mjs';

const lost = (round) => ({ template: 't', round, rival: { slug: 'r' },
    outcome: 'lose',
    reasons: { verdict: ['weak type'] } });

/** Losing rounds, then a winning one where `wins`. */
async function run(rounds, wins) {
  const t = ends();
  const file = path.join(temp(t, 'beat-'), 'v.json');
  const say = counted(async (who, c) => makerWords(c.task));
  for (let n = 1; n <= rounds; n += 1) {
    await fileBeat(file, lost(n), say);
  }
  if (wins) {
    await fileBeat(file, { ...lost(rounds + 1), outcome: 'win' }, say);
  }
  const { talks } = read(file);
  t.done();
  return talks[0];
}

/** A judging command ends here: its exit code says if it stopped. */
const ended = () => {
  const code = process.exitCode;
  process.exitCode = 0;
  return code ? 'the command exits 1' : '';
};

export default async function probe() {
  return { block: talkProblems([await run(1, false)]),
    confirmed: await run(1, true),
    third: await step(() => run(4, false), ended) };
}
