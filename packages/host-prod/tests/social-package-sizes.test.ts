// LEDGER 5dj: package 1 is 12 pieces a month and package 2 is 24, from
// the order form to the month plan the client is shown.
import { describe, expect, it } from "vitest";
import { monthRig } from "../../worker-service/tests/social-month-kit";
import {
  checkSocialForm, mixForForm, piecesForPackage,
} from "../src/social-form";

const NOW = "2026-12-21T08:00:00Z";
const form = (pkg: number, videoSplit?: { motion: number;
  cinematic: number }) => {
  const r = checkSocialForm({ platforms: [{ platform: "instagram",
    handle: "demo" }], goal: "orders", package: pkg,
  ...(videoSplit ? { videoSplit } : {}) }, NOW);
  if (!r.ok) throw new Error(r.message);
  return r.form;
};
const kinds = (pieces: { kind: string }[]) => pieces.reduce<
  Record<string, number>>((n, p) => ({ ...n,
  [p.kind]: (n[p.kind] ?? 0) + 1 }), {});

describe("an order form reaches a month plan of the package's size", () => {
  it.each([[1, 12, { post: 3, carousel: 3, reel: 6 }],
    [2, 24, { post: 6, carousel: 6, reel: 12 }]] as const)(
    "package %i: %i pieces", async (pkg, count, byKind) => {
      const f = form(pkg);
      expect(piecesForPackage(f.package)).toBe(count);
      const r = monthRig({ mix: mixForForm(f), firstDay: "2026-12-28" });
      await r.tick();
      const st = (await r.state())!;
      expect(st.pieces).toHaveLength(count);
      expect(kinds(st.pieces)).toEqual(byKind);
    });
  it("package 2 takes the client's split of its 12 videos", () => {
    expect(mixForForm(form(2, { motion: 4, cinematic: 8 })))
      .toMatchObject({ motion: 4, cinematic: 8 });
  });
  it("refuses a split of 16 videos", () => {
    expect(() => form(2, { motion: 8, cinematic: 8 }))
      .toThrow(/add up to 12/);
  });
});
