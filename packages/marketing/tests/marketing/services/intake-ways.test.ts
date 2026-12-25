// Where enquiries go is three fields the agent files from the client's
// words. The code tidies one value and picks none out of a sentence.
import { describe, expect, it } from "vitest";
import type { MarketingIntakeChatState } from "@payroll/contract";
import {
  marketingUaePhone, marketingWayProblems, marketingWayTaken,
} from "../../../src/marketing/services/intake-public";

const said = (...words: string[]) => ({ floor: {}, turns: words.map(
  (text) => ({ from: "client", text, at: "" })) }) as unknown as
  MarketingIntakeChatState;
const take = (words: string, field: string, value: string) =>
  marketingWayTaken(said(words), field, value);

describe("the ways to the business", () => {
  it("takes one number per field from a sentence naming two", () => {
    const words = "Calls on 04 123 4567, WhatsApp on 055 765 4321";
    expect(take(words, "enquiryWhatsapp", "055 765 4321"))
      .toEqual({ value: "+971557654321", problems: [] });
    expect(take(words, "callPhone", "04 123 4567"))
      .toEqual({ value: "+97141234567", problems: [] });
    expect(take(words, "enquiryWhatsapp", words).problems.join())
      .toContain("which number is this one");
  });

  it("keeps a refused WhatsApp refused", () => {
    const words = "No WhatsApp. Call 04 123 4567";
    expect(take(words, "enquiryWhatsapp", "none").value).toBe("none");
    expect(take(words, "enquiryWhatsapp", words).problems).toHaveLength(1);
    expect(take(words, "callPhone", "04 123 4567").value)
      .toBe("+97141234567");
  });

  it("reads Arabic digits, +971 (0) and the other spellings", () => {
    for (const n of ["٠٥٠ ١٢٣ ٤٥٦٧", "+971 (0) 50 123 4567", "050-123-4567",
      "00971 50 123 4567", "971501234567"]) {
      expect(take(`call ${n}`, "callPhone", n), n)
        .toEqual({ value: "+971501234567", problems: [] });
    }
    expect(marketingUaePhone("600 123456")).toBe("600123456");
    for (const bad of ["12345", "+44 20 7946 0958", "050 123", "my shop"]) {
      expect(marketingUaePhone(bad), bad).toBeNull();
    }
  });

  it("asks again for an address that cannot exist", () => {
    for (const bad of ["desk@sample.con", "desk@sample.cmo", "desk at x"]) {
      expect(take(bad, "enquiryEmail", bad).problems.join(), bad)
        .toContain("ask the client again");
    }
    expect(take("Desk@Sample.ae", "enquiryEmail", "Desk@Sample.ae"))
      .toEqual({ value: "desk@sample.ae", problems: [] });
  });

  it("holds the brief until one line reads them all back", () => {
    const st = (list: string[]) => ({ deliverables: { list }, floor: {
      enquiryEmail: { value: "desk@sample.ae" },
      enquiryWhatsapp: { value: "+971557654321" },
      callPhone: { value: "none" } } }) as unknown as
      MarketingIntakeChatState;
    expect(marketingWayProblems(st(["A website"])).join())
      .toContain("Enquiries go to desk@sample.ae");
    expect(marketingWayProblems(st(["A website",
      "Enquiries go to desk@sample.ae; WhatsApp 055 765 4321"])))
      .toEqual([]);
  });

  it("asks for the number the client's action needs", () => {
    const st = (action: string, callPhone: string) => ({
      deliverables: { list: [] }, floor: { action: { value: action },
        enquiryWhatsapp: { value: "none" },
        callPhone: { value: callPhone } } }) as unknown as
      MarketingIntakeChatState;
    expect(marketingWayProblems(st("Order on WhatsApp", "none")).join())
      .toContain("enquiryWhatsapp");
    expect(marketingWayProblems(st("Call us to book", "none")).join())
      .toContain("callPhone");
    expect(marketingWayProblems(st("Request a quote", "none"))).toEqual([]);
  });
});
