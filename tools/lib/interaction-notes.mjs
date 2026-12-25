// The words a script notices in a live-3D plan (LEDGER 5br): each is a
// note handed to the plan's reader, who judges it by meaning. A word
// alone never stops a plan.
import { CLAIM_WORD } from './preview-prompt.mjs';

export const CODE_WORDS = new RegExp('\\b(liquid|fluid|smoke|aurora|blobs?|'
  + 'particles?|procedural|generative|light patterns?)\\b', 'i');

/** The notes of a plan, or of one index line: [{ word, why }]. */
export function planNotes(p) {
  const text = typeof p === 'string' ? p : JSON.stringify([p?.ideas
    ?.find((i) => i?.id === p.picked), p?.plan, p?.materials]);
  const made = CODE_WORDS.exec(text);
  const claim = CLAIM_WORD.exec(JSON.stringify(p ?? {}));
  return [...(made ? [{ word: made[0],
    why: 'does code make this picture here (the owner\'s rule)?' }] : []),
  ...(claim ? [{ word: claim[0],
    why: 'is a claim made here that nothing on file holds?' }] : [])];
}
