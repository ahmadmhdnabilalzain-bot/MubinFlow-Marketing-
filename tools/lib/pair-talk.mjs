// The pair-judge channel (org/talk-channels.json): the judge's talk with
// the maker of a library piece, kept in the piece's verdict file. A
// losing round leaves it open; the next round is the maker's new version.
import { judgeTalk, latestTalk, ruledStop, upSeats }
  from './judge-talk.mjs';
import { keepJson, readKept, unsettled } from './talks.mjs';

const said = (v) => (v.outcome === 'win' ? 'it beats the rival'
  : `it falls short: ${(v.falls ?? []).map((f) => f.criterion).join(', ')
    || v.outcome}`);

/** A ruling against the piece fails the command that judged it. */
export function stopIfRuled(talk) {
  if (ruledStop(talk)) {
    console.log('STOPPED by the manager\'s ruling: nothing more goes on');
    process.exitCode = 1;
  }
  return talk;
}

/** Runs the talk on the verdict `v` just filed in `file`. A beat that
 * words its verdict differently says what `passed`, what was found
 * (`words`), and names its own channel, piece and judge. */
export async function pairTalk(file, v, { maker, say, channel = 'pair-judge',
  opener = 'creative-director', piece, passed = v.outcome === 'win',
  words = said(v), handed = `round ${v.round}` }) {
  const rec = readKept(file, {});
  rec.talks ??= [];
  const base = `${piece
    ?? file.split('/').pop().replace(/\.json$/, '')}/pair`;
  const save = () => keepJson(file, rec);
  const had = latestTalk(rec.talks, base);
  // a ruling covers the points it was given: a win or the same points
  // filed again need no talk, new points are a new one
  const ruled = had?.ruler && !unsettled(had);
  if (ruled && (passed || had.turns.some((x) => x.text === words))) {
    return had;
  }
  const talk = await judgeTalk(rec.talks, { base, channel, opener,
    answerer: maker, handed,
    // the hand-over is a fact of code; the judge's finding is the matter
    about: 'Our piece was handed over to be judged beside the rival\'s.',
    event: 'opener',
    look: async () => ({ settled: passed, words }),
    up: upSeats(say), save, reopen: ruled });
  save();
  return talk;
}
