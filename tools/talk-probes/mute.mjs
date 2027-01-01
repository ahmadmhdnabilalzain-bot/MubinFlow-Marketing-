// The silent checker, planted on a channel's real road (TALK_PLANT=mute-*).
// The ruling says the work does not stand, the maker gives new work, and
// the one who checks it is silent as the kind says:
//   once    silent once, then yes
//   five    silent every time
//   notdue  silent once, then the command again with the clock still
//   no      silent three times, a no, then silent again
//   killed  silent once, then the run dies while asking
//   control never silent: what the road does with no silence at all
import { questionDecided } from '../lib/ruling-model.mjs';
import { noAnswer } from '../lib/seat-silence.mjs';

export const muting = () => Boolean(process.env.TALK_PLANT
  ?.startsWith('mute-'));
export const kind = () => process.env.TALK_PLANT.split('-')[1];
/** What was asked of whom: `via` names the callers that asked. */
export const mute = { checks: 0, silences: 0, noes: 0, boss: 0, runs: 0,
  via: new Set() };

const NO = { points: [{ point: 'the thing', says: 'it is where it was' }],
  settled: false, words: 'The named thing is still there.' };
const YES = { points: [{ point: 'the thing', says: 'it is moved' }],
  settled: true, words: 'It is right now.' };

/** What the checker does at its `n`th asking: '' silent, a no, or
 * undefined where the probe's own stand-in answers, each in its shape. */
const planned = (n) => {
  if (kind() === 'control') return undefined;
  if (kind() === 'five') return '';
  if (kind() === 'no') return n === 4 ? NO : '';
  return n === 1 ? '' : undefined;
};

/** The reply to the call `given` asks for, or undefined where the silent
 * checker has no part in it. `wrap` shapes it as the seat's reply is. */
export function muted(given, wrap, v) {
  if (/Read it in their place/.test(questionDecided() ?? '')) {
    mute.boss += 1;
    return wrap({ stands: true, words: 'I have read it: it will do.' });
  }
  if (/takeBack/.test(questionDecided() ?? '')) {
    mute.boss += 1;
    return wrap({ takeBack: true, words: 'I have read it: it will do.' });
  }
  // by who asks, not by the words: each road words its check its own way
  const { stack } = new Error();
  if (!/\baskerCheck\b/.test(stack)) return undefined;
  mute.checks += 1;
  [...stack.matchAll(/\/tools\/lib\/([\w-]+)\.mjs/g)]
    .forEach((m) => mute.via.add(m[1]));
  if (kind() === 'killed' && mute.checks === 2) {
    throw new Error('planted: the run stopped here');
  }
  const said = planned(mute.checks);
  // the roads whose checker answers with a verdict say so in its shape
  if (/verdict\\*":\\*"(approve|return)/.test(JSON.stringify(v) ?? '')) {
    if (said === undefined) return undefined;
    if (said) {
      mute.noes += 1;
      return wrap({ verdict: 'return', reasons: [NO.words] });
    }
  }
  // a stand-in scripted without a verdict gets one written for it
  if (said === undefined) {
    return /settled/.test(JSON.stringify(v) ?? '') ? undefined
      : wrap(YES);
  }
  if (said) {
    mute.noes += 1;
    return wrap(said);
  }
  // as a real silent seat: the session ends with nothing said
  mute.silences += 1;
  throw noAnswer('planted: the seat gave no answer');
}

const RUNS = { control: 2, once: 2, five: 14, notdue: 4, no: 12, killed: 4 };

/** The runs after the first, the clock moved past every wait between. */
export async function muteRuns(run, movedOn, swept) {
  for (let i = 0; i < RUNS[kind()]; i += 1) {
    if (kind() !== 'notdue') {
      movedOn(721);
      await swept();
    }
    mute.runs += 1;
    await run();
  }
}
