// The pair-judge channel (org/talk-channels.json): the judge's talk with
// the maker of a library piece, kept in the piece's verdict file. A
// losing round leaves it open; the next round is the maker's new version.
// A ruling against the piece is handed to the maker, and only a version
// not judged before meets it; `v.version` says which one was judged.
import { createHash } from 'node:crypto';
import { judgeTalk, latestTalk, ruledMet, ruledStop, upSeats }
  from './judge-talk.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { agentSeat } from './talk-seats.mjs';
import { keepJson, LATER, readKept, unsettled } from './talks.mjs';

const MADE = 'The manager ruled on your piece, and you follow the ruling. '
  + 'Say in one line what you will change.';

/** A judged piece's fingerprint, over its texts and bytes. */
export const versionOf = (...parts) => parts.reduce((h, p) => h.update(p),
  createHash('sha256')).digest('hex').slice(0, 16);

/** `rec.ruledOn` keeps what was ruled on and what the maker answered. */
function onNewPiece({ rec, base, version, maker, say, save }) {
  let seen = rec.ruledOn?.[base]?.version;
  return onNewWork(() => seen, async (order, t) => {
    const had = rec.ruledOn?.[base];
    if (had?.talk !== t.id) {
      const said = await say(maker, { ...await agentSeat(maker),
        channel: t.channel, task: `${MADE}\n\n${order}` });
      rec.ruledOn = { ...rec.ruledOn,
        [base]: { talk: t.id, version, said } };
      save();
      return LATER;
    }
    if (!version || !had.version || version === had.version) return LATER;
    seen = version;
    return had.said;
  });
}

/** The judge's own sentence on the pair, as it was filed. */
const sentence = (v) => [v.reasons?.verdict ?? []].flat().join(' ');

/** A ruling against the piece fails the command that judged it. */
export function stopIfRuled(talk) {
  if (ruledStop(talk)) {
    if (ruledMet(talk)) return talk;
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
  words = sentence(v), handed = `round ${v.round}` }) {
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
  const up = upSeats(say, '');
  const act = onNewPiece({ rec, base, version: v.version, maker, say, save });
  // a verdict filed with no sentence is asked of the judge
  const look = async () => (words ? { settled: passed, words }
    : up.reread(latestTalk(rec.talks, base)));
  const spec = { base, channel, opener,
    // the hand-over is a fact of code; the judge's finding is the matter
    answerer: maker, event: 'opener', handed,
    about: `${handed} was handed over to be judged beside the rival's.`,
    look, up, act, save };
  const waited = had?.stands === false && !had.acted;
  let talk = await judgeTalk(rec.talks, { ...spec, reopen: ruled });
  // the piece that met the ruling was found wanting on new points
  if (waited && talk.acted && !passed
    && !talk.turns.some((x) => x.text === words)) {
    talk = await judgeTalk(rec.talks, { ...spec, reopen: true });
  }
  save();
  return talk;
}
