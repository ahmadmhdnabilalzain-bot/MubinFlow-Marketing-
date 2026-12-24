// Each maker's cap is the code's; our shorter lengths are advice only.
import { describe, expect, it } from "vitest";
import { hardCharsFor, LIMITS } from "../src/prompt-limits";

describe("Happy Wan's prompt cap", () => {
  it("is the maker's, not a shorter one of ours", () => {
    expect(hardCharsFor("happy-wan", "a long prompt")).toBe(25_000);
    expect(LIMITS["happy-wan"].basis).toBe("maker");
  });
});

describe("Muse Video 2's prompt cap", () => {
  it("is the maker's smallest endpoint cap", () => {
    expect(hardCharsFor("muse", "a long prompt")).toBe(31_964);
    expect(LIMITS.muse.basis).toBe("maker");
  });
});
