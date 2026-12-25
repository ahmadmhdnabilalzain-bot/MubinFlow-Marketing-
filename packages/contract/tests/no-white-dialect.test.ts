// "White dialect" is not a register we write: MSA, or the dialect the
// client asks for (4rh).
import { describe, expect, it } from "vitest";
import { MarketingArabicBrandSheetBody } from
  "../src/marketing-art-arabic-brand-sheet";
import { MarketingCopyDeliverable } from
  "../src/marketing-art-copy-deliverable";
import { MarketingWebsiteCopy } from "../src/marketing-art-website-copy";
import { loadFixture, withPath } from "./marketing-fixture";

const shape = MarketingArabicBrandSheetBody.shape.register;
const as = (register: string) => shape.safeParse({
  channels: [{ channel: "social", register, whereAndWhy: "captions",
    sampleLine: "مرحبا" }],
  address: "impersonal", addressRule: "Impersonal.",
  greetingsAndOccasions: "None." }).success;

describe("the brand sheet's registers", () => {
  it("takes Gulf and refuses a white dialect", () => {
    expect(as("gulf")).toBe(true);
    expect(as("white-dialect")).toBe(false);
  });
  it("holds any dialect the client asks for (4um)", () => {
    for (const d of ["levantine", "egyptian", "najdi", "maghrebi"]) {
      expect(as(d)).toBe(true);
    }
  });
  it("is formal Arabic when nothing is asked (4rh)", () => {
    const got = shape.safeParse({ channels: [{ channel: "social",
      whereAndWhy: "captions", sampleLine: "مرحبا" }],
      address: "impersonal", addressRule: "Impersonal.",
      greetingsAndOccasions: "None." });
    expect(got.success && got.data.channels[0]?.register).toBe("msa");
  });
});

describe("one Arabic list in every document (4rh, 4um)", () => {
  it.each([
    ["copy-deliverable", MarketingCopyDeliverable,
      "body.assets.1.arabicRegisterDigitsAndRoute.register"],
    ["website-copy", MarketingWebsiteCopy, "body.brief.arabic.register"],
  ] as const)("%s: any asked dialect, never a white one", (id, schema, at) => {
    const ok = (v: string) =>
      schema.safeParse(withPath(loadFixture(id), at, v)).success;
    for (const d of ["msa", "khaleeji", "egyptian"]) {
      expect(ok(d), d).toBe(true);
    }
    expect(ok("white dialect")).toBe(false);
  });
});
