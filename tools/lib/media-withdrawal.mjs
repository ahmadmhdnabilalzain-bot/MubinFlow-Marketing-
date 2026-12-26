// What was returned stays returned until it is withdrawn on purpose. The
// withdrawal is a declared answer, never read out of free words.
import { keepJson, readKept } from './talks.mjs';
import { withFile } from './file-lock.mjs';

export const WITHDRAW_NOTE = 'To pass the very files you returned, first '
  + 'withdraw the finding on purpose, on two lines of their own:\n'
  + 'Withdrawn: yes\nBecause: <what changed in your view>\n';

const field = (text, key) => [...text.matchAll(new RegExp(
  `^[ \\t>*_#\`-]*${key}[ \\t*_]*:(.*)$`, 'gim'))].at(-1)?.[1] ?? '';

const words = (s) => (s.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [])
  .join(' ');

/** The lines of a refusal that could be handed back as a reason. */
const said = (why) => why.split(/[\n.!?؟]+/).map(words)
  .filter((s) => s && !s.startsWith('verdict'));

/** Whole words only: `part` stands inside `all`. */
const within = (part, all) => ` ${all} `.includes(` ${part} `);

/** True where the review takes its finding back: "Withdrawn: yes", and a
 * reason of its own that is more than a refusal handed back. */
function withdrawn(text, refusals) {
  if (words(field(text, 'Withdrawn')) !== 'yes') return false;
  const why = words(field(text, 'Because').replace(/<[^>]*>/g, ''));
  return why.split(' ').length >= 3 && !refusals.flatMap(said)
    .some((s) => within(why, s)
      || (s.split(' ').length >= 3 && within(s, why)));
}

/** Notes a returned take; for a pass, what that take's refusals allow:
 * 'free' (never returned), 'withdrawn' or 'held'. */
export function returnedPrint(file, take, returned, text) {
  if (returned) {
    withFile(file, () => keepJson(file, [...readKept(file, []),
      { take, why: text }]));
    return 'free';
  }
  const why = readKept(file, []).filter((x) => x.take === take)
    .map((x) => x.why);
  if (!why.length) return 'free';
  return withdrawn(text, why) ? 'withdrawn' : 'held';
}

/** A withdrawn take that a confirmed talk accepted is returned no more. */
export function accepted(file, take) {
  withFile(file, () => keepJson(file, readKept(file, [])
    .filter((x) => x.take !== take)));
}
