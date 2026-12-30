// Results teach the agents in the service (LEDGER 4wl, 4vc): the month
// report of a service proposes lessons from the client's results, the
// account manager decides them by the rules of lesson_decide, an approved
// lesson of period 1 is in the history the maker and the reviewer both
// read in period 2, the pacing watch and the lessons read the same
// figures, and the month's agency candidates are written for the lead
// without client data. Free: recorded doors, invented fixture clients.
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { marketingLessonMatch } from "@payroll/marketing/marketing";
import { orderContext } from "../../../tools/lib/order-context.mjs";
import {
  addPiece, attachResults, writeRecord,
} from "../../../tools/lib/client-record.mjs";
import { adsReportJobs } from "../src/ads-report";
import { clientHistory, MEMORY, readClientRecord } from "../src/client-memory";
import { runSlot } from "../src/jobs";
import { JOBS } from "../src/jobs-table";
import {
  CANDIDATES, decideLesson, exportMonthly, lessonsNote, lessonStoreOf,
  resultLessonsStep, LESSONS,
} from "../src/result-lessons-job";
import type { AdsState } from "../src/ads-core";
import type { AdsPorts } from "../src/ads-ports";
import { C, ORDER, rig, START } from "./ads-kit";

type Spec = [format: string, count: number, ctr: number][];
let n = 0;

/** Pieces with results for a period: an invented fixture client. */
function seed(rec: Awaited<ReturnType<typeof readClientRecord>>,
  period: string, spec: Spec) {
  let r = rec;
  for (const [format, count, ctr] of spec) {
    for (let i = 0; i < count; i += 1) {
      const id = `fx${++n}`;
      r = addPiece(r as never, { id, date: `${period}-08`,
        channel: "meta", format, idea: `fixture idea ${id}`,
        hook: `fixture hook ${id}` }) as never;
      r = attachResults(r as never, id, { period, impressions: 5000,
        metrics: { ctr } }) as never;
    }
  }
  return r;
}

const MIX: Spec = [["reel-15s", 6, 0.024], ["carousel-5", 6, 0.012]];
const AT = "2027-01-02T05:00:00.000Z";
const withDoors = (r: ReturnType<typeof rig>, sector = "dates") => ({
  ...r.e, host: { run: {}, ports: { store: { get: async (_c: string,
    k: string) => k === "profile" ? { ok: true, record: { sector } }
    : { ok: false }, list: async () => ({ ok: true, records: [] }),
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
  releaseRunLease: async () => ({ ok: true }) } } } }) as never as typeof r.e;

async function adsMonth(r: ReturnType<typeof rig>) {
  await r.pay();
  const s = { step: "running", since: START, linked: [], asked: [],
    creatives: {}, reminded: [], seenActs: [], failures: {}, held: {},
    baseline: null, plan: { id: "p", monthlyAed: 3001, totalAed: 3000,
      startDate: "2026-12-02", platforms: [{ platform: "meta",
        adAccountId: "a", dailyAed: 50, days: 30, totalAed: 1500 }] },
    money: { plan: "p", totalAed: 3000, by: "S", at: START,
      how: "client-signed-in" }, built: {},
    launched: { meta: { at: START } } } as unknown as AdsState;
  await r.records.put("ads-order", `${C}/${ORDER}`, s);
  r.ports.run = { spend: async () => ({ spentAed: 0, results: 0 }),
    pause: async () => {}, totals: async () => ({ spendAed: 1400,
      reach: 4200, clicks: 210, results: 12 }) } as AdsPorts["run"];
  await r.records.put(MEMORY, C, seed({ version: 1, pieces: [] } as never,
    "2026-12", MIX));
}

describe("the ads month report proposes lessons from the results", () => {
  it("files proposals, decided by the account manager only", async () => {
    const r = rig();
    await adsMonth(r);
    const e = withDoors(r);
    await adsReportJobs(e, r.ports, C, AT);
    const s = await lessonStoreOf(r.records, C);
    expect(s.list(C).map((l) => l.rule).sort()).toEqual([
      "Do not use the carousel-5 format on meta.",
      "Do use the reel-15s format on meta."]);
    const l = s.list(C)[0]!;
    expect(l).toMatchObject({ status: "proposed", scope: "client",
      artifacts: ["campaign-build"], roles: ["ppc-specialist",
        "marketing-analyst"] });
    const maker = await decideLesson(e, C, l.id, "approve",
      "ppc-specialist", AT, "the figures hold");
    expect(maker).toMatchObject({ ok: false });
    expect((maker as { message: string }).message).toMatch(
      /signer of its artifact or the account manager/);
    expect(await decideLesson(e, C, l.id, "approve", "account-manager", AT,
      "the figures hold")).toEqual({ ok: true });
  });
});

