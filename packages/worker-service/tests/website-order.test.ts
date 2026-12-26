import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { orderJobs, orderNow } from "../src/website-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { plainProblems, queuedMessages } from "../src/client-messages";
import type {
  JobPorts, OrderState, WebsiteOrderPorts,
} from "../src/types";

const gulf = (d: string, h: number) => new Date(Date.parse(
  `${d}T00:00:00Z`) + (h - 4) * 3_600_000).toISOString();

/** An order walking a fixed ladder; the client's steps wait for it. */
function stubOrder(ladder: string[], opts: { spend?: boolean;
  fail?: string } = {}) {
  let i = 0;
  const ran: string[] = [];
  const ports: WebsiteOrderPorts = {
    orders: async () => ["o1"],
    state: async (): Promise<OrderState> => i >= ladder.length
      ? { step: "done", done: true }
      : { step: ladder[i]!, ahead: ladder.slice(i + 1) },
    maySpend: async () => opts.spend === false
      ? { ok: false, reason: "unpaid" } : { ok: true },
    run: async (_c, _o, step) => {
      ran.push(step);
      if (step === opts.fail) return { ok: false, code: "failed",
        message: "boom" };
      i++; return { ok: true };
    },
  };
  return { ports, ran, client: () => { i++; }, at: () => i };
}

