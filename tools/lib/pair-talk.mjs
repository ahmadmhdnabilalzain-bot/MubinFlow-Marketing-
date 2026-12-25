// The pair-judge channel (org/talk-channels.json): the judge's talk with
// the maker of a library piece, kept in the piece's verdict file. A
// losing round leaves it open; the next round is the maker's new version.
import { judgeTalk, latestTalk, upSeats } from './judge-talk.mjs';
import { keepJson, readKept } from './talks.mjs';

/** The judge's own sentence on the pair, as it was filed. */
const sentence = (v) => [v.reasons?.verdict ?? []].flat().join(' ');

/** Runs the talk on the verdict `v` just filed in `file`. */
export async function pairTalk(file, v, { maker, say }) {
  const rec = readKept(file, {});
  rec.talks ??= [];
  const base = `${file.split('/').pop().replace(/\.json$/, '')}/pair`;
  const save = () => keepJson(file, rec);
  const had = latestTalk(rec.talks, base);
  // a ruling ended this piece's talk: later rounds only file verdicts
  if (had?.ruler && had.state === 'confirmed') return had;
  const up = upSeats(say);
  // a verdict filed with no sentence is asked of the judge
  const look = async () => (sentence(v)
    ? { settled: v.outcome === 'win', words: sentence(v) }
    : up.reread(latestTalk(rec.talks, base)));
  const talk = await judgeTalk(rec.talks, { base, channel: 'pair-judge',
    opener: 'creative-director', answerer: maker,
    // the hand-over is a fact of code; the judge's finding is the matter
    about: `Round ${v.round} was handed over to be judged beside the rival's.`,
    event: 'opener',
    look, up, save });
  save();
  return talk;
}
