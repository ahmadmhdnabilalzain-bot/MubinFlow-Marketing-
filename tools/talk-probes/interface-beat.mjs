// Runs the real filing step and its talk for the interface-beat channel.
import 'tsx';
import { counted } from './calls.mjs';
import path from 'node:path';
import { fileBeat } from '../interface-beat.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends, read, temp, makerWords } from './version-kit.mjs';
import { step } from './plant.mjs';

const lost = (round) => ({ pair: 'p', date: `d${round}`, outcome: 'rival',
    rounds: [{ reason: 'no sign-in steps', outcome: 'rival' }] });

/** Losing rounds, then a winning one where `wins`. */
async function run(rounds, wins, t = ends(),
  file = path.join(temp(t, 'beat-'), 'v.json')) {
  const say = counted(async (who, c) => makerWords(c.task));
  for (let n = 1; n <= rounds; n += 1) {
    await fileBeat(file, lost(n), say);
  }
  if (wins) {
    await fileBeat(file, { ...lost(rounds + 1), outcome: 'ours' }, say);
  }
  const { talks } = read(file);
  // the last judging command once more: it files its verdict again
  const again = () => fileBeat(file, lost(rounds), say);
  return Object.assign(talks[0], { again });
}

/** A judging command ends here: its exit code says if it stopped. */
const ended = () => {
  const code = process.exitCode;
  process.exitCode = 0;
  return code ? 'the command exits 1' : '';
};

export default async function probe() {
  let kept;
  return { block: talkProblems([await run(1, false)]),
    confirmed: await run(1, true),
    third: await step(async () => (kept = await run(4, false)), ended,
      () => kept.again()) };
}
