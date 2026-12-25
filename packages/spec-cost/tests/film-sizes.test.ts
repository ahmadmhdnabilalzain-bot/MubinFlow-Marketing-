// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { outputFor } from "../src/network";

describe("costing", () => {
  it("refuses a 4K film with a plain reason, on every network", () => {
    for (const n of ["youtube.long-film", "instagram.reel"]) {
      expect(() => outputFor(n, true)).toThrow(/1080p or 720p/);
    }
    expect(outputFor("youtube.long-film")).toMatchObject(
      { width: 1920, height: 1080 });
  });
});
