// The model call of an approval seat (LEDGER 4rd): one metered call of
// claudeAsk for the seat, at the model org/runtime.json names for it,
// refused when another model answered. The answer is plain JSON.
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { markOf } from './make-util.mjs';
import { orderAsk } from './order-context.mjs';
import { assertSees, isVisual } from './seat-eyes.mjs';
import { modelOfSeat } from './talk-say.mjs';
import { RULE_ASK, HAVE_ASK } from './talks.mjs';
import { AGAIN, aloneOf } from './strict-answer.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:strategy'];

const REVIEW = 'Reply with JSON only: {"verdict":"approve"|"return"|'
  + '"doubt"|"consult","reasons":["..."],"consult":{"seat":"<id>",'
  + '"question":"..."}}. "consult" is only for verdict consult. "reasons" '
  + 'is never empty: say why in your own words, on an approve too. Give '
  + 'your whole list in one go: every matter you have on this piece. A '
  + 'piece that has not changed since you read it takes no further matter.';
const SAME = 'Reply with JSON only: {"same":true|false,"which":<the number '
  + 'of the ruling, when same>,"words":"<your own words>"}.';
const CONSULT = 'Reply with JSON only: {"stance":"approve"|"return",'
  + '"reasons":["..."]}. "reasons" is never empty: your own words.';
<<<<<<< HEAD
const SAY = 'Reply with JSON only: {"words":"<one or two plain '
  + 'sentences>"}.';
const REMADE = 'Reply with JSON only: {"words":"<the whole changed '
  + 'document>"}.';
||||||| merged common ancestors
const SAY = 'Reply with JSON only: {"words":"<one or two plain '
  + 'sentences>"}.';
=======
const SAY = 'Reply with JSON only: {"words":"<in full: what, where, what it '
  + 'must become>"}.';
>>>>>>> origin/claude/w-fourth-join
const CONFIRM = 'Reply with JSON only: {"settled":true|false,"words":'
  + '"<what you now do, or what is still open>"}.';

/** The words that open each call of a talk, and the form of its answer. */
const TALK = {
  consult: (i) => [`${i.asker} asks you as ${i.seat}: ${i.question}`,
    CONSULT],
  answer: (i) => (i.ruling ? [`You are ${i.seat}. The ruling on ${
    i.artifact}: ${i.question} Confirm what you did on it.`, HAVE_ASK]
    : [`${i.asker} is still not content and asks you as ${
      i.seat}: ${i.question}. Answer what is open.`, SAY]),
  confirm: (i) => [`You are ${i.seat}. You asked: ${i.question} The answer: `
    + `${i.decision}. Does it settle your matter?`, CONFIRM],
  remake: (i) => [`You are ${i.seat}. You made ${i.artifact}. The manager `
    + `ruled on it: ${i.question} Give the whole document, changed as `
    + 'ruled.', REMADE],
  same: (i) => [`You are ${i.seat}. You ruled on ${i.artifact}; the rulings `
    + `are below. ${i.asker} now brings: ${i.question} By its meaning, not `
    + 'its words, is this a matter you have already ruled on?', SAME],
  rule: (i) => [`You are ${i.seat}. Two agents under you have not agreed `
    + `on ${i.artifact} after three rounds. Give your ruling.`, RULE_ASK],
  have: (i) => [`You are ${i.seat}. The ruling on ${i.artifact} is above. `
    + 'It is final. Confirm you have it and say what you do.', HAVE_ASK],
};

/** Who the reading seat may ask, those who usually know first, and what
 * came of a question to no colleague. */
function whom(i) {
  if (!i.others) return '';
  const usual = i.usual.length ? ` Who usually knows this: ${
    i.usual.join(', ')}.` : '';
  const back = i.notColleague === undefined ? '' : ` "${i.notColleague
  }" is not a colleague of yours; whom do you mean?${i.alone ? ' Or decide '
    + 'on the piece yourself: approve, return or doubt.' : ''}`;
  return `\n\nYou may ask any colleague by its id.${usual} The others may `
    + `be asked too: ${i.others.join(', ')}.${back}`;
}

/** The task text of one call. */
export function taskOf(i, doc) {
  // the two seats of a "stands" are asked in their own words (lift-ask)
  if (i.kind === 'lift') return i.task;
  const seen = (i.positions ?? []).map((p) => `${p.seat} ${p.kind}: `
    + `${(p.reasons ?? []).join('; ')}`).join('\n');
  const [head, form] = TALK[i.kind]?.(i)
    ?? [`You are ${i.seat}. Review ${i.artifact} and decide.`, REVIEW];
  const ways = i.closing === true ? ' This is your closing reading of '
    + 'it: approve, or return it with what is still open.' : '';
  const bare = i.unclear === true ? ' Your last answer gave no reason. '
    + 'Give it in "reasons": what is wrong, or why it passes.' : '';
  const again = i.unreadable === true ? ` ${AGAIN}` : bare;
  return `${head}${ways}${again}\n\nDocument:\n${doc}\n\nEarlier positions:\n`
    + `${seen || 'none'}${whom(i)}\n\n${form}`;
}

/** The seat's one object, said alone: an approval quoted is none, and
 * no refusal either: it is unusable, and asked again. */
export function parseAnswer(text) {
  const got = aloneOf(text);
  if (got) return got;
  // no words at all is silence, thrown on as it is; words that cannot be
  // read are unusable and counted
  throw Object.assign(new Error('approval seat: no JSON object in the '
    + 'answer'), String(text ?? '').trim() ? { unusable: true }
    : { noAnswer: true });
}

// a consult's moves are its own talk; the rest return to the maker
const CONSULTING = ['consult', 'answer', 'confirm'];
const channelOf = (i) => (CONSULTING.includes(i.kind) ? 'approval-consult'
  : 'approval-return');

/** An `ask` for `approve()`: `docOf(artifact)` gives the text shown.
 * `order` (an order file) puts the shared order context first (4px). */
export function seatAsk({ root, docOf, call = claudeAsk, order, look }) {
  const ask = orderAsk(call, order);
  return async (i) => {
    const model = modelOfSeat(i.seat,
      path.join(root, 'org', 'runtime.json'));
    // a seat of a visual artifact sees its pixels (fix-seat-sees): the
    // pictures ride in the message, after the cached system text
    // (a reading of the piece; the words of a talk need none)
    const eyes = isVisual(i.artifact) && (i.kind === 'review'
      || i.kind === 'consult');
    const files = eyes ? await look?.(i.artifact, i) : [];
    if (eyes) assertSees(files, `${i.seat} on ${i.artifact}`);
    // the print of these very bytes is what an approval is filed for
    const doc = docOf(i.artifact);
    const call = () => ask({ channel: channelOf(i), actions: ACTIONS,
      model, system: `You are the ${i.seat} of a `
      + 'UAE marketing agency.', task: taskOf(i, doc),
    ...(files.length ? { files } : {}) });
    const r = await call();
    if (!r.model.startsWith(model.replace(/\[.*$/, ''))) {
      throw new Error(`the ${i.seat} seat is ${model}; answered by `
        + r.model);
    }
    return { ...parseAnswer(r.text), costUsd: r.costUsd,
      handed: markOf(doc) };
  };
}
