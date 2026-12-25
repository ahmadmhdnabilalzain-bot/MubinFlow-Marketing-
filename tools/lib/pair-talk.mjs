// The pair-judge channel (org/talk-channels.json): the judge's talk with
// the maker of a library piece, kept in the piece's verdict file. A
// losing round leaves it open; the next round is the maker's new version.
import fs from 'node:fs';
import { writeAtomic } from './atomic-write.mjs';
import { judgeTalk, latestTalk, upSeats } from './judge-talk.mjs';

const said = (v) => (v.outcome === 'win' ? 'it beats the rival'
  : `it falls short: ${(v.falls ?? []).map((f) => f.criterion).join(', ')
    || v.outcome}`);

/** Runs the talk on the verdict `v` just filed in `file`. */
export async function pairTalk(file, v, { maker, say }) {
  const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
  rec.talks ??= [];
  const base = `${file.split('/').pop().replace(/\.json$/, '')}/pair`;
  const save = () => writeAtomic(file,
    `${JSON.stringify(rec, null, 1)}\n`);
  const had = latestTalk(rec.talks, base);
  // a ruling ended this piece's talk: later rounds only file verdicts
  if (had?.ruler && had.state === 'confirmed') return had;
  const talk = await judgeTalk(rec.talks, { base, channel: 'pair-judge',
    opener: 'creative-director', answerer: maker,
    about: 'our piece judged beside the rival\'s', answer: `round ${v.round}`,
    look: async () => ({ settled: v.outcome === 'win', words: said(v) }),
    up: upSeats(say), save });
  save();
  return talk;
}
