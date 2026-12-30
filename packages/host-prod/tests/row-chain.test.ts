// A row nobody answers, on the host's own clock, hour by hour over three
// business days: the Account Manager's, at its time the Operations
// Manager's, a day later on the team's queue. One row each all the way.
// Three kinds: a talk's row from a job's list, an order's held run, and a
// figures alarm.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { marketingHeldAlarm } from "@payroll/marketing/marketing";
import { raiseAlarm } from "@payroll/marketing-worker-service";
import { workRound } from "@payroll/marketing-queue";
import { putPasses } from "../src";
import { pgRecords } from "../src/kv";
import { runnerSteps } from "../src/runner-steps";
import { finishItem, listQueue } from "../src/team-queue";
import { CLIENT, freshDb, hand, host } from "./kit";

const HOURS = 6 * 24;

it("moves every kind of row on, and keeps it one row", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "row-chain-"));
  const now = hand();
  const h = await host(await freshDb(), { now });
  const at = h.time.iso();
  fs.writeFileSync(path.join(root, "held.json"), JSON.stringify([{
    kind: "held", order: "job unknown", matter: "talk-1",
    seat: "quality-reviewer", to: "account-manager", at,
    why: "Talk talk-1 is held: no answer." }]));
  expect(await marketingHeldAlarm(h.ports.store, CLIENT, "run J-1 x",
    "job J-1", "job J-1 is held", at, "run", "account-manager")).toBe(true);
  expect(await raiseAlarm({ store: h.ports.store,
    now: async () => h.time.iso() } as never, CLIENT, "week-behind",
  "instagram/reach/2026-W51", "reach is behind", "reach")).toBe(true);
  const records = pgRecords(h.db, h.time.iso);
  const steps = runnerSteps(h, {}, "runner")
    .filter((s) => ["job-rows", "reply-waits"].includes(s.id));
  const rows = async () => {
    const out = [];
    for (const c of ["us", CLIENT]) {
      const got = await h.ports.store.list(c, "alarm");
      if (got.ok) out.push(...got.records.map((r) => r.record));
    }
    return out;
  };
  const paged = async () => (await records.list<{ kind: string;
    status: string }>("senior-queue")).map((x) => x.value)
    .filter((m) => m.kind === "row-waits" && m.status === "open").length;
  const up: Record<string, number> = {}, page: number[] = [];
  process.env["MF_JOBS_ROOT"] = root;
  try {
    for (let hour = 0; hour < HOURS; hour += 1) {
      for (const s of steps) await s.run();
      await putPasses(h);
      await workRound({ db: h.db, now: h.time.ms, id: "w", slots: 4,
        handlers: h.queue.handlers, settings: h.queue.settings,
        budgetFallback: h.config.queue.dailyBudgetMicros });
      const all = await rows();
      expect(all.length).toBe(3);
      for (const a of all) if (a.escalatedAt) up[a.subject] ??= hour;
      const n = await paged();
      while (page.length < n) page.push(hour);
      now.add(3_600_000);
    }
  } finally { delete process.env["MF_JOBS_ROOT"]; }
  const all = await rows();
  expect(all.map((a) => [a.owner, a.escalatedTo])).toEqual(
    Array(3).fill(["account-manager", "operations-manager"]));
  console.log("sent up at hour", JSON.stringify(up), "paged at", page);
  expect(page).toHaveLength(3);
  for (const hour of page) {
    expect(hour - Math.max(...Object.values(up))).toBeGreaterThanOrEqual(24);
    expect(hour - Math.max(...Object.values(up))).toBeLessThanOrEqual(25);
  }
  // "done" on the item would silence the row for good: it is refused
  // aloud, and the item stays open
  for (const item of await listQueue(records)) {
    if (item.kind !== "row-waits") continue;
    expect(await finishItem(records, item.id, { id: "am", name: "AM" },
      "Seen.", h.time.iso())).toEqual({ ok: false, code: "answer-row" });
  }
  expect(await paged()).toBe(3);
  // answered: it leaves the team's queue
  for (const c of ["us", CLIENT]) {
    const got = await h.ports.store.list(c, "alarm");
    for (const { record, version } of got.ok ? got.records : []) {
      await h.ports.store.replace(c, "alarm",
        { ...record, closedAt: h.time.iso() }, version);
    }
  }
  await steps.find((s) => s.id === "reply-waits")!.run();
  expect(await paged()).toBe(0);
  await h.close();
}, 300_000);
