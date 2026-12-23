import { describe, expect, it } from "vitest";
import { findDuplicates } from "../src/run";

describe("a job that stops before reading its request", () => {
  it("is an error to the caller and nothing else", async () => {
    const pages = [{ url: "a", text: "x ".repeat(4_000_000) }];
    await expect(findDuplicates({ pages }, { python: "true" }))
      .rejects.toThrow();
    await new Promise((r) => setTimeout(r, 200));
  });
});
