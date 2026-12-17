import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_CAMPAIGN_DOCUMENTS, MARKETING_SLOT_DOCUMENTS,
  marketingPlanTriggers,
} from "../../src/marketing/plan-triggers";
import { MarketingTrigger } from "../../src/marketing/triggers";

const calendar = (over: object = {}) => ({ artifact: "content-calendar",
  version: 1, status: "released", period: "2026-12-01-31d",
  body: { postSlots: [{ id: "rim_202612_001" }, { id: "rim_202612_002" }],
    postContent: [{ id: "rim_202612_001", contentType: "static" },
      { id: "rim_202612_002", contentType: "carousel" }],
    postMessage: [{ id: "rim_202612_001", language: "en" },
      { id: "rim_202612_002", language: "both" }] },
  ...over });
const plan = (over: object = {}) => ({ artifact: "paid-media-plan",
  version: 2, status: "released", period: "2026-12-01-31d",
  body: { structure: { campaigns: [{ name: "Winter Sale!" }] } }, ...over });

describe("plan triggers", () => {
  it("gives one trigger per slot and document", () => {
    const t = marketingPlanTriggers([calendar()]);
    expect(t).toHaveLength(2 * MARKETING_SLOT_DOCUMENTS.length);
    for (const x of t) expect(MarketingTrigger.safeParse(x).success)
      .toBe(true);
    expect(t.map((x) => x.key)).toContain("rim-202612-001");
    expect(t[0]?.from).toEqual({ document: { artifact: "content-calendar",
      version: 1 } });
  });
  it("gives one trigger per campaign, keyed by a slug", () => {
    const t = marketingPlanTriggers([plan()]);
    expect(t).toHaveLength(MARKETING_CAMPAIGN_DOCUMENTS.length);
    expect(t.every((x) => x.key === "winter-sale")).toBe(true);
  });
  it("gives nothing for a document that is not released", () => {
    for (const status of ["draft", "in-review", "signed-off",
      "superseded", "changes-requested"]) {
      expect(marketingPlanTriggers([calendar({ status }),
        plan({ status })])).toEqual([]);
    }
  });
  it("gives nothing for a body it cannot read", () => {
    expect(marketingPlanTriggers([calendar({ body: {} }),
      plan({ body: null }), calendar({ body: { postSlots: [{}] } })]))
      .toEqual([]);
  });
  it("gives nothing for any other artifact, or a bad period", () => {
    expect(marketingPlanTriggers([{ ...calendar(), artifact: "sop" },
      calendar({ period: "soon" })])).toEqual([]);
  });
  it("is the same in any order and with a repeat", () => {
    const a = [calendar(), plan(), calendar({ version: 2 })];
    const one = marketingPlanTriggers(a);
    expect(marketingPlanTriggers([...a].reverse())).toEqual(one);
    expect(marketingPlanTriggers([...a, ...a])).toEqual(one);
    expect(one.filter((t) => t.artifact === "copy-deliverable")[0]?.from)
      .toEqual({ document: { artifact: "content-calendar", version: 2 } });
  });
  it("never throws, whatever it is given", () => {
    const boom = { get status(): string { throw new Error("x"); } };
    for (const x of [null, undefined, 5, "x", [boom], [null], {}]) {
      expect(() => marketingPlanTriggers(x as never)).not.toThrow();
    }
    fc.assert(fc.property(fc.anything(), (v) => {
      expect(Array.isArray(marketingPlanTriggers([v] as never))).toBe(true);
    }), { numRuns: 200 });
  });
});
