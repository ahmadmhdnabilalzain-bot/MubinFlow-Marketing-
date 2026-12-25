// A seat's message on a road of a talk: asked until it holds every point
// of its kind, then filed as written. One that never does stops the work
// loudly, and the talk stays open (lib/talk-content.mjs).
import { LoopRefusal } from './gen-loop-config.mjs';
import { ruling, TALK_FORM } from './gen-loop-talk.mjs';
import { ASKINGS } from './talk-ruling.mjs';
import { CONTENT, fullAsk, render } from './talk-content.mjs';

export const { verdict: VERDICT, ruling: RULING, receipt: HAD,
  restate: CLEAR } = CONTENT.moves;

/** `ask(task)`'s whole message, { text, kind, message }, or with no
 * message where it never was: { holes }. */
export async function whole(ask, kind, task, road) {
  const got = await fullAsk(ask, kind, task, road);
  return got.message
    ? { ...got, text: render(got.kind, got.message) } : got;
}

/** The same, where the work stops without it. */
export async function sent(ask, kind, task, road) {
  const got = await whole(ask, kind, task, road);
  if (!got.message) {
    throw new LoopRefusal(`the message is not whole: ${
      got.holes.join(' ')}`);
  }
  return got;
}

const RESTATE = 'Before anything is made: from this message alone, say what '
  + 'you will do, one answer for each change (clear true). What you cannot '
  + 'say, ask (clear false).';

/** The changes `points` as their maker takes them: it says what it will do,
 * and asks its sender what it cannot say. Nothing is made before that.
 * `maker`, `sender`: (task) => reply; `from`: the sender's role. */
export async function taken(points, { maker, sender, from }) {
  let full = points;
  for (let n = 0; n < ASKINGS; n += 1) {
    const got = await sent(maker, CLEAR, `${RESTATE}\n\n${full}`,
      { from: 'maker', to: from });
    if (got.kind === 'answer') return full;
    const back = await sent(sender, 'answer', `${full}\n\n--- asked ---\n${
      got.text}`, { from, to: 'maker' });
    full = `${full}\n\n--- answered ---\n${back.text}`;
  }
  throw new LoopRefusal('the maker still cannot say what it will do; '
    + 'nothing is made');
}

/** The manager's ruling and each side's word that it has it, both whole.
 * One that is never whole reads as none given; `lacking` keeps what it was
 * sent back with. `ask(who, move)`: (task) => reply; `shown(t)`: the work
 * and the whole talk; `more`: what a ruling leads to here. */
export function above({ ask, maker, shown, more, lacking = [] }) {
  const rule = async (t) => {
    const got = await whole(ask(t.ruler, 'rule'), RULING, ruling(t.ruler,
      `${TALK_FORM.rule} ${more()}\n\n${shown(t)}`),
    { from: 'manager', to: 'maker' });
    if (!got.message) {
      lacking.push(...got.holes);
      return '{}';
    }
    return JSON.stringify({ stands: got.message.stands, words: got.text });
  };
  const have = async (who, t) => {
    const from = who === maker ? 'maker' : 'reader';
    const got = await whole(ask(who, who === maker ? 'ack' : 'have'), HAD,
      `${TALK_FORM.have}\n\n--- the ruling ---\n${t.answer}`,
      { from, to: 'manager' });
    if (!got.message) return '{"unread":true}';
    return JSON.stringify({ confirmed: got.message.confirmed,
      words: got.text });
  };
  return { rule, have };
}
