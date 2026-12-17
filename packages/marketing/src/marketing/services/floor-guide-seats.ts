// The seats of the floor-guidelines step and the one gate on words that
// needs no judgement (LEDGER 4mj, 4ly, 4db). The writer is the
// creative director's seat, on the strongest Gemini model; the checker
// is of the other model family; neither is a cheap model. A guideline
// never names a site: its brand is not ours to take.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { MarketingCouncilMember } from "./council-types";

/** The creative director's runtime model (LEDGER 4ly, 4mk): what
 * `org/runtime.json` says, read from the root, never held here. Throws
 * when the file does not name one. */
export function marketingFloorWriterModel(root: string): string {
  const file = path.join(root, "org/runtime.json");
  const m = (JSON.parse(readFileSync(file, "utf8")) as
    { models?: Record<string, string> }).models?.["creative-director"];
  if (typeof m !== "string" || m === "") {
    throw new Error("org/runtime.json names no creative-director model");
  }
  return m;
}

const CHEAP = /haiku|flash|[-_]lite|[-_]mini\b|nano/i;

/** Why these two seats may not run the step, or null. */
export function marketingFloorSeatsRefusal(
  writer: Pick<MarketingCouncilMember, "id" | "vendor" | "model">,
  checker: Pick<MarketingCouncilMember, "id" | "vendor" | "model">,
  writerModel: string): string | null {
  if (writer.model !== writerModel) {
    return `the writer is the creative director's seat on `
      + `${writerModel}, not ${writer.model} (4ly)`;
  }
  if (writer.vendor === checker.vendor) {
    return "the checker must be of the other model family, not "
      + `${checker.vendor}`;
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
