// A site page's verdict may rest on the sector's own references, the ones
// bar-compare shows (LEDGER 5af): at least three of them, and one with no
// picture is named, never a silent pass or a forced fail. Every other rule
// of the verdict stays.
import { describe, expect, it } from "vitest";
import {
  marketingVisualShownProblems, MarketingVisualFiled,
} from "@payroll/contract";
import { evidenceOf, visualVerdictOf } from "./floor-kit";

const BAR = ["ref-one", "ref-two", "ref-three"];

function verdict(ids: string[], ours = 9) {
  const v = visualVerdictOf({ client: "rimal-cafe", kind: "page",
    subject: "J1", version: "v1", ours, evidence: evidenceOf("page"),
    only: [] });
  const whole = visualVerdictOf({ client: "rimal-cafe", kind: "page",
    subject: "J1", version: "v1", ours, evidence: evidenceOf("page") });
  const references = ids.map((id, i) => ({ ...whole.references[i]!, id }));
  const aspects = Object.fromEntries(Object.entries(whole.aspects).map(
    ([a, s]) => [a, { ours: s!.ours, refs: Object.fromEntries(ids.map(
      (id) => [id, 6])) }]));
  const outcome: "pass" | "fail" = ids.length >= 3 && ours > 6
    ? "pass" : "fail";
  return { ...whole, references, aspects, notSeen: ["ref-without-picture"],
    basis: "bar" as const,
    outcome, cd: v.cd };
}
const shown = (v: ReturnType<typeof verdict>) =>
  marketingVisualShownProblems([v], { kind: "page", subject: "J1",
    version: "v1" }, {}, "put to the client for approval");

describe("a page beside the sector's references", () => {
  it("passes on three, naming the one with no picture", () => {
    const v = verdict(BAR);
    expect(MarketingVisualFiled.safeParse(v).error).toBeUndefined();
    expect(shown(v)).toEqual([]);
  });
  it("refuses an empty set and fewer than three, plainly", () => {
    for (const ids of [[], BAR.slice(0, 2)]) {
      const v = { ...verdict(ids), outcome: "pass" as const };
      const said = MarketingVisualFiled.safeParse(v).error?.message ?? "";
      expect(said).toContain("at least 3 of the sector's references");
    }
  });
  it("falls short of one of them and does not pass", () => {
    expect(shown(verdict(BAR, 5)).join()).toContain("no passing verdict");
  });
  it("is for a page only: other pieces keep the whole list", () => {
    const v = { ...verdict(BAR), kind: "logo" as const };
    expect(MarketingVisualFiled.safeParse(v).success).toBe(false);
  });
});
