// LEDGER 4na, 4nb, 4mn: every seat that reasons, judges or decides is a
// Claude model, for good. The usage gateway lets a Google TEXT call
// through only for the ai-visibility measurement of engines (Gemini is
// one of the engines whose answers are measured), and lets no Arabic
// script go to any Google model, whoever asks. Google's picture, film
// and speech-to-text tools are not text seats: they need no role, but
// the Arabic rule holds for them too.
import { doorRefusal } from './gemini-door.mjs';
import { kindOf } from './usage-kind.mjs';

export const MEASURE_ROLE = 'marketing-analyst';
export const MEASURE_USE = 'engine-measure';
/** LEDGER 4or: the one other Google text call: Gemini Flash writes what
 * happens in a video (tools/lib/motion-gemini.mjs); it judges nothing. */
export const MOTION_ROLE = 'film-editor';
export const MOTION_USE = 'video-notes';
/** Speech-to-text is a tool (it writes down what is said; it neither
 * reasons nor decides): its route stays, under the Arabic rule. */
const STT = /transcribe/i;

/** The reason a Google call must not go, or null. `body` is the
 * request body when it is text. */
export function geminiRefusal({ role, use, provider, model, body, url }) {
  if (provider !== 'google') return null;
  const door = doorRefusal({ url, body });
  if (door) return door;
  if (kindOf({ provider, model }) !== 'models') return null;
  if (STT.test(String(model))) return null;
  if (role === MEASURE_ROLE && use === MEASURE_USE) return null;
  if (role === MOTION_ROLE && use === MOTION_USE) return null;
  return 'a Google text call is made for the ai-visibility measurement '
    + 'only (LEDGER 4na, 4nb; the one exception is the motion notes, '
    + `4or); the role is ${role ?? 'none'}`;
}
