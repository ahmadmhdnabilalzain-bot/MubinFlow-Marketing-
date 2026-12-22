// The fixed prompt set: checked once, then hashed so a later run can
// show it used the same wording. Size 30 to 50, split by language
// (skills/ai-search/measurement.md, read 2026-12-10); a set that is
// smaller or lopsided is still allowed to run, with a named warning.
import { MARKETING_RUNAWAY_ITEMS } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MarketingAiPrompt, MARKETING_AI_ANSWER_LANGUAGES,
} from "./ai-answer-types";
import type { MarketingAiAnswerCode } from "./ai-answer-types";
import { marketingCarriesArabic } from "./arabic-normalise";

export type MarketingAiSetCheck = {
  ok: true;
  prompts: MarketingAiPrompt[];
  perLanguage: Record<string, number>;
  warnings: string[];
  fingerprint: string;
};

/** FNV-1a over the ids, languages and text: not a secret, only a way
 * to see that two runs used the same set. */
function fingerprint(prompts: readonly MarketingAiPrompt[]): string {
  let h = 0x811c9dc5;
  const s = prompts.map((p) => `${p.id}|${p.language}|${p.text}`)
    .join("\n");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

function problems(list: MarketingAiPrompt[]): string | null {
  const ids = new Set<string>();
  for (const p of list) {
    if (ids.has(p.id)) return `prompt id "${p.id}" is used twice`;
    ids.add(p.id);
    const ar = marketingCarriesArabic(p.text);
    if (p.language === "ar" && !ar) {
      return `prompt "${p.id}" is tagged Arabic but has no Arabic`;
    }
    if (p.language === "en" && ar) {
      return `prompt "${p.id}" is tagged English but holds Arabic`
        + " script; split it or tag it Arabic";
    }
  }
  return null;
}

/** Reads a prompt set. Refuses a malformed or repeated prompt. */
export function marketingAiAnswerSet(input: unknown):
  MarketingAiSetCheck | MarketingRefusal<MarketingAiAnswerCode> {
  const parsed = MarketingAiPrompt.array().min(1).max(MARKETING_RUNAWAY_ITEMS)
    .safeParse(input);
  if (!parsed.success) {
    return marketingRefuse("bad-prompt-set",
      "The prompt set is not a list of valid prompts.");
  }
  const bad = problems(parsed.data);
  if (bad) return marketingRefuse("bad-prompt-set", bad + ".");
  const per: Record<string, number> = {};
  for (const l of MARKETING_AI_ANSWER_LANGUAGES) per[l] = 0;
  for (const p of parsed.data) per[p.language] = per[p.language]! + 1;
  const warnings: string[] = [];
  const n = parsed.data.length;
  if (n < 30 || n > 50) {
    warnings.push(`The set has ${n} prompts; the pack asks for 30 to 50.`);
  }
  for (const l of MARKETING_AI_ANSWER_LANGUAGES) {
    if (per[l] === 0) {
      warnings.push(`No ${l === "ar" ? "Arabic" : "English"} prompt: `
        + "that language cannot be reported.");
    }
  }
  return { ok: true, prompts: parsed.data, perLanguage: per, warnings,
    fingerprint: fingerprint(parsed.data) };
}
