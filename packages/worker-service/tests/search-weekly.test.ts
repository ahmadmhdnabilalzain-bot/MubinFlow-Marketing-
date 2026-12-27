// S18: the weekly note of a monthly search order. Facts are read, never
// made up: a week with no data says so, and no figure appears without
// its source. Monthly orders get four notes after the hand-over.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import {
  recordClientAct, recordClientStep, searchJobs, startSearchOrder,
  type SearchJobPorts,
} from "../src/search-jobs";
import { gateApprover, searchRules } from "../src/search-adapters";
import { newOrder, type SearchOrder } from "../src/search-order";
import type { ConsoleFacts } from "../src/search-report";
import {
  startWeekly, weekRange, weeklyNote, weeksDue, WEEKS,
} from "../src/search-weekly";

const approvals = JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8"));
const rules = searchRules(approvals);
const SOURCE = /Google Search Console/;
const read = (from: string, to: string, clicks: number,
  impressions: number, position?: number): ConsoleFacts => ({
  state: "read", from, to, clicks, impressions,
  ...(position === undefined ? {} : { position }) });
const R = weekRange("2026-12-21", 2);

describe("the weeks", () => {
  it("run seven days each from the hand-over", () => {
    expect(weekRange("2026-12-21", 1)).toEqual({ from: "2026-12-21",
      to: "2026-12-27" });
    expect(weekRange("2026-12-21", 4)).toEqual({ from: "2027-01-11",
      to: "2027-01-17" });
  });
  it("are due only when their seven days are over", () => {
    const o = newOrder("S1", "c1", "https://x.example/", true, undefined,
      ["en", "ar"]);
    expect(weeksDue(o, "2026-12-30")).toEqual([]);
    startWeekly(o, "2026-12-21T09:00:00Z");
    expect(weeksDue(o, "2026-12-27T23:00:00Z")).toEqual([]);
    expect(weeksDue(o, "2026-12-28T00:00:00Z")).toEqual([1]);
    expect(weeksDue(o, "2027-02-01")).toEqual([1, 2, 3, 4]);
    expect(WEEKS).toBe(4);
  });
  it("belong to monthly orders only", () => {
    const o = newOrder("S1", "c1", "https://x.example/", false, undefined,
      ["en", "ar"]);
    startWeekly(o, "2026-12-21");
    expect(o.weekly).toBeUndefined();
    expect(weeksDue(o, "2027-03-01")).toEqual([]);
  });
});

describe("the note of a week", () => {
  it("says so plainly when the week has no data, and shows no figure",
    () => {
      for (const c of [{ state: "not-connected" } as ConsoleFacts,
        { state: "failed", why: "x" } as ConsoleFacts,
        read(R.from, R.to, 0, 0)]) {
        const n = weeklyNote(2, R, { searchConsole: c });
        expect(n.en).not.toMatch(/\b0 clicks|NaN|undefined|null/);
        expect(n.en).toMatch(/not connected|could not be read|not shown/);
        expect(n.en).not.toMatch(/\d+ (clicks|impressions)|position \d/);
      }
    });
  it("keeps an unread position unread, never a zero", () => {
    const n = weeklyNote(1, R, { searchConsole: read(R.from, R.to, 4,
      90) });
    expect(n.en).toContain("4 clicks, 90 impressions");
    expect(n.en).not.toMatch(/position [-\d]/);
    expect(n.en).toContain("No average position was reported");
  });
  it("puts no number on a line that does not name its source", () => {
    const f = { searchConsole: read(R.from, R.to, 12, 340, 8.46),
      before: read("2026-12-21", "2026-12-27", 9, 300, 9.1) };
    for (const l of weeklyNote(2, R, f).en.split("\n").slice(1)) {
      if (/\d/.test(l)) expect(l).toMatch(SOURCE);
    }
    expect(weeklyNote(2, R, f).en).toContain("average position 8.5");
  });
  it("shows the week before only when it was read", () => {
    const base = { searchConsole: read(R.from, R.to, 12, 340, 8) };
    expect(weeklyNote(2, R, base).en).not.toMatch(/week before/);
    const empty = { ...base, before: read("a", "b", 0, 0) };
    expect(weeklyNote(2, R, empty).en).not.toMatch(/week before/);
    const b = { ...base, before: read("2026-12-21", "2026-12-27", 9, 300,
      9) };
    expect(weeklyNote(2, R, b).en).toMatch(/week before/);
  });
  it("is in both languages", () => {
    const n = weeklyNote(1, R, { searchConsole: { state: "not-connected" } });
    expect(n.en.length).toBeGreaterThan(0);
    expect(n.ar.length).toBeGreaterThan(0);
  });
});