describe("an approved lesson of period 1 reaches period 2's step", () => {
  it("is in the history both the maker and the reviewer read", async () => {
    const r = rig();
    await adsMonth(r);
    const e = withDoors(r);
    await adsReportJobs(e, r.ports, C, AT);
    for (const l of (await lessonStoreOf(r.records, C)).list(C)) {
      await decideLesson(e, C, l.id, "approve", "account-manager", AT,
        "the figures hold");
    }
    // period 2: new results, the same step again
    const rec = await readClientRecord(r.records, C);
    await r.records.put(MEMORY, C, seed(rec, "2027-01", MIX));
    const two = await resultLessonsStep(e, C, "ads", "2027-01",
      "2027-02-02T05:00:00.000Z", ["meta"]);
    expect(two.run.retire).toEqual([]);
    const history = await clientHistory(r.records, C, "2027-02-03");
    expect(history).toContain("Do use the reel-15s format on meta.");
    expect(history).toContain("Do not use the carousel-5 format");
    // the one door: the order's shared context goes to maker and judge
    const dir = mkdtempSync(path.join(tmpdir(), "rl-"));
    writeRecord(dir, await readClientRecord(r.records, C));
    const order = { clientRecord: { dir, asOf: "2027-02-03" } };
    const maker = orderContext(order), reviewer = orderContext(order);
    expect(maker).toBe(reviewer);
    expect(maker).toContain("Do use the reel-15s format on meta.");
    const s = await lessonStoreOf(r.records, C);
    const ids = (role: string) => marketingLessonMatch(s.list(C), [],
      role, "campaign-build").map((l) => l.id);
    expect(ids("ppc-specialist")).toEqual(ids("marketing-analyst"));
    expect(ids("ppc-specialist")).toHaveLength(2);
  });
  it("does not reach another client's step", async () => {
    const r = rig();
    await adsMonth(r);
    const e = withDoors(r);
    await adsReportJobs(e, r.ports, C, AT);
    for (const l of (await lessonStoreOf(r.records, C)).list(C)) {
      await decideLesson(e, C, l.id, "approve", "account-manager", AT, "ok");
    }
    expect(await clientHistory(r.records, "fixture-other", "2027-02-03"))
      .not.toContain("reel-15s");
  });
});

describe("the pacing watch and the lessons read the same figures", () => {
  it("the figures the watch files are the ones the step reads", async () => {
    const r = rig();
    await adsMonth(r);
    const channels = [{ period: "2026-12", channel: "meta",
      metrics: { reach: 3000, clicks: 300, results: 5 } }];
    const e = { ...withDoors(r), ports: { pacing: async () => ({
      records: [], channels }) } } as never as typeof r.e;
    const row = JOBS.find((x) => x.id === "pacing-watch")!;
    const ran = await runSlot(e, row, C, "2026-12-30", "pacing-watch",
      "2026-12-30T05:00:00.000Z", "Asia/Dubai");
    expect(ran?.state).toBe("done");
    const read = await resultLessonsStep(e, C, "ads", "2026-12", AT,
      ["meta"]);
    expect(read.figures).toEqual({ meta: { period: "2026-12",
      metrics: channels[0]!.metrics } });
    // and from the one record: nothing is kept twice
    const rec = await readClientRecord(r.records, C);
    expect(rec.channels).toEqual(channels);
  });
});

describe("a lesson that stops holding is due to retire", () => {
  it("is named for the decider, and retired by them", async () => {
    const r = rig();
    await adsMonth(r);
    const e = withDoors(r);
    await adsReportJobs(e, r.ports, C, AT);
    const first = (await lessonStoreOf(r.records, C)).list(C);
    for (const l of first) {
      await decideLesson(e, C, l.id, "approve", "account-manager", AT, "ok");
    }
    const rec = await readClientRecord(r.records, C);
    await r.records.put(MEMORY, C, seed(rec, "2027-01",
      [["reel-15s", 6, 0.018], ["carousel-5", 6, 0.018]]));
    const two = await resultLessonsStep(e, C, "ads", "2027-01", AT,
      ["meta"]);
    expect(two.run.retire).toHaveLength(2);
    const due = await r.records.list(`lesson-retire-due`, `${C}/`);
    expect(due).toHaveLength(2);
    const id = two.run.retire[0]!.id;
    expect(await decideLesson(e, C, id, "retire", "account-manager", AT,
      "no longer holds")).toEqual({ ok: true });
    expect((await clientHistory(r.records, C, "2027-02-03")))
      .not.toContain(first.find((l) => l.id === id)!.rule);
  });
});

describe("a report is never failed by its lessons", () => {
  it("says why the lessons were not made, and carries on", async () => {
    const r = rig();
    const e = { ...r.e, records: { ...r.records, list: async () => {
      throw new Error("store down"); } } } as typeof r.e;
    const note = await lessonsNote(e, C, "ads", "2026-12", AT, ["meta"]);
    expect(note).toMatch(/^lessons not made: .*store down/);
  });
});

describe("the month's agency candidates are kept for the lead", () => {
  it("lists a trait of three clients, with no client data", async () => {
    const r = rig();
    const clients = ["fx-one", "fx-two", "fx-three"];
    for (const c of clients) {
      await r.records.put(MEMORY, c, seed({ version: 1, pieces: [] } as
        never, "2026-12", MIX));
      const e = withDoors(r);
      const out = await resultLessonsStep(e, c, "ads", "2026-12", AT,
        ["meta"]);
      for (const l of out.run.proposed) {
        await decideLesson(e, c, l.id, "approve", "account-manager", AT,
          "ok");
      }
    }
    expect(await exportMonthly(r.records, clients,
      "2027-01-01T05:00:00.000Z")).toBeNull();
    const got = await exportMonthly(r.records, clients, AT);
    expect(got).toEqual(["dates/meta/format:carousel-5",
      "dates/meta/format:reel-15s"]);
    expect(await exportMonthly(r.records, clients,
      "2027-01-20T05:00:00.000Z")).toBeNull();
    const kept = JSON.stringify(await r.records.get(CANDIDATES, "2027-01"));
    for (const c of clients) expect(kept).not.toContain(c);
    expect(kept).not.toContain("impressions");
    expect((await r.records.list(LESSONS, "fx-one/")).length).toBe(2);
  });
});
