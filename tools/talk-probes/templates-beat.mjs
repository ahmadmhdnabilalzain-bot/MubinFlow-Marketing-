// Runs the real filing step and its talk for the templates-beat channel.
import 'tsx';
import { counted } from './calls.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileBeat } from '../templates-beat.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends, read, temp, makerWords } from './version-kit.mjs';
import { step } from './plant.mjs';

const STILLS = [{ name: 'ours-desktop.png', bytes: new Uint8Array([1]) }];
/** `fresh`: the maker's new piece is handed in by the same command. */
const fresh = () => process.env.TALK_PLANT === 'fresh';
const lost = (round) => ({ template: 't', round, rival: { slug: 'r' },
    version: 'v1',
    outcome: 'lose',
    reasons: { verdict: ['weak type'] } });

/** Losing rounds, then a winning one where `wins`. */
async function run(rounds, wins, t = ends(),
  file = path.join(temp(t, 'beat-'), 'v.json'), keep = {}) {
  const say = counted(async (who, c) => makerWords(c.task));
  // the last judging command once more: it files its verdict again
  keep.last = () => read(file).talks[0];
  keep.again = () => fileBeat(file, fresh() ? { ...lost(rounds + 1),
    outcome: 'win', version: 'v2' } : lost(rounds), say, STILLS);
  for (let n = 1; n <= rounds; n += 1) {
    await fileBeat(file, lost(n), say, STILLS);
  }
  if (wins) {
    await fileBeat(file, { ...lost(rounds + 1), outcome: 'win' }, say,
      STILLS);
  }
  const { talks } = read(file);
  return talks[0];
}

/** A judging command ends here: its exit code says if it stopped. */
const ended = () => {
  const code = process.exitCode;
  process.exitCode = 0;
  return code ? 'the command exits 1' : '';
};

export default async function probe() {
  // every real caller names its job, where a held talk files its row
  process.env.MF_JOBS_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
  const kept = {};
  const out = { block: talkProblems([await run(1, false)]),
    confirmed: await run(1, true),
    third: await step(() => run(4, false, undefined, undefined, kept), ended,
      () => kept.again()) };
  // the talk as the last command left it
  return { ...out, third: kept.last() };
}
