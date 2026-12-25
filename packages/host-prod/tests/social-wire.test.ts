// The content order's pieces joined (gu-soc-wire): the form's once-only
// write is a compare-and-set in the database, the briefing chat's port
// reads and writes the form's answers, and the profile study runs as
// the order's step over the ig-study package (recorded pages stand in
// for Instagram, 4sm). No price is kept anywhere (4ro).
import { describe, expect, it } from "vitest";
import { getUnit, workRound } from "@payroll/marketing-queue";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { recordedSource } from "@payroll/marketing-ig-study";
import { pgRecords } from "../src/kv";
import {
  FORM_COLLECTION, readSocialForm, socialChatPort, writeSocialForm,
} from "../src/social-form";
import { igStudyPorts } from "../src/study-ports";
import {
  readStudy, runProfileStudy, STUDY_KIND, studyStep,
} from "../src/study-record";
import { rig, NOW } from "../../ig-study/tests/kit";
import { CLIENT, freshDb, host } from "./kit";

const input = (handle = "rivala") => ({ platforms: [
  { platform: "instagram", handle }, { platform: "tiktok", handle: "tt" }],
goal: "orders", package: 1 });

describe("the form is filed once, by compare-and-set", () => {
  it("lets one of two simultaneous filings win, in the database",
    async () => {
      const db = (await host(await freshDb())).db;
      const r = pgRecords(db, () => "2026-12-20T08:00:00Z");
      const a = writeSocialForm(r, "c1", "o1", input("first.one"));
      const b = writeSocialForm(r, "c1", "o1", input("second.one"));
      const out = await Promise.all([a, b]);
      expect(out.filter((x) => x.ok)).toHaveLength(1);
      expect(out.filter((x) => !x.ok)).toEqual([expect.objectContaining(
        { ok: false, code: "already-filed" })]);
      const won = out.find((x) => x.ok) as { form: { platforms:
        { handle: string }[] } };
      expect((await readSocialForm(r, "c1", "o1"))?.platforms[0]?.handle)
        .toBe(won.form.platforms[0]!.handle);
    });
  it("holds across two writers over one database (two processes)",
    async () => {
      const db = (await host(await freshDb())).db;
      const p1 = pgRecords(db, () => "t"), p2 = pgRecords(db, () => "t");
      const out = await Promise.all(Array.from({ length: 6 }, (_x, i) =>
        writeSocialForm(i % 2 ? p1 : p2, "c1", "o1", input(`h${i}.x`))));
      expect(out.filter((x) => x.ok)).toHaveLength(1);
    });
  it("holds on records with no compare-and-set of their own", async () => {
    const r = memoryRecords();
    const out = await Promise.all([1, 2, 3].map((i) =>
      writeSocialForm(r, "c", "o", input(`h${i}.x`))));
    expect(out.filter((x) => x.ok)).toHaveLength(1);
  });
});

describe("the briefing chat's port over the form record", () => {
  it("reads and writes the answers, and nothing else of the form",
    async () => {
      const r = pgRecords((await host(await freshDb())).db, () => "t");
      const port = socialChatPort(r);
      expect(await port.read("c", "o")).toBeUndefined();
      // no form yet: what the client says is kept until it is filed
      expect(await port.write("c", "o", { material: [] })).toEqual(
        { ok: true });
      expect(await readSocialForm(r, "c", "o")).toBeUndefined();
      await writeSocialForm(r, "c", "o", input());
      expect(await port.read("c", "o")).toEqual({ material: [] });
      const a = { material: ["shop.jpg"], music: "calm" as const,
        voiceover: { voice: "female" as const, language: "Arabic",
          dialect: "Emirati Arabic" }, notes: "Halal only" };
      expect(await port.write("c", "o", a)).toEqual({ ok: true });
      const f = await readSocialForm(r, "c", "o");
      expect(f?.answers).toEqual(a);
      expect(f).toMatchObject({ goal: "orders", package: 1 });
      expect(JSON.stringify(f)).not.toMatch(/price|fils|aed/i);
    });
});

describe("the profile study as the order's step", () => {
  it("reads the form's page, makes the report, keeps one record",
    async () => {
      const t = rig();
      const seams = { ...t.seams, source: recordedSource(
        t.fx.posts.slice(0, 4), 4) };
      const ports = igStudyPorts(seams, { workDir: t.work, limit: 4,
        now: () => NOW });
      const r = memoryRecords();
      await writeSocialForm(r, "c", "o", input());
      const rec = await runProfileStudy(r, "c", "o", ports, () => "t0");
      expect(rec.state).toBe("done");
      const rep = (rec as { report: { made: { handle: string;
        total: number } | null; unreadable: unknown[] } }).report;
      expect(rep.made).toMatchObject({ handle: "rivala", total: 4 });
      expect(rep.unreadable).toEqual([]);
      // done is not made again
      const again = await runProfileStudy(r, "c", "o", { ...ports,
        read: async () => { throw new Error("must not read again"); } },
      () => "t1");
      expect(again).toEqual(rec);
      expect(await readStudy(r, "c", "o")).toEqual(rec);
    }, 240_000);
  it("keeps a failed record that says why when the form has no "
    + "Instagram page, and a reader that throws is a retry", async () => {
    const r = memoryRecords();
    await r.put(FORM_COLLECTION, "c/o", { platforms: [{ platform:
      "tiktok", handle: "tt" }], goal: "orders", package: 1, answers: {} });
    const ports = { read: async () => ({}), report: () => ({}) };
    expect(await runProfileStudy(r, "c", "o", ports, () => "t"))
      .toMatchObject({ state: "failed", code: "no-handle" });
    const step = studyStep(r, { ...ports, read: async () => {
      throw new Error("never");
    } }, () => "t");
    await writeSocialForm(r, "c", "p", input("page.one"));
    // a reader that cannot read a page is said in the report, not thrown
    expect((await step("c", "p")).ok).toBe(true);
  });
  it("runs from the queue as the unit of its kind, and says "
    + "not connected where the host has no reader", async () => {
    const t = rig();
    const seams = { ...t.seams, source: recordedSource(
      t.fx.posts.slice(0, 4), 4) };
    const db = await freshDb();
    const h = await host(db, { study: igStudyPorts(seams,
      { workDir: t.work, limit: 4, now: () => NOW }) });
    const rec = pgRecords(db, h.time.iso);
    await writeSocialForm(rec, CLIENT, "o1", input());
    const work = () => workRound({ db: h.db, now: h.time.ms as never,
      handlers: h.queue.handlers, id: "w1", slots: 2,
      settings: h.queue.settings });
    const u = await h.queue.enqueue({ client: CLIENT, kind: STUDY_KIND,
      key: "study:o1", payload: { order: "o1" } });
    await work();
    const done = await getUnit(h.db, u.unit.id);
    expect(done!.state).toBe("done");
    expect(JSON.stringify(done!.result)).toContain("studied");
    expect((await readStudy(rec, CLIENT, "o1"))?.state).toBe("done");
    // a host with no reader for pages ends the unit as not connected
    const bare = await host(await freshDb());
    const v = await bare.queue.enqueue({ client: CLIENT, kind: STUDY_KIND,
      key: "study:o1", payload: { order: "o1" } });
    await workRound({ db: bare.db, now: bare.time.ms as never,
      handlers: bare.queue.handlers, id: "w2", slots: 2,
      settings: bare.queue.settings });
    expect(JSON.stringify((await getUnit(bare.db, v.unit.id))!.result))
      .toContain("notConnected");
    await bare.close();
    await h.close();
  }, 240_000);
});
