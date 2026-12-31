// A client with no website is a normal client with a longer brief
// (LEDGER 5dq): every story is asked in full, none is filled for them.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES, type MarketingIntakeService }
  from "@payroll/contract";
import { marketingIntakeLine, marketingLineRefusal,
  marketingLinesMissing }
  from "../../../src/marketing/services/intake-lines";

const AT = "2026-12-25T00:00:00Z";
const STORY = ["storyStart", "steps", "serviceStories", "onlyPlanned",
  "yearAhead"];
const siteLine = (s: string) => s === "logo-identity" ? "website" : "site";
const asked = (service: MarketingIntakeService, value: string) =>
  marketingLinesMissing({ service, sector: "software", uploads: [],
    floor: { [siteLine(service)]: { value, at: AT, said: "0" } } } as never);

describe("a client with no website", () => {
  it.each(MARKETING_INTAKE_SERVICES)("%s: asked every story, more lines "
    + "than a client whose site we read", (service) => {
    const none = asked(service, "none, we opened last month");
    const full = asked(service, "www.zaytoon.example");
    console.log(`${service}: no site ${none.length}, site ${full.length}`);
    for (const f of STORY) {
      expect(none, f).toContain(f);
      expect(full, f).not.toContain(f);
    }
    expect(none.length).toBeGreaterThan(full.length);
  });
  it("a short answer to a story is not in hand", () => {
    const q = marketingIntakeLine("website", "steps")!;
    expect(marketingLineRefusal(q, "we take orders and deliver"))
      .toMatch(/whole story/);
    expect(marketingLineRefusal(q, "a customer messages us, we agree the "
      + "cake and the date, take half the price, bake the day before, "
      + "decorate that morning and deliver by van before noon"))
      .toBeUndefined();
  });
});
