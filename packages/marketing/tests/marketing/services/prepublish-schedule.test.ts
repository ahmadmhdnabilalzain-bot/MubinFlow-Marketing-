import { describe, expect, it } from "vitest";
import {
  marketingSchedulePrepublish, type SchedulePiece,
} from "../../../src/marketing/services/prepublish-schedule";

const ctx = { now: "2026-12-21T06:00:00Z", profileId: "p1",
  linked: [{ accountId: "ig1", platform: "instagram", profileId: "p1" },
    { accountId: "ig2", platform: "instagram", profileId: "p2" }],
  agencyAccountIds: ["ours1"], silenceHours: 48 as number | "never",
  taken: [] as { accountId: string; at: string }[], clashMinutes: 30 };
const piece = (o: Partial<SchedulePiece> = {}): SchedulePiece => ({
  id: "s1", platform: "instagram", accountId: "ig1",
  publishAt: "2026-12-22T15:30:00Z", fingerprint: "f1",
  shownAt: "2026-12-19T08:00:00Z", regulated: false, aiMade: false,
  aiLabelSet: false, approval: { how: "client-signed-in",
    at: "2026-12-19T09:00:00Z", fingerprint: "f1" }, ...o });
const codes = (p: SchedulePiece, c = ctx) =>
  marketingSchedulePrepublish([p], c)[0]!.findings.map((f) => f.code);

describe("the schedule gate", () => {
  it("clears an approved piece on the client's own account", () => {
    expect(marketingSchedulePrepublish([piece()], ctx)[0]!.clear).toBe(true);
  });
  it("planted: no approval holds it", () => {
    expect(codes(piece({ approval: undefined }))).toEqual(["not-approved"]);
  });
  it("silence counts after 48 hours and not before (the engine's rule)",
    () => {
    const late = { how: "silence" as const, at: "2026-12-21T08:01:00Z",
      fingerprint: "f1" };
    expect(codes(piece({ approval: late }))).toEqual([]);
    expect(codes(piece({ approval: { ...late, at: "2026-12-21T08:00:00Z" } })))
      .toEqual(["silence-early"]); // exactly the window still waits
    expect(codes(piece({ approval: late }), { ...ctx,
      silenceHours: "never" })).toEqual(["silence-refused"]);
    expect(codes(piece({ approval: { ...late,
      at: "2026-12-21T07:59:00Z" } }))).toEqual(["silence-early"]);
    expect(codes(piece({ approval: { ...late, at: "2026-12-20T09:00:00Z" } })))
      .toEqual(["silence-early"]);
  });
  it("planted: silence never approves a regulated client's piece", () => {
    const a = { how: "silence" as const, at: "2026-12-21T08:00:00Z",
      fingerprint: "f1" };
    expect(codes(piece({ approval: a, regulated: true })))
      .toEqual(["silence-refused"]);
  });
  it("planted: a file changed after approval", () => {
    expect(codes(piece({ fingerprint: "f2" }))).toEqual(["file-changed"]);
  });
  it("planted: an account of the agency, unlinked, another client's", () => {
    expect(codes(piece({ accountId: "ours1" }))).toEqual(["account-agency"]);
    expect(codes(piece({ accountId: "zz" }))).toEqual(["account-not-linked"]);
    expect(codes(piece({ accountId: "ig2" })))
      .toEqual(["account-other-client"]);
  });
  it("planted: a time gone, and a clash on the same account", () => {
    expect(codes(piece({ publishAt: "2026-12-21T05:00:00Z" })))
      .toEqual(["past"]);
    expect(codes(piece(), { ...ctx, taken: [{ accountId: "ig1", at:
      "2026-12-22T15:45:00Z" }] })).toEqual(["clash"]);
    const two = marketingSchedulePrepublish([piece(), piece({ id: "s2",
      publishAt: "2026-12-22T15:40:00Z" })], ctx);
    expect(two.every((r) => !r.clear)).toBe(true);
  });
  it("a TikTok post made by AI needs its label field set", () => {
    const tt = { ...ctx, linked: [...ctx.linked, { accountId: "tt1",
      platform: "tiktok", profileId: "p1" }] };
    const p = piece({ platform: "tiktok", accountId: "tt1", aiMade: true });
    expect(codes(p, tt)).toEqual(["label"]);
    expect(codes({ ...p, aiLabelSet: true }, tt)).toEqual([]);
  });
});
