// What the seats of an arabic-pass talk are asked and what they send: each
// message holds the points of its kind (org/talk-content.json) before it is
// filed or acted on.
import { contextParts } from './order-context.mjs';
import { HAD, RULING, sent, VERDICT, whole } from './talk-road.mjs';

export const CHANGED = 'You wrote these Arabic lines. The Arabic gate '
  + 'changed some (`now`) or refused them (`held`). Say whether you accept '
  + 'what it did. Where you do not, name the lines and why. The same '
  + 'object also holds "open": [{"id","why"}], one for each line you do '
  + 'not accept, empty where you accept all.';
export const REREAD = 'You wrote, or asked for, these words; the Arabic '
  + 'editor put them into Arabic. Read each Arabic line against its '
  + 'English, or against the facts where there is none. The '
  + 'same object also holds "open": [{"id","why"}], every line whose Arabic '
  + 'does not say what was meant, empty where all do.';
export const MEND = 'The writer of these Arabic lines does not accept what '
  + 'was done to the ones named. Answer each with the line that stands: '
  + 'Modern Standard Arabic, names in Latin letters. The same object also '
  + 'holds "lines": [{"id","ar"}], one for each.';

const KIND = { verdict: VERDICT, ruling: RULING, work: 'work' };

/** `ask`'s whole message of `kind`: its fields, and `words`, the message
 * as it is filed. */
export async function message(ask, kind, task, road) {
  const got = await sent(ask, KIND[kind], task, road);
  return { ...got.message, words: got.text };
}

/** The brief and the client's own words on `order`, for the one who
 * rules; an order with no signed intake gives its brief as it stands. */
export function clientSide(order) {
  try {
    const p = contextParts(order);
    return `BRIEF:\n${p.brief}\n\nTHE CLIENT SAID:\n${p.talk}`;
  } catch {
    return `BRIEF:\n${JSON.stringify(order?.brief ?? order?.intake ?? {})}`;
  }
}

/** The manager's ruling, on everything there is to see. One that is never
 * whole reads as none given, and the talk's own counts hold it. */
export async function ruled(say, t, { known, shown, open }) {
  const got = await whole((task) => say(t.ruler, 'rule', task, t), RULING,
    `Rule on this talk.\n\n--- the brief and the client's words ---\n${
      known}\n\n--- the work ---\n${shown}\n\n--- the talk and the open `
    + `lines ---\n${JSON.stringify({ turns: t.turns, open })}`,
    { from: 'manager', to: 'maker' });
  return got.message ? JSON.stringify({ stands: got.message.stands,
    words: got.text }) : '{}';
}

/** A side's word that it has the ruling. */
export async function had(say, who, t, isMaker) {
  const got = await whole((task) => say(who, 'have', task, t), HAD,
    `Say whether you have this ruling.\n\n--- the ruling ---\n${t.answer}`,
    { from: isMaker ? 'maker' : 'reader', to: 'manager' });
  return got.message ? JSON.stringify({ confirmed: got.message.confirmed,
    words: got.text }) : '{"unread":true}';
}
