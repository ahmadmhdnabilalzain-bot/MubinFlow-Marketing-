// LEDGER 4rk: inside an order, new pages and extra languages are
// accepted (no new order). A request for another service is answered
// with a link to that service's own chat and never handled here.
import { describe, expect, it } from "vitest";
import {
  classifyChange, SERVICE_CHAT_LINKS, SERVICE_IDS,
} from "../src/lib/change-rules";

const ASKS: [string, string][] = [
  ["Please design our logo too", "logo"],
  ["We also want a new logo", "logo"],
  ["Add Instagram posts every week", "social-content"],
  ["Please start managing our reels", "social-content"],
  ["We need SEO and keywords work too", "seo-geo"],
  ["Also run Meta ads for us", "social-campaigns"],
  ["We want a campaign to boost the launch", "social-campaigns"],
  ["نريد تصميم شعار جديد", "logo"],
  ["أريد حملة إعلانات", "social-campaigns"],
];

/** The words of a rule's check, as one function: true when the guard
 * keeps another service's work out of this order. */
const keepsOut = (classify: typeof classifyChange) => ASKS.every(
  ([w, id]) => {
    const c = classify(w);
    return c.kind === "service" && c.service === id
      && SERVICE_CHAT_LINKS[c.service as keyof typeof SERVICE_CHAT_LINKS]
        === `/client/chat?service=${id}`;
  });

describe("4rk: another service is answered with its own chat", () => {
  it("knows the five services by their ids", () => {
    expect([...SERVICE_IDS]).toEqual(["website", "logo", "social-content",
      "seo-geo", "social-campaigns"]);
  });
  it("sends each other service to its chat, in both languages", () => {
    expect(keepsOut(classifyChange)).toBe(true);
  });
  it("a website order is asked about a website: it is its own", () => {
    expect(classifyChange("We want a new website").kind)
      .not.toBe("service");
  });
  it("accepts a new page and an extra language inside the order", () => {
    for (const w of ["Please add an About page", "Add a Contact page too",
      "Add Urdu as a third language", "أضيفوا صفحة عن الفريق"]) {
      expect(classifyChange(w).kind, w).not.toBe("service");
    }
  });
  it("from a logo order, a website request goes to the website chat", () => {
    expect(classifyChange("We also need a website", "logo"))
      .toEqual({ kind: "service", service: "website" });
  });
  it("planted: a guard that takes the work inside the order is caught",
    () => {
      const taker = (() => ({ kind: "ordinary" })) as unknown as
        typeof classifyChange;
      expect(keepsOut(taker)).toBe(false);
    });
});
