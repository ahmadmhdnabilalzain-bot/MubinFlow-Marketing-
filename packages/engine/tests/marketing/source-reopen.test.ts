import { describe, expect, it } from "vitest";
import { marketingClientFacts, marketingConditions }
  from "../../src/marketing/conditions";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { FULL_SCOPE } from "./walkthrough-kit";

const doc = (artifact: string, more: object = {}) => ({ artifact,
  version: 1, status: "signed-off", clientApproved: true,
  period: "2026-12-01-31d", ...more });
const ALL = ["proposal", "client-brief", "access-checklist",
  "onboarding-pack"];

function steps(have: object[], sourceReady?: boolean) {
  const held = marketingConditions({ inScope: [...FULL_SCOPE], planIds: [],
    declared: [], clientFacts: marketingClientFacts(["en"]) });
  if (!held.ok) throw new Error("conditions");
  const r: any = marketingNextSteps(have as never, { client: "c-1" as never,
    period: "2026-12-01-31d", today: "2026-12-05", level: 1,
    scope: [...FULL_SCOPE], major: false, conditions: held.held,
    triggers: [], ...(sourceReady === undefined ? {} : { sourceReady }) });
  return r.steps.filter((s: any) => s.kind === "start"
    && s.artifact === "research-dossier");
}

describe("a signed document that waits for a source", () => {
  const waiting = [...ALL.map((a) => doc(a)),
    doc("research-dossier", { waitsForSource: true })];
  it("is made again, as the next version, once a source can read", () => {
    const s = steps(waiting, true);
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ version: 2,
      by: "marketing-strategist" });
  });
  it("stays as it is while no source can", () => {
    expect(steps(waiting, false)).toEqual([]);
    expect(steps(waiting)).toEqual([]);
  });
  it("is not made again where it waits for nothing, or is not signed",
    () => {
      expect(steps([...ALL.map((a) => doc(a)),
        doc("research-dossier")], true)).toEqual([]);
      expect(steps([...ALL.map((a) => doc(a)), doc("research-dossier",
        { waitsForSource: true, status: "draft" })], true)).toEqual([]);
    });
});
