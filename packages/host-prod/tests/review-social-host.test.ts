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
  const rig = async () => {
    const { STUDY_KIND } = await import("../src/study-record");
    const { CLIENT, freshDb, host } = await import("./kit");
    const db = await freshDb();
    const h = await host(db, { study: { read: async () => 1,
      report: (e: unknown) => e } as never });
    const { pgRecords } = await import("../src/kv");
    const records = () => pgRecords(h.db, h.time.iso).list("social-study");
    return { STUDY_KIND, CLIENT, h, records };
  };

  it("is refused at the door: no unit and no record", async () => {
    const { STUDY_KIND, CLIENT, h, records } = await rig();
    await expect(h.queue.enqueue({ client: CLIENT, kind: STUDY_KIND,
      key: "study:none", payload: {} })).rejects.toThrow("names no order");
    expect((await h.db.query("select id from queue_units")).rows)
      .toEqual([]);
    expect(await records()).toEqual([]);
    await h.close();
  }, 60_000);

  it("stored before the rule, fails for good, keeps no record and is "
    + "told under its own id", async () => {
    const { STUDY_KIND, CLIENT, h, records } = await rig();
    const { enqueue, getUnit, workRound } = await import(
      "@payroll/marketing-queue");
    const { unitStopped } = await import("../src/stopped");
    const u = await enqueue(h.db, h.time.ms as never, { id: "u-old",
      client: CLIENT, kind: STUDY_KIND, priority: 5, payload: {} });
    await workRound({ db: h.db, now: h.time.ms as never,
      handlers: h.queue.handlers, id: "w1", slots: 2,
      onStopped: unitStopped(h), settings: h.queue.settings });
    const got = await getUnit(h.db, u.unit.id);
    expect(got!.state).toBe("failed");
    expect(JSON.stringify(got)).toContain("no order");
    expect(await records()).toEqual([]);
    const { pgRecords } = await import("../src/kv");
    expect(await pgRecords(h.db, h.time.iso).get("senior-queue",
      `${CLIENT}/stopped/${STUDY_KIND}-u-old`)).toMatchObject(
      { status: "open" });
    await h.close();
  }, 60_000);
});
