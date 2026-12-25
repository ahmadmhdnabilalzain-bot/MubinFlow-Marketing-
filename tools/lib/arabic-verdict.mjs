// The arabic-pass channel's one yes or no (org/talk-channels.json): the
// writer who asked for Arabic reads it and says it means what was meant,
// or names the lines that do not.
const list = (v) => (Array.isArray(v) ? v : []);

import { holds } from './talk-say.mjs';

export const CONFIRM = 'You wrote, or asked for, these words; the Arabic '
  + 'editor put them into Arabic. Read each Arabic line against its '
  + 'English, or against the facts where there is none. Answer one JSON '
  + 'object {"settled":true|false,"words":"…","open":[{"id","why"}]}:'
  + ' open lists every line whose Arabic does not say what was meant, and '
  + `is empty when settled is true. ${holds('approval', 'change')}`;

/** What is wrong with a verdict on the lines `ids`, as field faults. */
export function verdictFaults(a, ids) {
  const out = [];
  const no = (field, fault) => out.push({ field, fault });
  if (typeof a.settled !== 'boolean') no('settled', 'is not true or false');
  if (!String(a.words ?? '').trim()) no('words', 'is empty');
  const open = list(a.open);
  if (a.settled === false && open.length === 0) no('open', 'names no line');
  if (a.settled === true && open.length > 0) no('open', 'is not empty');
  for (const o of open) {
    if (!ids.includes(o?.id)) no('open', `${o?.id}: is no line sent`);
    if (!String(o?.why ?? '').trim()) no('open', `${o?.id}: gives no why`);
  }
  return out;
}
