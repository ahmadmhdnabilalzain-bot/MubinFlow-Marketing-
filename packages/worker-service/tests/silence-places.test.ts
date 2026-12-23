// Every place that approves on a client's silence, listed. Each rests on
// the check that the client was really told; a new place, or one more in
// a listed file, fails here until it is listed with its check.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const APPROVES = new RegExp("marketingSilence(Verdict|OnAction)\\("
  + "|silenceApproves\\(|(approvedBy|how) ?[:=] ?\"silence\""
  + "|, \"silence\"\\)");

type Place = [count: number, check: string | null, why?: string];
const W = "packages/worker-service/src/";
const M = "packages/marketing/src/marketing/services/";
const E = "packages/engine/src/marketing/";
const PLACES: Record<string, Place> = {
  [`${W}silence.ts`]: [1, "clientTold("],
  [`${W}search-client.ts`]: [2, "p.heard?.("],
  [`${W}ads-order.ts`]: [2, "clientTold("],
  [`${W}logo-client.ts`]: [1, "clientTold("],
  [`${W}social-order.ts`]: [2, "heardAt("],
  [`${W}social-script.ts`]: [1, "heardAt("],
  [`${W}social-direction.ts`]: [1, "heardAt("],
  // told on the client's own screen, with the date it showed them
  [`${M}queue-silence.ts`]: [1, "silenceUntil"],
  [`${W}social-order-rules.ts`]: [2, null, "judges; callers check"],
  [`${W}schedule-ports.ts`]: [1, null, "carries the content order's"],
  [`${M}prepublish-schedule.ts`]: [1, null, "checks one already given"],
  [`${E}silence.ts`]: [1, null, "the rule itself"],
  [`${E}silence-action.ts`]: [1, null, "the rule itself"],
  ["apps/web/src/app/client/actions.ts"]: [1, null, "a form's field"],
  ["tools/contra-live.mjs"]: [1, null, "a proof; approves nothing"],
};

const sources = (): string[] => [...readdirSync(path.join(ROOT,
  "packages")).map((p) => `packages/${p}/src`), "apps/web/src", "tools"]
  .flatMap((d) => {
    try {
      return readdirSync(path.join(ROOT, d), { recursive: true,
        encoding: "utf8" }).filter((f) => /\.(ts|tsx|mjs)$/.test(f)
        && !f.includes(".test.")).map((f) => `${d}/${f}`);
    } catch { return []; }
  });

const approvals = (text: string) => text.split("\n").filter((l) =>
  APPROVES.test(l) && !/^\s*(\/\/|\*|\/\*)/.test(l)).length;

/** What is wrong with a file, or nothing. */
function fault(file: string, text: string): string | null {
  const n = approvals(text);
  const place = PLACES[file];
  if (!place) return n ? `${file}: a new place approves on silence` : null;
  const [count, check] = place;
  if (n !== count) return `${file}: ${n} places, ${count} listed`;
  return check && !text.includes(check)
    ? `${file}: no told check (${check})` : null;
}

describe("approval by silence", () => {
  it("happens only in the listed places, each with its told check", () => {
    const found = sources().map((f) =>
      fault(f, readFileSync(path.join(ROOT, f), "utf8"))).filter(Boolean);
    expect(found).toEqual([]);
    const seen = new Set(sources());
    expect(Object.keys(PLACES).filter((f) => !seen.has(f))).toEqual([]);
  });
  it("fails on a new place, and on a listed one without its check", () => {
    const bare = "const v = marketingSilenceVerdict({ shownAt });";
    expect(fault(`${W}new-order.ts`, bare)).toMatch(/a new place/);
    expect(fault(`${W}logo-client.ts`, bare)).toMatch(/no told check/);
  });
});
