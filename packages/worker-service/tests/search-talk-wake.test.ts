// A seat that falls silent on the search order's talk is asked again by the
// order's own job at its slot: that seat only, and the client is not told of
// the same stop twice.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { marketingTalkWakeAt } from "@payroll/engine/marketing";
import { readFileSync } from "node:fs";
import { queuedMessages } from "../src/client-messages";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import {
  recordClientStep, searchJobs, startSearchOrder, type SearchJobPorts,
} from "../src/search-jobs";
import { searchRules } from "../src/search-adapters";
import type { SearchOrder } from "../src/search-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import { sending } from "./sender-kit";

const rules = searchRules(JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8")));

async function world() {
  const calls: string[] = [];
  const seats = { silent: true, dead: false };
  const ports: SearchJobPorts = { rules,
    seen: async (_o, work) => ({ brief: "b", client: "c", work }),
    audit: async (s) => (s === "audit-onpage" ? [{ id: "title-missing",
      level: "high", owner: "seo-specialist", count: 1,
      evidence: [{ url: "https://client.example/" }] }] : []),
    approve: async (_s, seat) => {
      calls.push("senior");
      const done = calls.includes("maker") && !seats.silent;
      return { seat, at: "", notes: [done ? "Right now." : "Mend it."],
        verdict: done ? "approved" : "returned" };
    },
    answer: async () => {
      calls.push("maker");
      if (seats.dead) {
        throw Object.assign(new Error("no line"), { noAnswer: true });
      }
      return { words: seats.silent ? "" : "Mended.", drop: [] };
    },
    store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip" };
  const records = sending(memoryRecords());
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { searchOrders: ports } as unknown as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: marketingMemoryStore() } } } as never;
  const row = JOBS.find((j) => j.id === "search-order")!;
  const tick = (at: string) => searchJobs(e, row, "c1", at);
  const order = async () => (await records.get<SearchOrder>(
    "search-order", "c1/S1"))!;
  await startSearchOrder(records, "c1", "S1", "https://x.example/", false,
    undefined, ["en", "ar"]);
  await tick("2026-12-20T08:00:00Z");
  for (const [s, p] of [["brief"], ["readback", "yes"], ["payment",
    "evt"]] as const) {
    await recordClientStep(records, "c1", "S1", s, p);
  }
  return { calls, seats, tick, order, records };
}
const plus = (iso: string, min: number) =>
  new Date(Date.parse(iso) + min * 60_000).toISOString();

describe("the search order's talk", () => {
  it("asks the silent maker alone at each slot, then closes", async () => {
    const w = await world();
    await w.tick("2026-12-20T09:00:00Z");
    const talk = async () => (await w.order()).talks![0]!;
    // the job may rest and retry until the engine holds the talk
    for (let h = 10; !marketingTalkWakeAt(await talk()) && h < 40; h += 6) {
      await w.tick(plus("2026-12-20T00:00:00Z", h * 60));
    }
    const due = marketingTalkWakeAt(await talk())!;
    expect(due).toBe("2026-12-20T09:10:00.000Z");
    const told = async () => (await queuedMessages(w.records, "c1"))
      .map((m) => m.key).sort();
    const before = await told();
    w.calls.length = 0;
    await w.tick(plus(due, -1));
    expect(w.calls).toEqual([]);
    await w.tick(plus(due, 1));
    expect(w.calls).toEqual(["maker"]);
    // a second silence: the one line that the work is still on
    const quiet = [...before, "delay/search/S1/quiet"].sort();
    expect(await told()).toEqual(quiet);
    await w.tick(plus(due, 51));
    expect(await told()).toEqual(quiet);
    w.seats.silent = false;
    await w.tick(plus(marketingTalkWakeAt(await talk())!, 1));
    expect((await talk()).state).toBe("confirmed");
    expect((await w.order()).set?.approval?.verdict).toBe("approved");
    // work goes on past the approval
    expect((await w.order()).done).toContain("preview");
  });

  it("a talk's own wake does not ask ahead of the quiet clock",
    async () => {
      const w = await world();
      w.seats.dead = true;
      const asked: number[] = [];
      let seen = 0;
      for (let m = 0; m <= 120; m += 1) {
        await w.tick(plus("2026-12-20T09:00:00Z", m));
        const makers = w.calls.filter((c) => c === "maker").length;
        if (makers > seen) asked.push(m);
        seen = makers;
      }
      expect(asked).toEqual([0, 10, 60]);
    });
});
