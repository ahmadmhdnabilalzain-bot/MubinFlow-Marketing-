// The concept-bar talk (org/talk-channels.json): the blind judge ranked
// some of our concepts below the fresh set, so they are to be narrowed.
// Their maker answers; the judge lifts its narrowing or keeps it, and
// after three rounds the managing director rules whether it stands. The
// judge is the creative director's seat under its own instructions.
import crypto from 'node:crypto';
import { JUDGE_SEAT, JUDGE_SYSTEM, seatModel } from './bar-judge.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { agentSeat, upSeats, wasRuled } from './talk-seats.mjs';
import { dataOf, verdictOf } from './talk-say.mjs';
import { settle } from './talks.mjs';

export const JUDGE = 'creative-director';
/** Who wrote the text the judge read: the editor, or, director-led, the
 * maker who applies the director's directions. */
export const makerOf = (directorLed) => (directorLed
  ? 'graphic-designer' : 'copywriter');
const RULE = ' Answer one JSON object: {"stands":true|false,"words":"your '
  + 'decision"}. "stands": the narrowing stands; false: it is lifted.';

const answerAsk = (held, concepts) => `The blind judge holds: ${held}\n`
  + 'Event: the concepts below are to be narrowed. Answer the judge in a '
  + `few lines.\n\n${dataOf({ concepts })}`;

/** `call(role, model, system, task)` is one metered call: { text }. */
const sayOf = (call) => async (who, task) => {
  if (who === JUDGE) {
    return call(JUDGE_SEAT, seatModel(), JUDGE_SYSTEM, task);
  }
  const s = await agentSeat(who);
  return call(who, s.model, s.system, task);
};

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
  const talk = await settle(file.talks, {
    id: `${job}/concept-bar:${tag}`, channel: 'concept-bar',
    opener: JUDGE, answerer: maker, save: file.save, about: held,
    facts: `concepts ${narrow.join(', ')} ranked below the fresh set's best`,
    again: async (words) => (await say(maker,
      answerAsk(words, concepts))).text,
    read: async (t, answer) => verdictOf((await say(JUDGE,
      `${TALK_FORM.confirm}\n${dataOf({ concepts, answer })}`)).text),
    ...upSeats(async (who, task) => (await say(who, task)).text, RULE) });
  if (!wasRuled(talk)) return [];
  const ruled = verdictOf(talk.turns.findLast((x) => x.kind === 'ruling')
    .text);
  if (typeof ruled.stands !== 'boolean') {
    throw new Error('talk: the ruling did not say stands or not');
  }
  return ruled.stands ? narrow : [];
}
