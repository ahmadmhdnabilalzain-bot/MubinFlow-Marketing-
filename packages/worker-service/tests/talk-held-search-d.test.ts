// The search shelf through the real door: the answer is taken up at the
// order's next pass and the maker is asked again.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingHeldAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { answerAlarm } from "../src";
import { runSlot } from "../src/jobs";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { searchRules } from "../src/search-adapters";
import {
  recordClientAct, recordClientStep, searchJobs, startSearchOrder,
  type SearchJobPorts,
} from "../src/search-jobs";
import type { SearchOrder } from "../src/search-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import { sending } from "./sender-kit";

const AT = "2026-12-20T08:00:00Z";
/** After the three askings, well short of the next wake at 14:00. */
const LATER = "2026-12-20T09:10:00Z", NEXT = "2026-12-20T09:11:00Z";
const rules = searchRules(JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8")));

/** `throws`: the maker's answer breaks. */
async function world(throws = false, first = false) {
  const records = sending(memoryRecords()), store = marketingMemoryStore();
  let speaks = false, asked = 0, approvals = 0;
  const ports: SearchJobPorts = { rules, store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
    seen: async (_o: unknown, work: string) =>
      ({ brief: "b", client: "c", work }),
    audit: async (s) => (s === "audit-onpage" ? [{ id: "title-missing",
      level: "high", owner: "seo-specialist", count: 1,
      evidence: [{ url: "https://client.example/" }] }] : []),
    approve: async (_set, seat) => {
      if (first && !speaks) {
        approvals += 1;
        throw new Error("the senior seat broke");
      }
      return { seat, at: "", notes: [speaks ? "fine" : "drop it"],
        verdict: speaks ? "approved" as const : "returned" as const };
    },
    answer: async () => { asked += 1;
      if (throws && !speaks) throw new Error("the seat broke");
      return { words: speaks ? "Taken out." : " ", drop: [] }; } };
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { searchOrders: ports } as unknown as JobPorts,
    host: { run: {}, ports: { store, notify: { put: async () =>
      ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "search-order")!;
  const tick = (at = AT) => searchJobs(e, row, "c1", at);
  await startSearchOrder(records, "c1", "S1", "u", false, undefined,
    ["en", "ar"]);
  await tick();
  const steps = [["brief"], ["readback", "yes"], ["payment", "evt"]] as const;
  for (const [s, p] of steps) {
    await recordClientStep(records, "c1", "S1", s, p);
  }
  await tick();
  await recordClientAct(e, "c1", "S1", AT, { kind: "approve" });
  // the passes a talk's clock comes due at, then two short of its wake
  for (const m of [0, 10, 60, 61, 62, 63]) {
    await tick(new Date(Date.parse(AT) + m * 60_000).toISOString());
  }
  const alarms = async () => {
    const l = await store.list("c1", "alarm");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const answer = async (at = LATER) => answerAlarm({ store,
    now: async () => at } as never, "c1",
    "talk-held", (await alarms())[0]!.subject,
  { kind: "action", words: "The seat is back; ask it again." });
  const order = async () => (await records.get<SearchOrder>("search-order",
    "c1/S1"))!;
  const talk = async () => (await order()).talks![0]!;
  return { approvals: () => approvals, tick, alarms, answer, order, talk,
    asked: () => asked,
    speak: () => { speaks = true; } };
}

describe("a held search talk", () => {
  it("is asked again after the answer and confirmed", async () => {
    const w = await world();
    const before = w.asked();
    // one row, under the talk's own name
    expect((await w.alarms()).map((a) => a.subject))
      .toEqual([`talk ${(await w.talk()).id}`]);
    expect(await w.answer()).toBe(true);
    w.speak();
    await w.tick(NEXT);
    expect(w.asked()).toBeGreaterThan(before);
    expect((await w.talk()).state).toBe("confirmed");
  });
  it("is held again with a second alarm when still silent", async () => {
    const w = await world();
    await w.answer();
    for (const at of [NEXT, "2026-12-20T09:21:00Z", "2026-12-20T10:11:00Z",
      "2026-12-20T10:12:00Z"]) await w.tick(at);
    // one row a hold: the clock's telling is that same row
    expect((await w.alarms()).map((x) => x.owner).sort()).toEqual(
      ["account-manager", "account-manager"]);
  });
});

describe("a search seat whose answer throws", () => {
  it("is counted, told once and not bought again until its slot",
    async () => {
      const w = await world(true);
      expect(w.asked()).toBe(3);
      expect((await w.alarms()).map((a) => a.subject))
        .toEqual([`talk ${(await w.talk()).id}`]);
      for (const at of ["2026-12-20T09:06:00Z", "2026-12-20T13:59:00Z"]) {
        await w.tick(at);
      }
      expect(w.asked()).toBe(3);
      await w.tick("2026-12-20T14:00:00Z");
      await w.tick("2026-12-20T14:01:00Z");
      expect(w.asked()).toBe(4);
      expect(await w.alarms()).toHaveLength(1);
      w.speak();
      await w.tick("2026-12-20T20:00:00Z");
      expect((await w.talk()).state).toBe("confirmed");
    });
});

describe("a first approval that throws", () => {
  it("is counted, told once, asked at its slot, then closes", async () => {
    const w = await world(false, true);
    expect(w.approvals()).toBe(3);
    const open = async () => (await w.alarms())
      .filter((a) => a.closedAt === undefined);
    expect(await open()).toHaveLength(1);
    await w.tick("2026-12-20T13:59:00Z");
    expect(w.approvals()).toBe(3);
    await w.tick("2026-12-20T14:00:00Z");
    expect(w.approvals()).toBe(4);
    w.speak();
    await w.tick("2026-12-20T20:00:00Z");
    expect(await open()).toEqual([]);
    expect((await w.order()).done).toContain("approval");
  });
});

describe("a search order stopped three times", () => {
  it("is taken up by an answer that comes weeks later", async () => {
    // a seat that breaks is a failed try; a silent one is not (below)
    const w = await world(true);
    for (let day = 1; day <= 8; day += 1) {
      await w.tick(`2027-0${day}-01T08:00:00Z`);
    }
    expect((await w.order()).stops).toBeGreaterThanOrEqual(3);
    const before = w.asked();
    await w.answer("2027-09-20T08:00:00Z");
    w.speak();
    await w.tick("2027-09-20T08:01:00Z");
    expect(w.asked()).toBeGreaterThan(before);
    expect((await w.talk()).state).toBe("confirmed");
  });
});

describe("a search order with a silent seat", () => {
  it("is never stopped, and an answer weeks later is taken up",
    async () => {
      const w = await world();
      for (let day = 1; day <= 8; day += 1) {
        await w.tick(`2027-0${day}-01T08:00:00Z`);
      }
      expect((await w.order()).stops).toBeUndefined();
      expect((await w.order()).stuck).toBeUndefined();
      const before = w.asked();
      await w.answer("2027-09-20T08:00:00Z");
      w.speak();
      await w.tick("2027-09-20T08:01:00Z");
      expect(w.asked()).toBeGreaterThan(before);
      expect((await w.talk()).state).toBe("confirmed");
    });
});

describe("a job resting on a held talk", () => {
  it("runs at once after the answer, even from a week's rest", async () => {
    const records = memoryRecords(), store = marketingMemoryStore();
    const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
      ports: {}, host: { run: {}, ports: { store: Object.assign(store, {
        acquireRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) }) } } } as never;
    const row = JOBS.find((j) => j.id === "search-order")!;
    await records.put("job-state", "c1/ads", { job: "ads", client: "c1",
      slot: "s", state: "gave-up", failures: 9, mark: "|",
      lastRunAt: AT, nextTryAt: "2026-12-27T08:00:00Z" });
    const run = () => runSlot(e, row, "c1", "s", "ads", NEXT, "Asia/Dubai",
      async () => ({ ok: true }), false);
    expect(await run()).toBeNull();
    await marketingHeldAlarm(store, "c1", "talk t", "t", "held", AT, "ads",
      "account-manager");
    expect(await marketingAnswerAlarm(store, "c1", "talk-held", "talk t",
      LATER, "account-manager", { kind: "action", words: "Ask again." }))
      .toEqual({ ok: true });
    expect((await run())?.state).toBe("done");
  });
});
