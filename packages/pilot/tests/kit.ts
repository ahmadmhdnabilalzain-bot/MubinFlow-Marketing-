// What the proofs share: a run folder outside the repository, a
// made-up client's decisions file, and a scripted stand-in for the
// model that goes through the real runner and the real tool host.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingTask } from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import { scriptOf } from
  "../../marketing/tests/marketing/services/m2a-kit";
import type { Decisions } from "../src/decisions";

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "../../..");
export const CLIENT = "demo-bakery";

export const tempRun = () =>
  mkdtempSync(path.join(tmpdir(), "pilot-test-"));

/** The model of a test: it makes the calls the step asks for. */
export function scripted(seen: MarketingTask[] = []):
  (t: MarketingTask) => ModelSession {
  return (t) => ({ run: async (r) => {
    seen.push(t);
    for (const c of scriptOf(t).calls) await r.dispatch(c.tool, c.input);
    return { reason: "finished", turns: 2, costMicros: 1000,
      usage: { inputTokens: 100, outputTokens: 50, cachedTokens: 0 } };
  } });
}

const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" as const };

/** A made-up client's decisions: intake only, no approvals. */
export function decisionsOf(more: Partial<Decisions> = {}): Decisions {
  return { client: CLIENT, period: "2026-12", people: { owner: OWNER },
    intake: { by: "owner", at: "2026-12-06T08:00:00+04:00",
      website: "https://demo-bakery.example/",
      socialLinks: [{ platform: "instagram",
      url: "https://instagram.example/demo-bakery" }],
      notes: "A small family bakery. Made up for this test." },
    decisions: [], ...more };
}

export function writeDecisions(folder: string, d: Decisions) {
  writeFileSync(path.join(folder, "decisions.json"),
    JSON.stringify(d, null, 2));
}