/** The job over stand-in seams: no pilot, no clock but the test's. */
function rig(order: ReturnType<typeof stubOrder>,
  more: Partial<JobPorts> = {}) {
  let t = Date.parse(gulf("2026-12-07", 8));
  const notified: unknown[] = [];
  const rec = memoryRecords();
  const e = { records: rec, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { websiteOrders: order.ports, ...more } as JobPorts,
    host: { run: {}, ports: {
      notify: { put: async (_c: string, n: unknown) => {
        notified.push(n); return { ok: true }; } },
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const s = { tick: () => orderJobs(e, row, "demo-bakery",
    new Date(t).toISOString(), "Asia/Dubai") };
  const c = { hours: (h: number) => { t += h * 3_600_000; } };
  return { s, rec, c, notified, e, row, env: e,
    p: { close: async () => {} } };
}

const LADDER = ["council-record", "website-concept", "concept-preview",
  "pick", "website-design", "website-build", "approve"];

describe("the website order job", () => {
  it("a picked order goes through the automatic steps by itself",
    async () => {
      const o = stubOrder(LADDER.slice(3));
      const { s, p, rec, notified } = rig(o);
      await s.tick();
      expect(o.ran).toEqual([]);
      o.client();
      await s.tick();
      expect(o.ran).toEqual(["website-design", "website-build"]);
      const r = await rec.get<{ step: string }>("website-order",
        "demo-bakery/o1");
      expect(r?.step).toBe("approve");
      await p.close();
    });

  it("a step that asks the client waits on the client, not an operator",
    async () => {
      const o = stubOrder(LADDER.slice(2));
      const { s, p, rec, notified } = rig(o);
      await s.tick();
      expect(o.ran).toEqual(["concept-preview"]);
      const m = await queuedMessages(rec, "demo-bakery");
      const ask = m.find((x) => x.key === "order/o1/pick");
      expect(ask?.en).toContain("Your turn");
      expect(ask?.ar.length).toBeGreaterThan(10);
      expect(notified.filter((n) => (n as { to: { kind: string } }).to
        .kind === "operator")).toEqual([]);
      await p.close();
    });

  it("every message is plain: no id, rule number or jargon", async () => {
    const o = stubOrder(LADDER, { spend: false });
    const { s, p, rec, notified } = rig(o);
    await s.tick();
    const m = await queuedMessages(rec, "demo-bakery");
    expect(m.length).toBeGreaterThan(0);
    for (const x of m) {
      expect(plainProblems(x.en)).toEqual([]);
      expect(plainProblems(x.ar)).toEqual([]);
    }
    expect(plainProblems("order 1234 under rule 4lc")).not.toEqual([]);
    await p.close();
  });

  it("a paid step the spend rule holds asks the client to pay",
    async () => {
      const o = stubOrder(["website-design"], { spend: false });
      const { s, p, rec, notified } = rig(o);
      await s.tick();
      expect(o.ran).toEqual([]);
      const m = await queuedMessages(rec, "demo-bakery");
      expect(m.some((x) => x.key.includes("/payment/"))).toBe(true);
      await p.close();
    });

  it("a pre-make refusal holds the step and asks the client nothing",
    async () => {
      const o = stubOrder(["website-design"]);
      o.ports.maySpend = async () => ({ ok: false,
        reason: "premake: 4tr: visual making is paused" });
      const { s, p, rec } = rig(o);
      await s.tick();
      expect(o.ran).toEqual([]);
      const m = await queuedMessages(rec, "demo-bakery");
      expect(m.some((x) => x.key.includes("/payment/"))).toBe(false);
      await p.close();
    });

  it("a read-back or question hold never asks a paid client to pay",
    async () => {
      const o = stubOrder(["concept-cards"]);
      o.ports.maySpend = async () => ({ ok: false, reason:
        "held-by-read-back: no read-back of the signed brief is made" });
      const { s, p, rec } = rig(o);
      await s.tick();
      const m = await queuedMessages(rec, "demo-bakery");
      expect(o.ran).toEqual([]);
      expect(m.some((x) => x.key.includes("/payment/"))).toBe(false);
      await p.close();
    });

  it("queues one message per stage change, with the minutes to expect",
    async () => {
      const o = stubOrder(LADDER.slice(0, 4));
      const { s, p, rec, notified } = rig(o);
      await s.tick();
      await s.tick();
      const keys = (await queuedMessages(rec, "demo-bakery"))
        .map((x) => x.key).filter((k) => k.startsWith("order/"));
      expect(new Set(keys).size).toBe(keys.length);
      expect(keys).toContain("order/o1/website-concept");
      const first = (await queuedMessages(rec, "demo-bakery")).find((x) =>
        x.key === "order/o1/council-record");
      expect(first?.en).toMatch(/in about \d+ minutes?/);
      expect(first?.en).not.toMatch(/\d{4}-\d{2}-\d{2}|\bdays?\b/);
      await p.close();
    });

  it("4rg: the order job sends no reminder and parks nothing; the "
    + "scheduler owns both", async () => {
    const o = stubOrder(["pick", "website-design"]);
    const { s, p, rec, c } = rig(o);
    const kinds = async () => (await queuedMessages(rec, "demo-bakery"))
      .map((x) => x.kind);
    await s.tick();
    c.hours(24 * 20); await s.tick(); await s.tick();
    expect(await kinds()).toEqual(["stage"]);
    o.client();
    await s.tick();
    expect(o.ran).toEqual(["website-design"]);
    await p.close();
  });

  it("4rg: a closed order's flow runs no further step", async () => {
    const o = stubOrder(["pick", "website-design"]);
    const { s, p, rec } = rig(o);
    await s.tick();
    const r = await rec.get<Record<string, unknown>>("website-order",
      "demo-bakery/o1");
    await rec.put("website-order", "demo-bakery/o1",
      { ...r, closed: true });
    o.client();
    await s.tick(); await s.tick();
    expect(o.ran).toEqual([]);
    await p.close();
  });

  it("a step that keeps failing goes to triage and the client is told",
    async () => {
      const o = stubOrder(["website-design"], { fail: "website-design" });
      const { s, p, rec, c, notified } = rig(o);
      for (let n = 0; n < 4; n++) { await s.tick(); c.hours(5); }
      const t = await rec.list("triage");
      expect(t.length).toBe(1);
      const d = (await queuedMessages(rec, "demo-bakery")).filter((x) =>
        x.kind === "delay");
      // the delay with its time, then, after the retry that failed too,
      // that we still try: never a third
      expect(d.map((x) => x.en)).toEqual([
        expect.stringContaining("delay"),
        expect.stringContaining("try again on our own")]);
      expect(notified.filter((n) => (n as { to: { kind: string } }).to
        .kind === "operator")).toEqual([]);
      await p.close();
    });

  it("triage tries an alternative route once and still tells the client",
    async () => {
      const o = stubOrder(["website-design"], { fail: "website-design" });
      const asked: string[] = [];
      const { s, p, rec, c } = rig(o, { alternativeRoute:
        async (_c, job) => { asked.push(job); return { ok: true }; } });
      for (let n = 0; n < 4; n++) { await s.tick(); c.hours(5); }
      expect(asked.length).toBe(1);
      const t = await rec.list<{ alternative: string }>("triage");
      expect(t[0]!.value.alternative).toBe("recovered");
      expect((await queuedMessages(rec, "demo-bakery")).some((x) =>
        x.kind === "delay")).toBe(true);
      await p.close();
    });

  it("4rp: a verified payment starts the concept run at once, with no "
    + "tick between", async () => {
    const o = stubOrder(["payment", ...LADDER.slice(0, 3), "pick"]);
    const { s, p } = rig(o);
    await s.tick();
    expect(o.ran).toEqual([]); // waits on payment: nothing runs
    o.client(); // the verified event
    const r = rig(o);
    await orderNow(r.env, r.row, "demo-bakery", "o1",
      new Date().toISOString(), "Asia/Dubai");
    expect(o.ran).toEqual(["council-record", "website-concept",
      "concept-preview"]);
    await p.close();
  });

  it("4xm: the record keeps what follows, for the build bar", async () => {
    const o = stubOrder(["website-visuals", "website-build", "approve"]);
    const { s: j, p, rec } = rig(o);
    // the stub's `ahead` is the flow's own count: no motion step
    await j.tick();
    const r = await rec.get<{ ahead?: string[] }>("website-order",
      "demo-bakery/o1");
    expect(r?.ahead).toEqual([]);
    expect(o.ran).toEqual(["website-visuals", "website-build"]);
    await p.close();
  });

  it("an order held for our missing tool is told as waiting, never as "
    + "started, and is taken up within a minute of the tool", async () => {
    const o = stubOrder(["website-design"]);
    let there = false;
    o.ports.maySpend = async () => there ? { ok: true } : { ok: false,
      reason: "missing-tool: this host lacks camel; website orders wait" };
    const { s, rec, c } = rig(o);
    await s.tick();
    const said = async () => (await queuedMessages(rec, "demo-bakery"))
      .map((x) => x.en).join("\n");
    // never the words of a started step
    expect(await said()).not.toMatch(/now working on/i);
    expect(await said()).toMatch(/not under way yet/i);
    there = true;
    c.hours(1 / 60);
    await s.tick();
    expect(o.ran).toEqual(["website-design"]);
    expect(await said()).toMatch(/now working on/i);
  });

  it("an unpaid step is never told as started", async () => {
    const o = stubOrder(["website-design"], { spend: false });
    const { s, rec } = rig(o);
    await s.tick();
    expect((await queuedMessages(rec, "demo-bakery")).map((x) => x.en)
      .join()).not.toMatch(/working on/i);
  });
});
