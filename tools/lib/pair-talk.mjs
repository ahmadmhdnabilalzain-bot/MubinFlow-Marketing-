// The pair-judge channel (org/talk-channels.json): the judge's talk with
// the maker of a library piece, kept in the piece's verdict file. A
// losing round leaves it open; the next round is the maker's new version.
// A ruling against the piece is handed to the maker. It is met only when
// the maker takes it on, a version not judged before comes (`v.version`),
// and the judge confirms that version; else the piece stays held.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { judgeTalk, latestTalk, ruledMet, ruledStop, upSeats }
  from './judge-talk.mjs';
import { held, onNewWork } from './talk-ruling.mjs';
import { askerCheck } from './talk-seat.mjs';
import { agentSeat } from './talk-seats.mjs';
import { keepJson, LATER, readKept, unsettled } from './talks.mjs';
import { TAKE_ASK, workOf } from './talk-take.mjs';


const COMMENTS = /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g;
/** A text as it counts: comments and spacing are no change to a piece. */
const counts = (p) => (typeof p === 'string'
  ? p.replace(COMMENTS, '').replace(/\s+/g, ' ').trim() : p);

/** A judged piece's fingerprint, over its texts and bytes. */
export const versionOf = (...parts) => parts.reduce((h, p) => h
  .update(counts(p)), createHash('sha256')).digest('hex').slice(0, 16);

/** `rec.ruledOn` keeps what was ruled on and what the maker answered.
 * `check(t, work)` is the judge's own reading of the new version. */
function onNewPiece({ rec, base, version, maker, say, check, save }) {
  let seen = rec.ruledOn?.[base]?.version;
  return onNewWork(() => seen, async (order, t) => {
    let had = rec.ruledOn?.[base];
    const first = had?.talk !== t.id;
    // each release of a hold brings words the maker has not yet heard
    const freed = t.turns.filter((x) => x.released).length;
    if (first || had.freed !== freed) {
      const got = workOf(await say(maker, { ...await agentSeat(maker),
        channel: t.channel, task: `${TAKE_ASK}\n\n${order}` }));
      // a refusal or silence is filed and holds the talk until reopened
      if (!got.takes || !got.words) {
        t.turns.push({ by: maker, kind: 'event', refusal: true,
          text: got.words || `${maker} gave no answer on the ruling.`,
          at: new Date().toISOString() });
        throw new Error(t.turns.at(-1).text);
      }
      had = { talk: t.id, version: first ? version : had.version,
        said: got.words, freed };
      rec.ruledOn = { ...rec.ruledOn, [base]: had };
      save();
      if (first) return LATER;
    }
    if (!version || !had.version || version === had.version) return LATER;
    if (!await check(t, { ruling: order, maker: had.said })) {
      throw new Error(t.turns.at(-1).text);
    }
    seen = version;
    return had.said;
  });
}

/** The judge's own sentence on the pair, as it was filed. */
const sentence = (v) => [v.reasons?.verdict ?? []].flat().join(' ');

/** Gone up or held, and not confirmed by both sides. */
const unheard = (t) => held(t)
  || (t.ruler !== undefined && t.state !== 'confirmed');

/** A ruling against the piece, or one a side never confirmed, fails the
 * command that judged it. */
export function stopIfRuled(talk) {
  if (!talk) return talk;
  if (ruledStop(talk)) {
    if (ruledMet(talk) && !unheard(talk)) return talk;
    console.log('STOPPED by the manager\'s ruling: nothing more goes on');
    process.exitCode = 1;
  } else if (unheard(talk)) {
    console.log(`STOPPED: talk ${talk.id} is not confirmed by both sides`);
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
  // a version still found wanting is the judge's no, in its filed words
  const check = (t, work) => askerCheck(t, async (task) => (passed
    ? say(opener, { ...await agentSeat(opener), channel: t.channel,
      task: `${task}\n${JSON.stringify({ ...work, finding: words })}` })
    : JSON.stringify({ settled: false, words })), work, save);
  const up = upSeats(say, onNewPiece({ rec, base, version: v.version, maker,
    say, check, save }));
  // a verdict filed with no sentence is asked of the judge
  const look = async () => (words ? { settled: passed, words }
    : up.reread(latestTalk(rec.talks, base)));
  const spec = { base, channel, opener,
    // the hand-over is a fact of code; the judge's finding is the matter
    answerer: maker, event: 'opener', handed,
    about: `${handed} was handed over to be judged beside the rival's.`,
    look, up, save };
  let talk;
  try {
    talk = await judgeTalk(rec.talks, { ...spec, reopen: ruled });
  } catch (e) {
    talk = latestTalk(rec.talks, base);
    if (!(talk?.stands === false && !talk.acted)) throw e;
    console.log(`held: ${e.message}`);
  }
  save();
  // the Account Manager is told, once a talk, beside the verdicts
  if (talk && unheard(talk)) {
    fileHeldIn(path.join(path.dirname(file), 'held'), { order: null,
      matter: talk.id, seat: talk.ruler ?? maker,
      why: `${talk.id} is held: it is not confirmed by both sides` });
  }
  return talk;
}
