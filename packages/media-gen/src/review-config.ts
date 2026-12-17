// Thinking limit or cache, chosen for each call from the prices
// (measured 17 Dec, lab/w-gemini-cache/probe): a `thinkingConfig` on a
// request stops Neon's implicit cache from reading a repeated prompt.
// Before a call the code knows how much of its start was sent in the
// last few minutes. If reading that from the cache saves more than the
// thinking limit does, the call goes without `thinkingConfig`; else
// with it. The saving of the limit is a set figure (org/gemini-limits
// .json): about 9 900 thinking tokens at the output price.
import limits from "../../../org/gemini-limits.json" with { type: "json" };
import { GOOGLE_USAGE_PRICES } from "./prices-google-text";

type Part = Record<string, any>;
export type SentRequest = { at: number; model: string; system: string;
  parts: Part[] };

const THINKING = { thinkingConfig: { thinkingLevel: limits.thinkingLevel } };
/** The most a call of this phase may write: the council's measured
 * ceiling (org/gemini-limits.json councilCeilings), else the default. */
const perPhase: Record<string, { maxOutputTokens: number }> =
  limits.councilCeilings.perPhase;
const outOf = (phase: string) => ({ maxOutputTokens:
  perPhase[phase]?.maxOutputTokens ?? limits.maxOutputTokens });
const IMAGE_TOKENS = 1120;

/** What a part weighs in tokens, as the usage meter reckons it. */
function tokens(p: Part, chars?: number): number {
  if (typeof p["text"] === "string") {
    return Math.ceil((chars ?? p["text"].length) / 4);
  }
  const d = p["inline_data"];
  if (!d) return 0;
  return String(d.mime_type).startsWith("image/") ? IMAGE_TOKENS
    : Math.ceil(String(d.data).length * 0.75 / 250);
}

function sameChars(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n += 1;
  return n;
}

/** Tokens at the start of `now` that `before` also had, same system. */
export function sharedPrefixTokens(system: string, parts: Part[],
  before: SentRequest): number {
  if (before.system !== system) return 0;
  let n = 0;
  for (let k = 0; k < parts.length && k < before.parts.length; k += 1) {
    const a = parts[k] as Part;
    const b = before.parts[k] as Part;
    if (JSON.stringify(a) === JSON.stringify(b)) { n += tokens(a); continue; }
    if (typeof a["text"] === "string" && typeof b["text"] === "string") {
      n += tokens(a, sameChars(a["text"], b["text"]));
    }
    break;
  }
  return n + Math.ceil(system.length / 4) * (n > 0 ? 1 : 0);
}

/** The creative director's own creative work never gets a thinking
 * limit; only checking calls follow the price rule. A phase in neither
 * list of org/gemini-limits.json is refused, never guessed. */
export function phaseKind(phase: string): "creative" | "checking" {
  if (limits.creativePhases.includes(phase)) return "creative";
  if (limits.checkingPhases.includes(phase)) return "checking";
  throw new Error(`gemini call phase "${phase}" is in neither list of `
    + "org/gemini-limits.json (creativePhases, checkingPhases)");
}

/** The generation config of a call, and why: the cache wins when the
 * start of this call, at least the model's minimum, was sent within
 * the window and reading it saves more than the thinking limit. */
export function reviewConfig(model: string, phase: string, system: string,
  parts: Part[], recent: SentRequest[], now: number):
  { config: Record<string, unknown>; prefixTokens: number;
    cacheSavingMicros: number;
    why: "creative" | "cache" | "thinking-limit" } {
  if (phaseKind(phase) === "creative") {
    return { config: { ...outOf(phase) }, prefixTokens: 0,
      cacheSavingMicros: 0,
      why: "creative" };
  }
  const window = limits.cacheWindowMinutes * 60_000;
  const prefixTokens = Math.max(0, ...recent.filter((r) => r.model === model
    && now - r.at <= window).map((r) => sharedPrefixTokens(system, parts,
    r)));
  const inRow = GOOGLE_USAGE_PRICES.rows[`${model}:in`];
  const cachedRow = GOOGLE_USAGE_PRICES.rows[`${model}:cached`];
  const per = inRow && cachedRow ? inRow.micros - cachedRow.micros : 0;
  const saving = prefixTokens >= limits.cacheMinTokens
    ? prefixTokens * per : 0;
  const cache = saving > limits.thinkingSavingMicros;
  const out = outOf(phase);
  return { config: cache ? { ...out } : { ...THINKING, ...out },
    prefixTokens, cacheSavingMicros: saving,
    why: cache ? "cache" : "thinking-limit" };
}
