// The two prints of the brief's Arabic: a yes is for the exact text; a
// refusal hangs on the words, however they are dressed.
import crypto from 'node:crypto';

const sha = (text) => crypto.createHash('sha256').update(text)
  .digest('hex').slice(0, 16);
/** The print of one Arabic text: a yes is for this text alone. */
export const printOf = (ar) => sha(ar.join('\n').normalize('NFC'));
/** The print a refusal hangs on: vowel marks, stretching, unseen signs
 * and spacing make no new text. */
export const refusedPrint = (ar) => sha(ar.join('\n').normalize('NFC')
  .replace(/[\p{Cf}\u0640\u064B-\u065F\u0670]/gu, '')
  .replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').trim());
export const isRefused = (list, ar) => list.some((r) => r.print
  === refusedPrint(ar));
