// 4wz: no ads line of ours can offer the client a call or a meeting.
import { describe, expect, it } from "vitest";
import { refuseCallOffer } from "../src/ads-lines";

describe("an ads line", () => {
  it("no 4wz: is refused when it offers a call or a meeting", () => {
    for (const en of ["Join your monthly review call.",
      "Book a meeting with us.", "We'll call you on Monday."]) {
      expect(() => refuseCallOffer({ en, ar: en })).toThrow(/4wz/);
    }
    expect(() => refuseCallOffer({ en: "x",
      ar: "\u0646\u062D\u062C\u0632 \u0644\u0643\u0645 \u0627\u062C\u062A"
      + "\u0645\u0627\u0639" })).toThrow(/4wz/);
  });
  it("passes the word for social media", () => {
    const line = { en: "social media",
      ar: "\u0627\u0644\u062A\u0648\u0627\u0635\u0644 "
        + "\u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A" };
    expect(refuseCallOffer(line)).toBe(line);
  });
  it("passes a count of calls the ad brought", () => {
    const line = { en: "12 calls from the ad", ar: "12" };
    expect(refuseCallOffer(line)).toBe(line);
  });
});
