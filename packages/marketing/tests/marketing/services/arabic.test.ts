import { describe, expect, it } from "vitest";
import { arabicRig, SCRIPT, HASH } from "./arabic-kit";

const codes = (a: any) => (a.problems as any[]).map((p) => p.what);

describe("what is checked", () => {
  it("needs nothing from a piece without Arabic", async () => {
    const t = await arabicRig({ script: "Buy the coffee today" });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(a).toMatchObject({ ok: true, ready: true,
      carriesArabic: false, recorded: 0 });
    expect(t.seen).toHaveLength(0);
  });
  it("holds a piece with no stored texts", async () => {
    const t = await arabicRig();
    const a: any = await t.check.check({ client: t.client,
      piece: "00000000-0000-4000-8000-0000000000ff" });
    expect(a).toMatchObject({ ok: true, ready: false });
    expect(codes(a)).toEqual(["texts-missing"]);
  });
  it("sees Arabic digits on screen as Arabic", async () => {
    const t = await arabicRig({ script: null, onScreen: ["٣ فقط"] });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(a).toMatchObject({ ready: false, carriesArabic: true });
    expect(codes(a)).toContain("lettering-origin-missing");
  });
});

describe("the brand sheet", () => {
  it("holds an Arabic piece with no released sheet", async () => {
    const t = await arabicRig({ sheet: false });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(codes(a)).toContain("brand-sheet-unconfirmed");
  });
  it("lets a released sheet stand", async () => {
    const t = await arabicRig();
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(codes(a)).not.toContain("brand-sheet-unconfirmed");
  });
});

describe("the review", () => {
  it("holds without a review", async () => {
    const t = await arabicRig({ review: null });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(codes(a)).toContain("review-missing");
  });
  it("cannot store a review by the author under any spelling",
    async () => {
      await expect(arabicRig({ review: { author: "arabic-editor",
        reviewer: "arabic-editor" } })).rejects.toThrow("reviewer");
      await expect(arabicRig({ review: { reviewer: "Arabic-Editor " } }))
        .rejects.toThrow("reviewer");
    });
  it("holds a review by someone else", async () => {
    const t = await arabicRig({ review: { reviewer: "creative-director" } });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(codes(a)).toContain("review-not-by-arabic-editor");
  });
  it("takes the latest review", async () => {
    const t = await arabicRig({ review: { verdict: "failed",
      findings: ["a1"], at: "2026-12-06T08:00:00Z" } });
    await t.host.ports.store.create(t.client, "arabic-review", {
      id: "00000000-0000-4000-8000-0000000000e1", client: t.client,
      subject: { piece: t.piece }, author: "copywriter",
      reviewer: "arabic-editor", verdict: "passed", findings: [],
      textsVersion: 1, at: "2026-12-06T09:30:00Z" });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(codes(a)).not.toContain("review-failed");
  });
});

describe("a review of older texts", () => {
  it("does not count for newer texts", async () => {
    const t = await arabicRig();
    const w = await t.host.ports.store.create(t.client, "piece-texts", {
      client: t.client, piece: t.piece, version: 2, onScreenData: [],
      speechScriptData: SCRIPT, at: "2026-12-06T09:40:00Z" });
    expect(w.ok).toBe(true);
    const a: any = await t.check.check({ client: t.client,
      piece: t.piece });
    expect(codes(a)).toContain("review-missing");
  });
});

describe("the speech", () => {
  it("is ready when script, transcript, viewer and client agree",
    async () => {
      const t = await arabicRig();
      await t.check.confirm({ session: t.owner, client: t.client,
        piece: t.piece });
      const a: any = await t.check.check({ client: t.client, piece: t.piece });
      expect(a).toMatchObject({ ok: true, ready: true, fileHash: HASH });
      expect(a.recorded).toBeGreaterThanOrEqual(3);
    });
  it("never gives the script to Media or Viewer", async () => {
    const t = await arabicRig({ viewer: null });
    await t.check.check({ client: t.client, piece: t.piece });
    expect(t.seen.length).toBeGreaterThan(0);
    expect(JSON.stringify(t.seen)).not.toContain("القهوة");
    expect(t.seen[0]).toEqual([t.client, "assets/demo-bakery/clip-master.mp4"]);
  });
  it("fails a transcript that drops a word", async () => {
    const t = await arabicRig({ transcript: "اشتر القهوة الطازجة اليوم رمال" });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(a.ready).toBe(false);
    expect(codes(a).some((c) => c.startsWith("transcript-"))).toBe(true);
  });
  it("holds with no transcript", async () => {
    const t = await arabicRig({ transcript: null });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(codes(a)).toContain("transcript-missing");
  });
  it("holds when the viewer found a problem", async () => {
    const t = await arabicRig({ viewer: { problemFound: true } });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(codes(a)).toContain("viewer-found-problem");
  });
  it("holds a file with no stored hash", async () => {
    const t = await arabicRig({ file: false });
    const a: any = await t.check.check({ client: t.client, piece: t.piece });
    expect(a.ready).toBe(false);
    expect(codes(a)).toContain("file-hash-missing");
  });
});
