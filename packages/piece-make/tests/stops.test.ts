import { describe, expect, it } from "vitest";
import { makePiece } from "../src";
import { refs, SHORT, seams, sheetOf, work } from "./kit";

describe("what stops a piece", () => {
  it("a gate failure stops delivery and gives the fix list", async () => {
    const dir = work("gate-fail");
    const r = await makePiece(SHORT, sheetOf(SHORT), refs(SHORT, dir),
      seams(SHORT, { score: 3 }));
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.stage).toBe("gate");
    expect(r.gate?.pass).toBe(false);
    expect(r.fixes.length).toBeGreaterThan(0);
    expect(r.fixes.join("\n")).toContain("visual");
    expect(r.file).not.toBeNull(); // made, but not delivered
  });

  it("spend above the sheet stops the piece before more is spent",
    async () => {
      const dir = work("spend-stop");
      const s = seams(SHORT, { actual: () => 10_000_000 });
      const r = await makePiece(SHORT, sheetOf(SHORT), refs(SHORT, dir,
        { parallel: 1 }), s);
      expect(r.ok).toBe(false);
      if (r.ok) return;
      expect(r.stage).toBe("spend");
      expect(r.reason).toContain("video:nn-reel-2-s1");
      expect(s.takes.calls).toHaveLength(1); // nothing after the first
      expect(r.log.at(-1)!.note).toContain("stopped");
    });

  it("side by side, the most spent past the sheet is one wave",
    async () => {
      const dir = work("spend-stop-par");
      const s = seams(SHORT, { actual: () => 10_000_000 });
      const r = await makePiece(SHORT, sheetOf(SHORT), refs(SHORT, dir,
        { parallel: 2 }), s);
      expect(r.ok).toBe(false);
      if (r.ok) return;
      expect(r.stage).toBe("spend");
      // the calls in flight when the first came back, no more
      expect(s.takes.calls.length).toBeLessThanOrEqual(2);
    });

  it("a sheet for another network is refused at the plan", async () => {
    const dir = work("plan-stop");
    const r = await makePiece(SHORT, sheetOf(SHORT, "instagram.feed-image"),
      refs(SHORT, dir), seams(SHORT));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.stage).toBe("plan");
  });
});
