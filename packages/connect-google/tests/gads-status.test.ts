import { describe, expect, it } from "vitest";
import { buildPlan } from "../src/gads-build";
import { statusOps } from "../src/gads-status";
import type { Plan } from "../src/gads-plan";

const C = "1234567890";
const camp = `customers/${C}/campaigns/7`;

describe("a campaign's status is the only change after the create", () => {
  it("enables the ads and the campaign, status alone", () => {
    const r = statusOps({ customer: C, campaign: camp,
      ads: [`customers/${C}/adGroupAds/3~4`] }, "ENABLED");
    expect(r).toMatchObject({ ok: true });
    if (!r.ok) return;
    expect(r.ops).toHaveLength(2);
    for (const op of r.ops) {
      const body = Object.values(op)[0] as any;
      expect(body.updateMask).toBe("status");
      expect(Object.keys(body.update)).toEqual(["resourceName", "status"]);
    }
  });
  it("refuses another account's campaign or a budget's name", () => {
    expect(statusOps({ customer: C, campaign:
      "customers/999/campaigns/7" }, "PAUSED")).toMatchObject({ ok: false });
    expect(statusOps({ customer: C, campaign:
      `customers/${C}/campaignBudgets/7` }, "PAUSED"))
      .toMatchObject({ ok: false });
  });
  it("gives a campaign with a last day an end at that day", () => {
    const plan: Plan = { customer: C, currency: "AED", negatives: [],
      campaign: { name: "n", dailyBudget: 10, bidding: "MAXIMIZE_CLICKS",
        locations: ["2784"], languages: ["1000"], endDate: "2027-01-05" },
      adGroups: [{ name: "g", keywords: [{ text: "cake", match: "PHRASE" }],
        ads: [{ headlines: ["One", "Two", "Three"], descriptions:
          ["First words.", "Second words."],
        finalUrl: "https://example.com" }] }] };
    const made = buildPlan(plan).changes.find((c) => c.kind === "campaign");
    expect((made?.operation as any).campaignOperation.create)
      .toMatchObject({ status: "PAUSED",
        endDateTime: "2027-01-05 23:59:59" });
  });
});
