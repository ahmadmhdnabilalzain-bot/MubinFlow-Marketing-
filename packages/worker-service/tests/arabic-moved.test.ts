// LEDGER 4me: the client words of the scheduling messages and the
// social order lines are read from the gated store. A group's Arabic is
// shown once it has its gate record; until then the client reads the
// English in its place, and never an unfilled slot.
import { marketingClientArabicShown, marketingClientLineHeld }
  from "@payroll/contract";
import { describe, expect, it } from "vitest";
import * as say from "../src/schedule-order-texts";
import { socialLine, socialLineIds } from "../src/social-order-lines";

const LETTERS = /[\u0600-\u06FF]/;
const shows = (group: string, w: { en: string; ar: string }) => {
  expect(LETTERS.test(w.en)).toBe(false);
  expect(/\{\w+\}/.test(w.en + w.ar)).toBe(false);
  if (marketingClientArabicShown(group)) {
    expect(LETTERS.test(w.ar)).toBe(true);
  } else expect(w.ar).toBe(w.en);
};

describe("4me: the scheduling messages", () => {
  it("every message is filled, in English or in the gated Arabic", () => {
    const g = { from: "2027-01-01", to: "2027-01-31" };
    const f = { reach: 900, engagements: 40, posts: 6 };
    for (const w of [say.linkAccounts(["Instagram", "Facebook"]),
      say.linkAccounts(["X"]), say.payFirst(), say.calendarReady(6, "d"),
      say.campaignAsk(50, 5),
      say.campaignNear(10, 20), say.campaignStopped(20),
      say.report(g, { ...f, reachChange: 12 }),
      say.report(g, { ...f, reachChange: null }), say.paidAndStarting(),
      say.paidAndWaiting()]) shows("schedule-order", w);
    // added after the gate: held in English until its own Arabic passes
    expect(marketingClientLineHeld("schedule-order.postedOut")).toBe(true);
    const out = say.posted("2027-01-04", "instagram");
    expect(out.ar).toBe(out.en);
  });
  it("the account names are joined the way each language does", () => {
    const w = say.linkAccounts(["Instagram", "Facebook", "TikTok"]);
    expect(w.en).toContain("Instagram, Facebook, TikTok");
    if (marketingClientArabicShown("schedule-order")) {
      expect(w.ar).toContain("Instagram، Facebook، TikTok");
    }
  });
});

describe("4me: the social order lines", () => {
  it("each line is filled, in English or in the gated Arabic", () => {
    const vars = { day: "2027-01-04", platform: "instagram", count: 6,
      hours: 48, left: 12, by: "x", first: "2027-01-04", to: "2027-01-05",
      time: "12:30", made: 3, total: 6, why: "w", list: "l", pick: 1,
      idea: "i", answer: "a", wish: "w", old: "o", fact: "f" };
    for (const id of socialLineIds()) {
      const w = socialLine(id, vars);
      // a line added after the gate is held in English (4wa, 4wm)
      if (marketingClientLineHeld(`social.lines.${id}`)) {
        expect(w.ar).toBe(w.en);
      } else shows("social", w);
    }
  });
  it("a line with a slot that is not filled is refused", () => {
    expect(() => socialLine("making")).toThrow(/no count/);
    expect(() => socialLine("nope")).toThrow(/no social line/);
  });
});
