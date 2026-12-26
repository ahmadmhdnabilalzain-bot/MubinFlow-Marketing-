// The seats of the floor-guidelines step and the one gate on words that
// needs no judgement (LEDGER 4mj, 4mu, 4db). Claude Sonnet writes and
// Claude Opus checks (as in 4mn); Gemini sits in neither seat, and no
// cheap model sits. A guideline never names a site: its brand is not
// ours to take.
import { marketingModelOf } from "@payroll/contract";
import type { MarketingCouncilMember } from "./council-types";

// Each seat is an agent on its own model (5dh): the web developer, on
// Sonnet, writes; the creative director, on Opus, checks.
export const MARKETING_FLOOR_WRITER = "web-developer";
export const MARKETING_FLOOR_CHECKER = "creative-director";
export const MARKETING_FLOOR_WRITER_MODEL =
  marketingModelOf(MARKETING_FLOOR_WRITER);
/** The checker's model: always Opus, and never the writer's. */
export const MARKETING_FLOOR_CHECKER_MODEL =
  marketingModelOf(MARKETING_FLOOR_CHECKER);

const CHEAP = /haiku|flash|[-_]lite|[-_]mini\b|nano/i;
const GEMINI = /gemini|google/i;

/** Why these two seats may not run the step, or null. */
export function marketingFloorSeatsRefusal(
  writer: Pick<MarketingCouncilMember, "id" | "vendor" | "model">,
  checker: Pick<MarketingCouncilMember, "id" | "vendor" | "model">):
  string | null {
  const gem = [writer, checker].filter((m) => GEMINI.test(m.model)
    || GEMINI.test(m.vendor));
  if (gem.length > 0) {
    return "no Gemini seat in this step (4mu): "
      + gem.map((m) => `${m.id} on ${m.model}`).join(", ");
  }
  if (writer.model === checker.model) {
    return `the writer and the checker must be different models, both `
      + `${writer.model}`;
  }
  if (!/opus/i.test(checker.model)) {
    return `the checker must be Opus, not ${checker.model} (4mu)`;
  }
  const cheap = [writer, checker].filter((m) => CHEAP.test(m.model));
  return cheap.length === 0 ? null : "no cheap model sits (4db): "
    + cheap.map((m) => `${m.id} on ${m.model}`).join(", ");
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The sites a sentence names: by address, or by name written as a name
 * (the same capitals, inside the sentence). Sentences that begin with a
 * common word that is also a name (`Nothing hides...`) are left be. */
export function marketingFloorNamedBrand(sentence: string,
  sites: readonly { id: string; name?: string }[]): string[] {
  const out: string[] = [];
  for (const s of sites) {
    const host = s.id.split("/")[0] ?? "";
    if (host !== "" && sentence.toLowerCase().includes(host)) {
      out.push(host);
      continue;
    }
    const name = (s.name ?? "").trim();
    if (name.length < 3) continue;
    const at = new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}`
      + `(?![\\p{L}\\p{N}])`, "gu");
    for (const m of sentence.matchAll(at)) {
      if (m.index > 0) { out.push(name); break; }
    }
  }
  return out;
}
