// W-REVIEW social-host: bugs found reading the content order's form
// and profile study cold. Each test fails on the code as merged.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { checkSocialForm, writeSocialForm } from "../src/social-form";
import { cleanHandle, studyOrder } from "../src/study-order";

const form = (handle: string) => ({ platforms: [
  { platform: "instagram", handle }], goal: "orders", package: 1 });

describe("an Instagram handle the study could never read is refused", () => {
  // The form is filed once; a handle the study's reader rejects would
  // leave a failed study with no way to file again.
  for (const h of ["my bakery", "my-bakery", "a".repeat(31), "مخبز"]) {
    it(`refuses "${h}" at the form`, () => {
      expect(checkSocialForm(form(h))).toMatchObject({ ok: false,
        code: "bad-handle", field: "instagram" });
    });
  }
  it("every handle the form takes for Instagram is one the study reads",
    async () => {
      for (const h of ["@Kestrel.Bakes", "bakes_1", "a.b"]) {
        const r = memoryRecords();
        const w = await writeSocialForm(r, "c", "o", form(h));
        expect(w.ok).toBe(true);
        const s = await studyOrder(r, "c", "o", { read: async () => 1,
          report: (e) => e });
        expect(s.ok).toBe(true);
      }
    });
  it("still takes a spaced name for a platform that allows one", () => {
    expect(checkSocialForm({ ...form("x1"), platforms: [
      { platform: "youtube", handle: "My Bakery" }] }).ok).toBe(true);
  });
});

describe("a post or reel link is not a profile", () => {
  for (const u of ["instagram.com/p/Cabc123/",
    "https://www.instagram.com/reel/Cabc123/?igsh=x",
    "https://instagram.com/reels/", "instagram.com/explore/tags/bread",
    "instagram.com/stories/acme/123", "instagram.com/tv/abc"]) {
    it(`reads no account from ${u}`, () => {
      expect(cleanHandle(u)).toBeUndefined();
    });
  }
  it("still reads the profile link, and a post path under it", () => {
    expect(cleanHandle("https://www.instagram.com/acme.bakes/"))
      .toBe("acme.bakes");
    expect(cleanHandle("instagram.com/acme/reels")).toBe("acme");
  });
});

describe("a study unit with no order in it", () => {
  it("fails for good and keeps no record under a made-up order",
    async () => {
      const { getUnit, workRound } = await import(
        "@payroll/marketing-queue");
      const { pgRecords } = await import("../src/kv");
      const { STUDY_KIND } = await import("../src/study-record");
      const { CLIENT, freshDb, host } = await import("./kit");
      const db = await freshDb();
      const h = await host(db, { study: { read: async () => 1,
        report: (e: unknown) => e } as never });
      const u = await h.queue.enqueue({ client: CLIENT, kind: STUDY_KIND,
        key: "study:none", payload: {} });
      await workRound({ db: h.db, now: h.time.ms as never,
        handlers: h.queue.handlers, id: "w1", slots: 2,
        settings: h.queue.settings });
      const got = await getUnit(h.db, u.unit.id);
      expect(got!.state).not.toBe("done");
      expect(JSON.stringify(got)).toContain("no order");
      const recs = await pgRecords(h.db, h.time.iso).list("social-study");
      expect(recs).toEqual([]);
      await h.close();
    }, 60_000);
});
