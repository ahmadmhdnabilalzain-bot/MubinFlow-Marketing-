// The pair-judge channel (org/talk-channels.json): the judge's talk with
// the maker of a library piece, kept in the piece's verdict file. A
// losing round leaves it open; the next round is the maker's new version.
import { judgeTalk, latestTalk, upSeats } from './judge-talk.mjs';
import { keepJson, readKept } from './talks.mjs';

const said = (v) => (v.outcome === 'win' ? 'it beats the rival'
  : `it falls short: ${(v.falls ?? []).map((f) => f.criterion).join(', ')
    || v.outcome}`);

/** Runs the talk on the verdict `v` just filed in `file`. */
export async function pairTalk(file, v, { maker, say }) {
  const rec = readKept(file, {});
  rec.talks ??= [];
  const base = `${file.split('/').pop().replace(/\.json$/, '')}/pair`;
  const save = () => keepJson(file, rec);
  const had = latestTalk(rec.talks, base);
  // a ruling ended this piece's talk: later rounds only file verdicts
  if (had?.ruler && had.state === 'confirmed') return had;
  const talk = await judgeTalk(rec.talks, { base, channel: 'pair-judge',
    opener: 'creative-director', answerer: maker,
    // the hand-over is a fact of code; the judge's finding is the matter
    about: `Round ${v.round} was handed over to be judged beside the rival's.`,
    event: 'opener',
    look: async () => ({ settled: v.outcome === 'win', words: said(v) }),
    up: upSeats(say), save });
  save();
  return talk;
}
