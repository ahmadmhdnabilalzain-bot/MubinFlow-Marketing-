// The search reader's own prompts and the only answer it may give
// (w-meaning-search). The door's reader path takes these systems and no
// other, and hands back a short list: it cannot make or judge anything.
import { SONNET }
  from './claude-pair.mjs';
export const READER_MODEL = SONNET;
export const PHRASE_SYSTEM = 'You rewrite a search question for a '
  + 'marketing agency knowledge base. Reply with a JSON array of 5 '
  + 'strings and nothing else: 3 English phrasings in the words an expert '
  + 'handbook would use, each different, then 2 Arabic phrasings.';
export const pickSystem = (n) => 'You are given a question and a numbered '
  + 'index, one line per passage. Judge by meaning, not shared words. Reply '
  + `with a JSON array of the numbers of the ${n} passages that best answer `
  + 'the question, best first, and nothing else.';
export const PICK_SYSTEM = pickSystem(5);
/** The picks a task is handed at the door. */
export const TASK_PICKS = 10;
export const READER_SYSTEMS = [PHRASE_SYSTEM, PICK_SYSTEM,
  pickSystem(TASK_PICKS)];
export const PROMPT_MAX = 120_000;

/** The first JSON array in a reply; throws when there is none. */
export function arrayIn(text) {
  const m = /\[[\s\S]*\]/.exec(String(text));
  if (!m) {
    throw new Error(`no list in the reply: ${String(text).slice(0, 80)}`);
  }
  return JSON.parse(m[0]);
}

/** The reply as the reader may give it: at most 12 numbers or short
 * strings. Anything else is refused. */
export function readerList(text) {
  const list = arrayIn(text);
  const ok = (x) => Number.isInteger(x)
    || (typeof x === 'string' && x.length <= 300);
  if (!Array.isArray(list) || list.length > 12 || !list.every(ok)) {
    throw new Error('the reader answered more than a short list');
  }
  return list;
}
