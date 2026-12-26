// Audit: a day, a month and a period are Dubai's (Asia/Dubai, UTC+4).
import { describe, expect, it } from "vitest";
import { MarketingMediaAsset, MarketingPost } from "@payroll/contract";
import { marketingPublishingLog } from "../../../src/marketing";
import { marketingLibrary } from "../../../src/marketing/services/library";
import { marketingPrepublishCheck }
  from "../../../src/marketing/services/prepublish";
import { marketingSchedulePrepublish }
  from "../../../src/marketing/services/prepublish-schedule";
import { fx, uid } from "./kit";

const C = "demo-bakery";

describe("the library's month", () => {
  it("is the Dubai month of the due time", () => {
    const a: any = fx("media-asset", C, { id: uid(1), piece: uid(101),
      job: uid(201), state: "approved", inLibrary: true });
    const asset = MarketingMediaAsset.parse(a);
    const post = MarketingPost.parse(fx("post", C, { id: uid(50),
      media: [asset.destinations[0]!.file], kind: "short-video",
      platform: "instagram", state: "scheduled",
      // 01:00 on 1 January in Dubai
      dueAt: "2026-12-31T21:00:00Z" }));
    const of = (dueMonth: string) =>
      marketingLibrary([asset], [post], { dueMonth }).length;
    expect([of("2027-01"), of("2026-12")]).toEqual([1, 0]);
  });
});

describe("the plan's days at the pre-publish gate", () => {
  const codes = (dueAt: string) => marketingPrepublishCheck([{ id: "s1",
    platform: "instagram", dueAt, contentHash: "h", aiMade: false,
    aiLabelSet: false, assets: [], mark: { recordedAt: new Date(
      Date.parse(dueAt) - 3_600_000).toISOString(), by: "lead",
      contentHash: "h" } }], { periodStart: "2026-12-01", days: 31,
    askedPieces: 3 })[0]!.findings.map((f) => f.code);

  it("begin and end at midnight in Dubai", () => {
    expect(codes("2026-11-30T21:00:00Z")).toEqual([]);
    expect(codes("2026-12-31T21:00:00Z")).toEqual(["outside-sizing"]);
  });
});

describe("a time that cannot be read", () => {
  it("never clears a piece to be sent", () => {
    const [r] = marketingSchedulePrepublish([{ id: "p", accountId: "a",
      platform: "instagram", publishAt: "soon", fingerprint: "f",
      shownAt: "2026-12-01T00:00:00Z", regulated: false, aiMade: false,
      aiLabelSet: false, approval: { how: "client-signed-in",
        at: "2026-12-01T00:00:00Z", fingerprint: "f" } }],
    { now: "2026-12-02T00:00:00Z", profileId: "x", silenceHours: 48,
      linked: [{ accountId: "a", platform: "instagram", profileId: "x" }],
      agencyAccountIds: [], taken: [], clashMinutes: 30 });
    expect(r!.findings.map((f) => f.code)).toEqual(["past"]);
  });
});

describe("the publishing log of a period", () => {
  const post = (id: string, publishedAt: string) => ({ id, client: "c1",
    platform: "instagram", kind: "image", builtFrom: [], media: [],
    words: "Hello", dueAt: publishedAt, state: "public",
    platformPostId: id, publishedAt, platformFields: {} });
  it("holds the posts published in that period only", async () => {
    const posts = [post("old", "2026-10-05T08:00:00.000Z"),
      post("new", "2026-12-11T08:00:00.000Z")];
    const docs: any[] = [];
    const rows: Record<string, unknown[]> = { post: posts,
      action: posts.map((p) => ({ id: `a-${p.id}`, client: "c1",
        payload: { type: "post", ref: p.id },
        allowedBy: { by: "person", release: "r1" } })),
      release: [{ id: "r1", by: { name: "O", role: "client-owner" },
        at: "2026-10-01T00:00:00Z" }],
      "signup-order": ["2026-10-01", "2026-12-01"].map((start) => ({
        id: start, state: "paid", tier: "standard",
        period: { start, days: 31 } })),
      document: docs };
    const store = { list: async (_c: string, k: string, f?: any) => ({
      ok: true, records: (rows[k] ?? []).filter((r) => !f || f(r))
        .map((record) => ({ record, version: 1 })) }),
    create: async (_c: string, _k: string, d: unknown) => {
      docs.push(d); return { ok: true, version: 1 }; } } as any;
    await marketingPublishingLog(store, "c1", "2026-12-11T10:00:00.000Z");
    expect(docs.map((d) => [d.period, d.body.publishedPosts.map(
      (r: any) => r.logId)])).toEqual([["2026-10-01-31d", ["pub-old"]],
      ["2026-12-01-31d", ["pub-new"]]]);
  });
});
