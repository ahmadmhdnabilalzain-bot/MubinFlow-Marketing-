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

  it("spend above the sheet is flagged in the log, not stopped",
    async () => {
      const dir = work("spend-flag");
      const s = seams(SHORT, { actual: () => 10_000_000 });
      const r = await makePiece(SHORT, sheetOf(SHORT), refs(SHORT, dir,
        { parallel: 1 }), s);
      expect(r.log.some((x) => /sheet/.test(x.note))).toBe(true);
      expect(r.ok ? "made" : r.stage).not.toBe("spend");
      expect(s.takes.calls.length).toBeGreaterThan(1);
    }, 120_000);

  it("a sheet for another network is refused at the plan", async () => {
    const dir = work("plan-stop");
    const r = await makePiece(SHORT, sheetOf(SHORT, "instagram.feed-image"),
      refs(SHORT, dir), seams(SHORT));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.stage).toBe("plan");
  });
});
