// The concept-bar talk (org/talk-channels.json): the blind judge ranked
// some of our concepts below the fresh set, so they are to be narrowed.
// Their maker answers; the judge lifts its narrowing or keeps it, and
// after three rounds the managing director rules whether it stands. The
// judge is the creative director's seat under its own instructions.
import { madeOf } from './strict-answer.mjs';
import { keptRefused } from './lift-gate.mjs';
import crypto from 'node:crypto';
import { JUDGE_SEAT, JUDGE_SYSTEM, seatModel } from './bar-judge.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { cleared } from './talk-maker.mjs';
import { agentSeat, upSeats, wasRuled } from './talk-seats.mjs';
import { dataOf, verdictOf } from './talk-say.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { rowsAt } from './concept-edit-talk.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { askOrSilent } from './talk-ask.mjs';
import { LATER, settle } from './talks.mjs';
import { holds } from './talk-say.mjs';

export const JUDGE = 'creative-director';
/** Who wrote the text the judge read: the editor, or, director-led, the
 * maker who applies the director's directions. */
export const makerOf = (directorLed) => (directorLed
  ? 'graphic-designer' : 'copywriter');
const RULE = ' "stands" true: the concepts stay as made and the narrowing '
  + 'is lifted; false: they cannot stay and their maker narrows them.';

const answerAsk = (held, concepts) => `The blind judge holds: ${held}\n`
  + 'Event: the concepts below are to be narrowed. Answer the judge. '
  + `${holds('answer')}\n\n${dataOf({ concepts })}`;

/** `call(role, model, system, task)` is one metered call: { text }. */
const sayOf = (call) => async (who, task) => {
  if (who === JUDGE) {
    return call(JUDGE_SEAT, seatModel(), JUDGE_SYSTEM, task);
  }
  const s = await agentSeat(who);
  return call(who, s.model, s.system, task);
};

const reworkAsk = (order, concepts) => 'The manager ruled that these '
  + `concepts cannot stay: ${order}\nNarrow each one. Answer one JSON `
  + 'object {"concepts": [each concept again, in full]}.\n\n'
  + dataOf({ concepts });

/** The reworked concepts of a reply, one for each asked; else null. */
function reworked(text, count) {
  try {
    const got = madeOf(String(text)).concepts;
    return got.length === count && got.every((c) => c?.headline) ? got : null;
  } catch { return null; }
}

/** A silent judge is counted and holds: it is no broken answer. */
const heard = (reply) => (String(reply ?? '').trim() ? reply : undefined);

/** The bar's talk of `job` still on file, finished or held. */
export const earlierBar = (job, file, call) => unfinished({
  talks: file.talks, save: file.save, order: job, matter: 'concept-bar',
  ...rowsAt(file),
  of: (t) => t.id.startsWith(`${job}/concept-bar:`),
  ...upSeats(async (who, task) => (await sayOf(call)(who, task)).text,
    RULE) });

/** The concept numbers still narrowed after the talk on them. */
export async function answerBar({ job, directorLed }, dirs, narrow, v,
  file, call) {
  if (!narrow.length) return narrow;
  const say = sayOf(call);
  const maker = makerOf(directorLed);
  const concepts = narrow.map((n) => ({ concept: n, ...dirs[n - 1] }));
  const held = v.reasons.ours ?? JSON.stringify(v.reasons);
  const tag = crypto.createHash('sha256').update(JSON.stringify(concepts))
    .digest('hex').slice(0, 12);
  const id = `${job}/concept-bar:${tag}`;
  // concepts reworked and not yet passed are kept on their talk
  file.talks.find((t) => t.id === id)?.mended?.forEach((c, i) => {
    dirs[narrow[i] - 1] = c;
  });
  // only a talk both have confirmed lifts or keeps the narrowing
  const talk = cleared(await settle(file.talks, {
    id, channel: 'concept-bar',
    opener: JUDGE, answerer: maker, save: file.save, about: held,
    material: () => JSON.stringify(concepts),
    // ruled against: the maker narrows them once, told the ruling
    act: checked(onNewWork(() => narrow.map((n) => dirs[n - 1]), async (
      order, t) => {
      const { text } = await say(maker, reworkAsk(order, concepts));
      reworked(text, narrow.length)?.forEach((c, i) => {
        const { concept: _number, ...rest } = c;
        dirs[narrow[i] - 1] = { ...dirs[narrow[i] - 1], ...rest };
      });
      t.mended = narrow.map((n) => dirs[n - 1]);
      await file.save?.();
      return text;
    }, { free: true }), (t, said) => askerCheck(t,
      async (task) => (await say(JUDGE, task)).text,
      { work: narrow.map((n) => dirs[n - 1]), said }, file.save)),
    fact: `concepts ${narrow.join(', ')} ranked below the fresh set's best`,
    again: async (words) => (await say(maker,
      answerAsk(words, concepts))).text,
    read: async (t, answer) => {
      const got = await askOrSilent(t, JUDGE, async () => (await say(JUDGE,
        `${TALK_FORM.confirm}\n${dataOf({ concepts, answer })}`)).text,
      heard, file.save);
      return got === LATER ? LATER : verdictOf(got);
    },
    ...upSeats(async (who, task) => (await say(who, task)).text, RULE) }));
  const refused = keptRefused(talk, { dir: file.dir, job });
  return refused || wasRuled(talk) && !talk.stands ? narrow : [];
}
