// A package with a piece closed off unmade names it and the reason.
import { describe, expect, it } from "vitest";
import { contentZip } from "../src/server/content-zip";

const piece = { date: "2026-12-23", platform: "instagram",
  caption: "Fresh bread.", arabic: false, files: [{ name: "p2.png",
    bytes: Buffer.from("png"), standIn: false }] };

describe("the package and what was not made", () => {
  it("names it, and only then", () => {
    const why = "The render cannot be made for this order.";
    const z = contentZip({ paid: true, pieces: [piece], notMade: [
      { day: "2026-12-24", form: "motion", reason: why }] });
    if (!z.ok) throw new Error(z.reason);
    expect(z.zip.includes("not-included.txt")).toBe(true);
    const whole = contentZip({ paid: true, pieces: [piece] });
    expect(whole.ok && whole.zip.includes("not-included.txt")).toBe(false);
  });
});