/** The job, with a fixture of four weeks of Search Console facts. */
function rig(week?: SearchJobPorts["week"]) {
  const records = memoryRecords();
  const ports: SearchJobPorts = { rules,
    seen: async (_o: unknown, work: string) =>
      ({ brief: "b", client: "c", work }),
    audit: async (step) => (step === "audit-onpage"
      ? [{ id: "title-missing", level: "high", owner: "seo-specialist",
        count: 1, evidence: [{ url: "https://client.example/" }] }] : []),
    approve: gateApprover(), store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
    report: async () => "report", ...(week ? { week } : {}) };
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { searchOrders: ports } as unknown as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }) } } } } as never;
  const row = JOBS.find((j) => j.id === "search-order")!;
  return { records, e, tick: (at: string) =>
    searchJobs(e, row, "c1", at) };
}
async function delivered(r: ReturnType<typeof rig>, monthly: boolean) {
  await startSearchOrder(r.records, "c1", "S1", "https://x.example/",
    monthly, undefined, ["en", "ar"]);
  await r.tick("2026-12-21T08:00:00Z");
  for (const [s, p] of [["brief"], ["readback", "yes"], ["payment",
    "evt"]] as const) await recordClientStep(r.records, "c1", "S1", s, p);
  await r.tick("2026-12-21T08:10:00Z");
  await recordClientAct(r.e, "c1", "S1", "2026-12-21T09:00:00Z",
    { kind: "approve" });
  await r.tick("2026-12-21T09:10:00Z");
  const o = (await r.records.get<SearchOrder>("search-order", "c1/S1"))!;
  expect(o.done).toContain("handover");
}
const keys = async (r: ReturnType<typeof rig>) =>
  (await queuedMessages(r.records, "c1")).map((m) => m.key)
    .filter((k) => k.includes("/weekly/")).sort();

describe("the weekly notes through the order job", () => {
  const calls: string[] = [];
  const week = async (_o: unknown, w: { from: string; to: string }):
  Promise<ConsoleFacts> => {
    calls.push(w.from);
    if (w.from === "2027-01-04") return read(w.from, w.to, 0, 0);
    return read(w.from, w.to, 5 + calls.length, 100, 7.5);
  };
  it("queues four notes, one a week, each once, facts read once",
    async () => {
      calls.length = 0;
      const r = rig(week);
      await delivered(r, true);
      expect(await keys(r)).toEqual([]);
      await r.tick("2026-12-27T00:00:00Z");
      expect(await keys(r)).toEqual([]);
      await r.tick("2026-12-28T06:00:00Z");
      expect(await keys(r)).toEqual(["search/S1/weekly/1"]);
      await r.tick("2026-12-28T07:00:00Z");
      await r.tick("2027-01-20T07:00:00Z");
      await r.tick("2027-02-20T07:00:00Z");
      expect(await keys(r)).toEqual(["search/S1/weekly/1",
        "search/S1/weekly/2", "search/S1/weekly/3", "search/S1/weekly/4"]);
      // a week and the one before it, read once each: 1 + 2 + 2 + 2
      expect(calls).toHaveLength(7);
      const m = await queuedMessages(r.records, "c1");
      const w3 = m.find((x) => x.key.endsWith("/weekly/3"))!;
      expect(w3.en).toMatch(/week 3 of 4/);
      expect(w3.en).toMatch(/not shown in any search this week|has not /);
      expect(w3.ar.length).toBeGreaterThan(0);
    });
  it("says no data when the host has no Search Console door", async () => {
    const r = rig();
    await delivered(r, true);
    await r.tick("2027-02-20T07:00:00Z");
    const m = (await queuedMessages(r.records, "c1")).filter((x) =>
      x.key.includes("/weekly/"));
    expect(m).toHaveLength(4);
    for (const x of m) {
      expect(x.en).toMatch(/not connected/);
      expect(x.en).not.toMatch(/\d+ (clicks|impressions)|position \d/);
    }
  });
  it("shows no figure when the reader fails, and does not stop", async () => {
    const r = rig(async () => { throw new Error("quota"); });
    await delivered(r, true);
    await r.tick("2027-02-20T07:00:00Z");
    const m = (await queuedMessages(r.records, "c1")).filter((x) =>
      x.key.includes("/weekly/"));
    expect(m).toHaveLength(4);
    expect(m.every((x) => /could not be read/.test(x.en))).toBe(true);
  });
  it("sends no weekly note for an order that is not monthly", async () => {
    const r = rig(week);
    await delivered(r, false);
    await r.tick("2027-02-20T07:00:00Z");
    expect(await keys(r)).toEqual([]);
  });
});
