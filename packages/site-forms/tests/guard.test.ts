// The spam guard: each rule alone, and a real enquiry passing.
import { describe, expect, it } from "vitest";
import { judgeSpam, MIN_FILL_MS } from "../src";

const ok = { trap: "", openedAt: 1_000_000, now: 1_000_000 + 40_000,
  name: "Amal Haddad", message: "Do you deliver to Sharjah?" };

describe("spam guard", () => {
  it("passes an ordinary enquiry, in English or Arabic", () => {
    expect(judgeSpam(ok)).toEqual({ spam: false, reasons: [], doubts: [] });
    expect(judgeSpam({ ...ok, name: "أمل الحداد",
      message: "هل توصلون إلى الشارقة؟" }).spam).toBe(false);
  });
  it("catches the trap field", () => {
    expect(judgeSpam({ ...ok, trap: "http://x.example" }).reasons)
      .toContain("trap field filled");
  });
  // the lead's rule: a doubtful time marks a send, it never drops it
  it("marks a form sent faster than a person types", () => {
    const r = judgeSpam({ ...ok, now: ok.openedAt + MIN_FILL_MS - 1 });
    expect(r.doubts).toContain("sent faster than a person types");
    expect(r.spam).toBe(false);
    expect(judgeSpam({ ...ok, now: ok.openedAt + MIN_FILL_MS }).doubts)
      .toEqual([]);
  });
  it("marks a stale form and a clock from the future", () => {
    for (const over of [{ now: ok.openedAt + 25 * 3_600_000 },
      { openedAt: ok.now + 60_000 }]) {
      const r = judgeSpam({ ...ok, ...over });
      expect(r.spam).toBe(false);
      expect(r.doubts.length).toBeGreaterThan(0);
    }
  });
  it("allows one link and refuses a message of links", () => {
    expect(judgeSpam({ ...ok, message: "See https://a.example" }).spam)
      .toBe(false);
    const two = judgeSpam({ ...ok, message: "https://a.example "
      + "and www.b.example" });
    expect(two.reasons).toContain("2 links in the message");
  });
  it("catches a link or markup in the name or message", () => {
    expect(judgeSpam({ ...ok, name: "Buy at www.x.example" }).spam)
      .toBe(true);
    expect(judgeSpam({ ...ok, message: "<a href=x>y</a>" }).spam)
      .toBe(true);
  });
});
