// The maker takes 25,000 characters; our shorter length is advice only.
import { describe, expect, it } from "vitest";
import { hardCharsFor, LIMITS } from "../src/prompt-limits";

describe("Happy Wan's prompt cap", () => {
  it("is the maker's, not a shorter one of ours", () => {
    expect(hardCharsFor("happy-wan", "a long prompt")).toBe(25_000);
    expect(LIMITS["happy-wan"].basis).toBe("maker");
  });
});
