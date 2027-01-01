import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { storeOrderWatch } from "@payroll/marketing-site-deploy";
import { doublePort, gulfHour, pgNotifyStore, subId, type WebSub }
  from "@payroll/marketing-notify";
import { runnerTick, type RunnerStep } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";

// LEDGER 4qp, 4rg, 4rm, 4qu: one runner ticks the clock's work; two
// hosts over one database never run a step twice; quiet hours hold all
// but a site going live; with no keys push is off and the rest runs.
const OP = "operator-own", H = 3_600_000, DAY = 24 * H;
const START = Date.UTC(2026, 11, 7, 9); // 13:00 in the Gulf
const OWNER = "owner@demobakery.example";

// the runner reads the jobs' folders: a host with none named fails there
const was = process.env["MF_JOBS_ROOT"];
process.env["MF_JOBS_ROOT"] = fs.mkdtempSync(path.join(os.tmpdir(), "jobs-"));
afterAll(() => {
  if (was === undefined) delete process.env["MF_JOBS_ROOT"];
  else process.env["MF_JOBS_ROOT"] = was;
});

async function world() {
  const db = await freshDb(), clock = hand(START);
  const a = await host(db, { now: clock });
  const b = await host(db, { now: clock, migrate: false });
  const s = a.ports.store, at = new Date(START).toISOString();
  await s.create(OP, "client-number", { client: OP, n: 7, owner: CLIENT,
    at });
  await s.create(CLIENT, "client-file", { client: CLIENT, number: "C-0007",
    strict: true, createdAt: at });
  await s.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: OWNER, createdAt: at });
  await s.create(CLIENT, "signup-order", { id: "o1", client: CLIENT,
    period: { start: "2026-12-07", end: "2027-01-05", days: 30 },
    lines: [{ kind: "service", description: "Site",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    grossFils: 100, 
    state: "awaiting-payment", notices: [], createdAt: at });
  const port = doublePort();
  const sub: WebSub = { id: subId(CLIENT, "https://p.test/1"),
    client: CLIENT, user: "u", lang: "en", createdAt: at, kind: "web",
    endpoint: "https://p.test/1", keys: { p256dh: "p".repeat(20),
      auth: "a".repeat(20) } };
  await pgNotifyStore(db, a.time.iso).addSub(sub);
  const said = { waiting: true, owes: { en: "answer our questions",
    ar: "الإجابة عن أسئلتنا" }, waitingSince: at, lastClientActionAt: at };
  const wiring = (h: typeof a) => ({ port, env: {},
    orders: storeOrderWatch(h.ports.store, async () => said) });
  return { db, clock, a, b, port, wiring, said };
}

const outbox = async (db: Awaited<ReturnType<typeof freshDb>>) =>
  (await db.query("select key, value, updated_at from host_kv where "
    + "area = 'outbox' order by updated_at")).rows;

describe("two runners over one database", () => {
  it("run each step once for each slot, never twice", async () => {
    const w = await world();
    const n: Record<string, number> = { one: 0, two: 0 };
    const steps = (): RunnerStep[] => [
      { id: "one", agent: "operations-manager",
        everyMs: 10 * 60_000, run: async () => { n.one!++; } },
      { id: "two", agent: "operations-manager",
        everyMs: H, run: async () => { n.two!++; } }];
    for (let i = 0; i < 6; i++) {
      await Promise.all([runnerTick(w.a, steps(), "a"),
        runnerTick(w.b, steps(), "b"), runnerTick(w.a, steps(), "a2")]);
      w.clock.add(10 * 60_000);
    }
    expect(n.one).toBe(6); // six ten-minute slots
    expect(n.two).toBeLessThanOrEqual(2); // one or two hour slots
    expect(n.two).toBeGreaterThanOrEqual(1);
  });
  it("a step that throws is noted and the others still run", async () => {
    const w = await world();
    let ran = 0;
    const r = await runnerTick(w.a, [
      { id: "bad", agent: "operations-manager",
        everyMs: H, run: async () => { throw new Error("x"); } },
      { id: "good", agent: "operations-manager",
        everyMs: H, run: async () => { ran++; } }], "a");
    expect(r[0]).toMatchObject({ ran: true, error: "x" });
    expect(ran).toBe(1);
  });
});

describe("three days of the clock's work, by two runners", () => {
  it("sends reminders, pushes, holds the quiet hours, and no repeats",
    async () => {
      const w = await world();
      const { runnerSteps } = await import("../src");
      const stepsA = runnerSteps(w.a, w.wiring(w.a), "a");
      const stepsB = runnerSteps(w.b, w.wiring(w.b), "b");
      const sched = (ss: RunnerStep[]) => ss.map((s) => s.id);
      // the order rules after the order jobs: one reminder a day
      expect(sched(stepsA)).toEqual(["paid", "jobs", "scheduler",
        "tool-wait",
        "lessons-export", "site-bar", "delivery", "mail-outbox",
        "commerce-release",
        "renewal-notice", "payments", "gate-talks", "talks-wake",
        "job-rows", "support-promise", "reply-waits", "chat-talks",
        "backup-sweep", "paid-sweep",
        "service-watch",
        "notify-watch"]);
      let liveAt = 0;
      for (let hour = 0; hour < 75; hour++) {
        if (hour === 14) { // 03:00 in the Gulf, night one
          await w.a.ports.store.create(CLIENT, "client-message", {
            id: "live-1", client: CLIENT, direction: "out",
            state: "queued", reason: "site-live", at: w.a.time.iso(),
            text: { en: "Your site is live.", ar: "موقعك مباشر." } });
          await w.a.ports.store.create(CLIENT, "client-message", {
            id: "held-1", client: CLIENT, direction: "out",
            state: "queued", reason: "delivery", at: w.a.time.iso(),
            text: { en: "Your site is ready.", ar: "موقعك جاهز." } });
          liveAt = w.clock();
        }
        await Promise.all([runnerTick(w.a, stepsA, "a"),
          runnerTick(w.b, stepsB, "b")]);
        w.clock.add(H);
      }
      const rows = await outbox(w.db);
      const ids = rows.map((r) => String(r.key));
      expect(new Set(ids).size).toBe(ids.length); // no repeats
      const reminders = ids.filter((i) => i.includes("nudge"));
      expect(reminders.length).toBeGreaterThanOrEqual(3); // each 24 hours
      expect(reminders.length).toBeLessThanOrEqual(4);
      // quiet hours: only the site-live news went out while it was quiet
      for (const r of rows) {
        const at = Date.parse(String(r.updated_at));
        const quiet = gulfHour(new Date(at)) >= 22
          || gulfHour(new Date(at)) < 8;
        if (quiet) expect(String(r.key)).toBe("live-1");
      }
      const live = rows.find((r) => r.key === "live-1")!;
      expect(Date.parse(String(live.updated_at)) - liveAt).toBeLessThan(H);
      // the delivery that was queued at night waited for 08:00
      const held = rows.find((r) => r.key === "held-1")!;
      expect(gulfHour(new Date(String(held.updated_at)))).toBe(8);
      expect(Date.parse(String(held.updated_at)) - liveAt)
        .toBeGreaterThan(4 * H);
      // a push beside each message, once, none in the quiet hours but
      // the live one
      const pushed = w.port.sent.map((s) => s.payload.tag);
      expect(new Set(pushed).size).toBe(pushed.length);
      expect(w.port.sent.filter((s) => s.payload.kind === "reminder")
        .length).toBe(reminders.length);
      expect(w.port.sent.some((s) => s.payload.kind === "site-live"))
        .toBe(true);
      const inbox = await pgNotifyStore(w.db, w.a.time.iso)
        .inboxOf(CLIENT, 50);
      expect(inbox.length).toBe(w.port.sent.length);
    }, 240_000);
  it("with no keys push is off and everything else still runs",
    async () => {
      const w = await world();
      const { runnerSteps } = await import("../src");
      const wiring = { env: {}, orders: storeOrderWatch(
        w.a.ports.store, async () => w.said) };
      const steps = runnerSteps(w.a, wiring, "a");
      w.clock.set(START + DAY + H); // a day on: a reminder is due
      const r = await runnerTick(w.a, steps, "a");
      expect(r.every((x) => !x.error)).toBe(true);
      expect((await outbox(w.db)).length).toBeGreaterThanOrEqual(1);
      const inbox = await pgNotifyStore(w.db, w.a.time.iso)
        .inboxOf(CLIENT, 50);
      expect(inbox.length).toBeGreaterThanOrEqual(1); // the bell fills
      expect(w.port.sent).toEqual([]);
    }, 120_000);
});
