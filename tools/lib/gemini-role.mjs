// LEDGER 4na, 4nb, 4mn: every seat that reasons, judges or decides is a
// Claude model, for good. The usage gateway lets a Google TEXT call
// through only for the ai-visibility measurement of engines (Gemini is
// one of the engines whose answers are measured), and lets no Arabic
// script go to any Google model, whoever asks. Google's picture, film
// and speech-to-text tools are not text seats: they need no role, but
// the Arabic rule holds for them too.
import { kindOf } from './usage-kind.mjs';

export const MEASURE_ROLE = 'ai-visibility';
/** LEDGER 4or: the one other Google text call: Gemini Flash writes what
 * happens in a video (tools/lib/motion-gemini.mjs); it judges nothing. */
export const MOTION_ROLE = 'motion-notes';
/** Speech-to-text is a tool (it writes down what is said; it neither
 * reasons nor decides): its route stays, under the Arabic rule. */
const STT = /transcribe/i;
const ARABIC = new RegExp('[\\u0600-\\u06FF\\u0750-\\u077F'
  + '\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]');

/** The reason a Google call must not go, or null. `body` is the
 * request body when it is text. */
export function geminiRefusal({ role, provider, model, body }) {
  if (provider !== 'google') return null;
  if (typeof body === 'string' && ARABIC.test(body)) {
    return 'no Arabic script goes to a Google model (LEDGER 4mn)';
  }
  if (kindOf({ provider, model }) !== 'models') return null;
  if (STT.test(String(model))) return null;
  if (role === MEASURE_ROLE || role === MOTION_ROLE) return null;
  return 'a Google text call is made for the ai-visibility measurement '
    + 'only (LEDGER 4na, 4nb; the one exception is the motion notes, '
    + `4or); the role is ${role ?? 'none'}`;
}
