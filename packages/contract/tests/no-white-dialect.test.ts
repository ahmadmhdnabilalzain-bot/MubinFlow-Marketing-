// "White dialect" is not a register we write: MSA, or the dialect the
// client asks for (4rh).
import { describe, expect, it } from "vitest";
import { MarketingArabicBrandSheetBody } from
  "../src/marketing-art-arabic-brand-sheet";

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
});
