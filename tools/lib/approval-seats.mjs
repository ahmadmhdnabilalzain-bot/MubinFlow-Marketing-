// The model call of an approval seat (LEDGER 4rd): one metered call of
// claudeAsk for the seat, at the model org/runtime.json names for it,
// refused when another model answered. The answer is plain JSON.
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { orderAsk } from './order-context.mjs';
import { assertSees, isVisual } from './seat-eyes.mjs';
import { RULE_ASK, HAVE_ASK } from './talks.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:strategy'];

const REVIEW = 'Reply with JSON only: {"verdict":"approve"|"return"|'
  + '"doubt"|"consult","reasons":["..."],"consult":{"seat":"<id>",'
  + '"question":"..."}}. "consult" is only for verdict consult. "reasons" '
  + 'is never empty: say why in your own words, on an approve too.';
const CONSULT = 'Reply with JSON only: {"stance":"approve"|"return",'
  + '"reasons":["..."]}. "reasons" is never empty: your own words.';
const SAY = 'Reply with JSON only: {"words":"<one or two plain '
  + 'sentences>"}.';
const DONE = 'Reply with JSON only: {"done":true|false,"words":"<what you '
  + 'did, or why you do not>"}.';
const CONFIRM = 'Reply with JSON only: {"settled":true|false,"words":'
  + '"<what you now do, or what is still open>"}.';

/** The words that open each call of a talk, and the form of its answer. */
const TALK = {
  consult: (i) => [`${i.asker} asks you as ${i.seat}: ${i.question}`,
    CONSULT],
  answer: (i) => (i.ruling ? [`You are ${i.seat}. The ruling on ${
    i.artifact}: ${i.question} Do it, or say that you will not.`, DONE]
    : [`${i.asker} is still not content and asks you as ${
      i.seat}: ${i.question}. Answer what is open.`, SAY]),
  confirm: (i) => [`You are ${i.seat}. You asked: ${i.question} The answer: `
    + `${i.decision}. Does it settle your matter?`, CONFIRM],
  rule: (i) => [`You are ${i.seat}. Two agents under you have not agreed `
    + `on ${i.artifact} after three rounds. Give your ruling.`, RULE_ASK],
  have: (i) => [`You are ${i.seat}. The ruling on ${i.artifact} is above. `
    + 'It is final. Confirm you have it and say what you do.', HAVE_ASK],
};

export function seatModelOf(root, seat) {
  const rt = JSON.parse(fs.readFileSync(path.join(root, 'org',
    'runtime.json'), 'utf8'));
  const m = rt.models?.[seat];
  if (!m) throw new Error(`org/runtime.json has no model for ${seat}`);
  return m;
}

/** The task text of one call. */
export function taskOf(i, doc) {
  const seen = (i.positions ?? []).map((p) => `${p.seat} ${p.kind}: `
    + `${(p.reasons ?? []).join('; ')}`).join('\n');
  const [head, form] = TALK[i.kind]?.(i)
    ?? [`You are ${i.seat}. Review ${i.artifact} and decide.`, REVIEW];
  const ways = i.closing === true ? ' This is your closing reading of '
    + 'it: approve, or return it with what is still open.' : '';
  const again = i.unclear === true ? ' Your last answer gave no reason. '
    + 'Give it in "reasons": what is wrong, or why it passes.' : '';
  return `${head}${ways}${again}\n\nDocument:\n${doc}\n\nEarlier positions:\n`
    + `${seen || 'none'}\n\n${form}`;
}

export function parseAnswer(text) {
  const m = /\{[\s\S]*\}/.exec(text);
  if (!m) throw new Error('approval seat: no JSON in the answer');
  return JSON.parse(m[0]);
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
    const model = seatModelOf(root, i.seat);
    // a seat of a visual artifact sees its pixels (fix-seat-sees): the
    // pictures ride in the message, after the cached system text
    // (a reading of the piece; the words of a talk need none)
    const eyes = isVisual(i.artifact) && (i.kind === 'review'
      || i.kind === 'consult');
    const files = eyes ? await look?.(i.artifact, i) : [];
    if (eyes) assertSees(files, `${i.seat} on ${i.artifact}`);
    const r = await ask({ channel: channelOf(i), actions: ACTIONS,
      model, system: `You are the ${i.seat} of a `
      + 'UAE marketing agency.', task: taskOf(i, docOf(i.artifact)),
    ...(files.length ? { files } : {}) });
    if (!r.model.startsWith(model.replace(/\[.*$/, ''))) {
      throw new Error(`the ${i.seat} seat is ${model}; answered by `
        + r.model);
    }
    return { ...parseAnswer(r.text), costUsd: r.costUsd };
  };
}
