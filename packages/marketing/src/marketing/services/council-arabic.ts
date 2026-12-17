// LEDGER 4mn: Gemini never touches Arabic. A seat whose model is Gemini
// is given a packet with no Arabic script at all (the brief, the old
// copy, statements, screens, cited core: the whole prompt), and is told
// once that the Arabic is left out. Claude seats keep the full text, and
// the code's own checks (a statement or concept quoting the old site)
// still run on the full copy, for they read the input, not the prompt.
import type { MarketingCouncilMember } from "./council-types";

/** The ranges the usage gateway refuses to send to Google. */
const RANGES = "\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF"
  + "\\uFB50-\\uFDFF\\uFE70-\\uFEFF";
const RUN = new RegExp(`[${RANGES}]+(?:[ \\t\\u200C\\u200D]+[${RANGES}]+)*`,
  "g");
const ANY = new RegExp(`[${RANGES}]`);

export const hasArabic = (text: string): boolean => ANY.test(text);
export const withoutArabic = (text: string): string => text.replace(RUN, "");

export const NO_ARABIC_NOTE = "Arabic copy omitted: Claude members read it "
  + "(LEDGER 4mn).";

export const isGemini = (m: MarketingCouncilMember): boolean =>
  /gemini/i.test(m.model);

/** What a member is sent: unchanged for a Claude seat; for a Gemini
 * seat the same words with every Arabic run dropped. The note goes in
 * the system text (the same in every round, so the prefix is stable)
 * when the input held Arabic at all. */
export function seenBy(m: MarketingCouncilMember, arabic: boolean,
  system: string, prompt: string): { system: string; prompt: string } {
  if (!isGemini(m)) return { system, prompt };
  return { system: `${withoutArabic(system)}${arabic ? ` ${NO_ARABIC_NOTE}`
    : ""}`, prompt: withoutArabic(prompt) };
}
