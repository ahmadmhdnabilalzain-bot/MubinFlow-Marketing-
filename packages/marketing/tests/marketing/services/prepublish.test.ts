import { describe, expect, it } from "vitest";
import {
  marketingMarkDueAt, marketingPrepublishCheck,
} from "../../../src/marketing/services/prepublish";

const sizing = { periodStart: "2026-12-01", days: 31, askedPieces: 3 };
const mark = { recordedAt: "2026-12-10T08:00:00Z", by: "lead",
  contentHash: "hash-aaaa" };
const slot = (o: Record<string, unknown> = {}) => ({
  id: "s1", platform: "instagram" as const,
  dueAt: "2026-12-10T09:00:00Z", contentHash: "hash-aaaa",
  aiMade: false, aiLabelSet: false,
  assets: [{ id: "a1", kind: "picture" as const, altText: "A cup" }],
  mark, ...o });
const codes = (s: ReturnType<typeof slot>, z = sizing) =>
  marketingPrepublishCheck([s], z)[0]!.findings.map((f) => f.code);

describe("the pre-publish gate", () => {
  it("clears a slot that meets every rule", () => {
    const r = marketingPrepublishCheck([slot()], sizing)[0]!;
    expect(r.clear).toBe(true);
    expect(r.basis).toBe("within the rules we hold");
  });
  it("holds an AI-made post with no label, naming the field", () => {
    const r = marketingPrepublishCheck([slot({ platform: "tiktok",
      aiMade: true })], sizing)[0]!;
    expect(r.findings[0]!.message).toMatch(/post_info\.is_aigc/);
    expect(codes(slot({ aiMade: true }))).toEqual(["ai-label"]);
    expect(codes(slot({ aiMade: true, aiLabelSet: true }))).toEqual([]);
  });
  it("holds a picture with no alt text", () => {
    expect(codes(slot({ assets: [{ id: "a1", kind: "picture",
      altText: "  " }] }))).toEqual(["alt-text"]);
  });
  it("refuses a slot outside the plan's days", () => {
    expect(codes(slot({ dueAt: "2027-02-01T09:00:00Z" })))
      .toContain("outside-sizing");
  });
  it("refuses a period holding more slots than the sizing", () => {
    const many = [1, 2, 3, 4].map((n) => slot({ id: `s${n}` }));
    const r = marketingPrepublishCheck(many, sizing);
    expect(r.every((x) => !x.clear)).toBe(true);
    expect(r[0]!.findings[0]!.message).toMatch(/allows 3/);
  });
  it("needs the mark, on this text, 30 minutes before release", () => {
    expect(codes(slot({ mark: undefined }))).toEqual(["no-mark"]);
    expect(codes(slot({ contentHash: "hash-bbbb" })))
      .toEqual(["stale-mark"]);
    expect(codes(slot({ mark: { ...mark,
      recordedAt: "2026-12-10T08:45:00Z" } }))).toEqual(["late-mark"]);
    expect(codes(slot({ mark: { ...mark,
      recordedAt: "2026-12-08T08:00:00Z" } }))).toEqual(["stale-mark"]);
  });
  it("says when the check is due", () => {
    expect(marketingMarkDueAt("2026-12-10T09:00:00Z"))
      .toBe("2026-12-10T08:30:00.000Z");
  });
});
