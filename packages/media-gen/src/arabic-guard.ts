// LEDGER 4mn: Gemini never touches Arabic. Claude writes Arabic and
// Claude Opus checks it; no Arabic text, speech or lettering goes to
// a Gemini or other Google generator. Each Google adapter refuses a
// request that holds Arabic script, before anything is sent.
import { refuse } from "./answer";
import type { Failure } from "./types";

/** Arabic, Arabic Supplement, Extended-A, Presentation Forms A and B. */
const ARABIC_SCRIPT =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export const hasArabicScript = (text: string): boolean =>
  ARABIC_SCRIPT.test(text);

/** The language code of Arabic speech, as a service may name it. */
export const isArabicCode = (code: string | undefined): boolean =>
  /^(ar|ara|arb|arz)(\b|[-_])/i.test(`${code ?? ""} `);

export const NO_ARABIC_TRANSCRIBER = "no transcriber for Arabic: the "
  + "second reading is Gemini and Gemini never touches Arabic "
  + "(LEDGER 4mn)";

/** A refusal when any text holds Arabic script, else null. `what`
 * names the call, e.g. "a Gemini review". */
export function refuseArabic(what: string, ...texts: string[]):
Failure | null {
  return texts.some(hasArabicScript) ? refuse(`${what} is refused: it `
    + "holds Arabic script. Gemini never touches Arabic (LEDGER 4mn): "
    + "Claude writes it, Claude Opus checks it, and lettering is laid "
    + "over by code") : null;
}
