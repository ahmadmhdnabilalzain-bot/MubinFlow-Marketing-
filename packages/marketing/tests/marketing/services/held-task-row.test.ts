// A returned document whose maker hands nothing in holds its task, and
// the account manager has one row for it, not only the operator.
import { describe, expect, it } from "vitest";
import type { MarketingTask } from "@payroll/contract";
import { CLIENT, m2aRig, scriptOf, walkAll } from "./m2a-kit";

const ART = "access-checklist";
const BG = "brand-guidelines";

/** A signer sends v1 back; then its maker hands nothing in. A reviewer's
 * point first, where `point`. */
async function run(art: string, point: boolean) {
  let sent = false;
  let asked = !point;
  const script = (t: MarketingTask) => {
    if (t.artifact !== art) return scriptOf(t);
    if (t.step === "submit") return { calls: [] };
    if (t.step === "review" && !asked) {
      asked = true;
      return { calls: [{ tool: "review_record" as const, input: {
        client: CLIENT, ref: { artifact: art, version: 1 },
        points: [{ id: "bg-1", text: "Name the login owner",
          rule: "the brand guidelines name who logs in",
          kind: "blocking", ground: "fact" }] } }] };
    }
    if (t.step === "sign-off" && !sent) {
      sent = true;
      return { calls: [{ tool: "signoff_decide" as const, input: {
        client: CLIENT, ref: { artifact: art, version: 1 },
        kind: "sign-off", decision: "return", openItems: [
          { item: "Say who logs in", owner: "client-onboarding" }] } }] };
    }
    return scriptOf(t);
  };
  const r = await m2aRig({ script });
  await walkAll(r);
  await walkAll(r, {}, false);
  const rows = await r.ports.store.list(CLIENT, "alarm",
    (a) => a.subject.startsWith("held "));
  return rows.ok ? rows.records.map((x) => x.record) : [];
}

describe("a held returned document tells the account manager", () => {
  it.each([["a signer's return", ART, false],
    ["a reviewer's change, then the return", BG, true]] as const)(
    "%s: one row", async (_, art, point) => {
      const rows = await run(art, point);
      expect(rows).toHaveLength(1);
      expect(rows[0]!.owner).toBe("account-manager");
      expect(rows[0]!.figures).toContain(art);
    }, 120_000);
});
