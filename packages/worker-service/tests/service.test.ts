import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { createService } from "../src/service";
import { memoryRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import {
  addClient, fakeJobs, held, open, tickUntilQuiet, tracker,
} from "./kit";

const CLIENTS = ["demo-bakery", "demo-florist"];

async function twoClients(more: Parameters<typeof open>[0] = {}) {
  const t = tracker();
  const p = await open({ session: t.session, ...more });
  for (const c of CLIENTS) await addClient(p, c);
  return { p, t };
}

describe("the service takes every client forward", () => {
  it("two made-up clients go forward side by side, and no person's "
    + "part is done", async () => {
    const { p, t } = await twoClients();
    const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
      records: memoryRecords() });
    await tickUntilQuiet(s);
    for (const c of CLIENTS) {
      const h = await held(p, c);
      expect(h.documents.length).toBeGreaterThan(3);
      expect(h.tasks.length).toBeGreaterThan(3);
      // never a person's part: no approval, no release, no plan
      expect(h.approvals).toBe(0);
      const l = await p.ports.store.list(c, "release");
      expect(l.ok && l.records.length).toBe(0);
    }
    expect(t.w.clientsPeak).toBe(2);
    expect(t.w.peak).toBeGreaterThanOrEqual(2);
    expect(t.w.peak).toBeLessThanOrEqual(12);
    expect(t.w.twice).toEqual([]);
    await p.close();
  }, 240_000);

  it("keeps to its limits: steps for a client and in all", async () => {
    const { p, t } = await twoClients();
    const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
      records: memoryRecords(), settings: { perClient: 2, inAll: 3 } });
    await tickUntilQuiet(s);
    expect(t.w.peak).toBeLessThanOrEqual(3);
    for (const v of t.w.peakBy.values()) expect(v).toBeLessThanOrEqual(2);
    expect(t.w.runs).toBeGreaterThan(6);
    await p.close();
  }, 240_000);

  it("past a day's runs the rest waits, and says why", async () => {
    const { p, t } = await twoClients();
    const rec = memoryRecords();
    const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
      records: rec, settings: { runsPerDay: 5, runsPerTurn: 2 } });
    const turns = await tickUntilQuiet(s, 12);
    expect(turns).toBeLessThan(12);
    for (const c of CLIENTS) {
      expect((await held(p, c)).runs).toBe(5);
      const st = await rec.get<{ state: string; why: string }>(
        "client-status", c);
      expect(st?.state).toBe("waiting");
      expect(st?.why).toContain("limit of 5 agent runs");
    }
    expect(t.w.runs).toBe(10);
    await p.close();
  }, 240_000);

  it("past a period's runs nothing more is started", async () => {
    const { p, t } = await twoClients();
    const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
      records: memoryRecords(),
      settings: { runsPerPeriod: 4, runsPerTurn: 2 } });
    await tickUntilQuiet(s, 12);
    for (const c of CLIENTS) expect((await held(p, c)).runs).toBe(4);
    expect(t.w.runs).toBe(8);
    const rows = async (c: string) => {
      const l = await p.ports.store.list(c, "alarm",
        (a) => a.subject.startsWith("ceiling "));
      return l.ok ? l.records.map((x) => x.record) : [];
    };
    for (const c of CLIENTS) {
      await s.tick();
      const [row, ...more] = await rows(c);
      expect(more).toEqual([]);
      expect(row!.owner).toBe("account-manager");
      expect(row!.figures).toMatch(/4 runs.*goOn/);
    }
    const [c] = CLIENTS;
    expect(await marketingAnswerAlarm(p.ports.store, c!, "talk-held",
      (await rows(c!))[0]!.subject, "2026-12-07T10:00:00.000Z",
      "account-manager", { kind: "action", words: "One more please.",
        goOn: true })).toEqual({ ok: true });
    await tickUntilQuiet(s, 12);
    expect((await held(p, c!)).runs).toBe(5);
    expect(await rows(c!)).toHaveLength(1);
    await p.close();
  }, 240_000);

  it("a client whose runs are in the queue is left alone, the rest "
    + "are asked to keep what ended", async () => {
    const { p } = await twoClients();
    const asked: string[] = [];
    const host = { ...pilotHost(p), busy: async () => ["demo-bakery"],
      collect: async (c: string) => { asked.push(c); } };
    const rec = memoryRecords();
    const s = createService({ host, jobs: fakeJobs().ports, records: rec });
    const r = await s.tick();
    expect(asked).toEqual(["demo-florist"]);
    expect(r.walks).toBe(1);
    const st = await rec.get<{ state: string }>("client-status",
      "demo-bakery");
    expect(st?.state).toBe("waiting");
    expect((await held(p, "demo-bakery")).tasks.length).toBe(0);
    await p.close();
  }, 240_000);

  it("two services on one host never run one step twice", async () => {
    const { p, t } = await twoClients();
    const rec = memoryRecords();
    const one = () => createService({ host: pilotHost(p), records: rec,
      jobs: fakeJobs().ports });
    const [a, b] = [one(), one()];
    let held1 = 0;
    for (let i = 0; i < 15; i += 1) {
      const [x, y] = await Promise.all([a.tick(), b.tick()]);
      held1 += [...x.waiting, ...y.waiting].filter((w) =>
        w.why.includes("another process")).length;
      if (x.ran + y.ran === 0) break;
    }
    expect(t.w.twice).toEqual([]);
    expect(held1).toBeGreaterThan(0);
    for (const c of CLIENTS) {
      const h = await held(p, c);
      // 5dq: what the brief leaves out is one row for our team, which
      // is no step and never runs
      const l = await p.ports.store.list(c, "task", (x) =>
        x.todo.includes("fault of our checklist"));
      const gaps = l.ok ? l.records.map((r) => r.record.id) : [];
      expect(gaps.length).toBe(1);
      const steps = h.tasks.filter((x) => !gaps.includes(x.split(" ")[0]!));
      expect(h.runs).toBe(steps.length);
      // 4qp: no step waits on a person of ours; a release goes to its
      // seat, so every task ends done
      expect(steps.filter((x) => !x.endsWith(" done"))).toEqual([]);
    }
    const beats = await rec.list("heartbeat");
    expect(beats.length).toBe(2);
    await p.close();
  }, 240_000);
});
