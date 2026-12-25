// The pair-judge channel (org/talk-channels.json): the judge's talk with
// the maker of a library piece, kept in the piece's verdict file. A
// losing round leaves it open; the next round is the maker's new version.
import { judgeTalk, latestTalk, upSeats } from './judge-talk.mjs';
import { keepJson, readKept } from './talks.mjs';

const said = (v) => (v.outcome === 'win' ? 'it beats the rival'
  : `it falls short: ${(v.falls ?? []).map((f) => f.criterion).join(', ')
    || v.outcome}`);

/** Runs the talk on the verdict `v` just filed in `file`. A beat that
 * words its verdict differently says what `passed`, what was found
 * (`words`), and names its own channel, piece and judge. */
export async function pairTalk(file, v, { maker, say, channel = 'pair-judge',
  opener = 'creative-director', piece, passed = v.outcome === 'win',
  words = said(v), answer = `round ${v.round}` }) {
  const rec = readKept(file, {});
  rec.talks ??= [];
  const base = `${piece
    ?? file.split('/').pop().replace(/\.json$/, '')}/pair`;
  const save = () => keepJson(file, rec);
  const had = latestTalk(rec.talks, base);
  // a ruling ended this piece's talk: later rounds only file verdicts
  if (had?.ruler && had.state === 'confirmed') return had;
  const talk = await judgeTalk(rec.talks, { base, channel, opener,
    answerer: maker, about: 'our piece judged beside the rival\'s', answer,
    look: async () => ({ settled: passed, words }),
    up: upSeats(say), save });
  save();
  return talk;
}
