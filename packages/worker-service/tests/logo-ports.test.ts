import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { logoJobs, logoOrderPorts, type LogoMakers, type LogoEvents }
  from "../src/logo-ports";
import { logoState, type LogoEvent } from "../src/logo-order";
import { logoOrderWatch } from "../src/logo-watch";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { logoAct } from "../src/logo-acts";
import { queuedMessages } from "../src/client-messages";
import type { JobPorts } from "../src/types";

const T0 = Date.parse("2026-12-20T06:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString();

function rig(start: LogoEvent[], o: {
  spend?: boolean; fail?: string; noBrief?: boolean } = {}) {
  let now = T0;
  const events = [...start];
  const ran: string[] = [];
  const ev: LogoEvents = { orders: async () => ["L1"],
    list: async () => [...events],
    add: async (_c, _o, e) => { events.push(e); } };
  const ok = (step: string) => async () => {
    ran.push(step);
    return step === o.fail ? { ok: false as const, code: "failed" as const,
      message: "boom" } : { ok: true as const };
  };
  const m: LogoMakers = { brief: async () => { ran.push("brief");
    return { ok: true as const, brief: "A bakery.", reviewer: "am" }; },
    routes: ok("routes"), adjust: ok("adjust"),
    revise: ok("revise"), fix: ok("fix"), kit: ok("kit"),
    gates: ok("kit-gates"), approve: ok("approval"),
    deliver: ok("delivery"),
    maySpend: async () => o.spend === false ? { ok: false,
      reason: "unpaid" } : { ok: true } };
  if (o.noBrief) delete (m as Partial<LogoMakers>).brief;
  const records = memoryRecords();
  const ports = logoOrderPorts(ev, m, () => iso(now));
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { logoOrders: ports } as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "logo-order")!;
  return { events, ran, records, ev,
    tick: () => logoJobs(e, row, "cafe", iso(now), "Asia/Dubai"),
    hours: (h: number) => { now += h * 3_600_000; } };
}
const paid: LogoEvent[] = [{ kind: "intake" }, { kind: "brief-confirmed" },
  { kind: "paid" }];
/** Paid, with the brief written and confirmed. */
const signed: LogoEvent[] = [...paid,
  { kind: "brief-written", text: "A bakery.", by: "am", at: iso(T0) },
  { kind: "brief-approved", said: "yes", at: iso(T0) }];
const five = (): LogoEvent => ({ kind: "routes", set: 1, routes: 5,
  at: iso(T0) });

describe("the logo order job", () => {
  it("is a job of the table, taken by the order job", () => {
    expect(JOBS.some((j) => j.id === "logo-order" && j.every === "order"))
      .toBe(true);
  });
  it("makes the routes once the brief is signed, then waits for the pick",
    async () => {
      const r = rig(signed);
      const out = await r.tick();
      expect(r.ran).toEqual(["routes"]);
      expect(out.at(-1)?.state).toBe("waiting-client");
      expect(logoState(r.events, iso(T0)).step).toBe("pick");
    });
  it("makes nothing before payment, and holds a paid step the spend rule "
    + "refuses", async () => {
    const a = rig([{ kind: "intake" }, { kind: "brief-confirmed" }]);
    await a.tick();
    expect(a.ran).toEqual([]);
    const b = rig(paid, { spend: false });
    await b.tick();
    expect(b.ran).toEqual([]);
  });
  it("after the pick is locked, runs kit, gates and approval, then waits "
    + "for the client's review", async () => {
    const r = rig([...paid, five(), { kind: "picked", concept: "c1",
      at: iso(T0 - 600_000) }]);
    await r.tick();
    expect(r.ran).toEqual(["kit", "kit-gates", "approval"]);
    expect(logoState(r.events, iso(T0)).step).toBe("review");
  });
  it("makes one more set of five when the client asks, not a third",
    async () => {
      const r = rig([...paid, five()]);
      await r.tick();
      expect(r.ran).toEqual([]);
      r.events.push({ kind: "more-asked", at: iso(T0) });
      await r.tick();
      expect(r.ran).toEqual(["routes"]);
      expect(r.events.filter((e) => e.kind === "routes")).toHaveLength(2);
      r.events.push({ kind: "more-asked", at: iso(T0) });
      await r.tick();
      expect(r.ran).toEqual(["routes"]);
    });
  it("starts no work inside the five minutes of the pick", async () => {
    const r = rig([...paid, five(), { kind: "picked", concept: "c1",
      at: iso(T0 - 60_000) }]);
    await r.tick();
    expect(r.ran).toEqual([]);
  });
  it("delivers once the client accepts, then the order is done",
    async () => {
      const r = rig([...paid, five(), { kind: "picked", concept: "c1",
        at: iso(T0 - 600_000) }, { kind: "kit", languages: ["en", "ar"] },
      { kind: "kit-gates" }, { kind: "approved" },
      { kind: "accepted", at: iso(T0) }]);
      await r.tick();
      expect(r.ran).toEqual(["delivery"]);
      await r.tick();
      expect(r.ran).toEqual(["delivery"]);
    });
  it("a maker that fails stops the order at that step", async () => {
    const r = rig([...paid, five(), { kind: "picked", concept: "c1",
      at: iso(T0 - 600_000) }], { fail: "kit-gates" });
    await r.tick();
    expect(r.ran).toEqual(["kit", "kit-gates"]);
    expect(r.events.some((e) => e.kind === "kit-gates")).toBe(false);
  });
});

describe("what the scheduler reads of a logo order", () => {
  it("says a waiting order owes the client's step, and counts rounds",
    async () => {
      const r = rig([...paid, five(), { kind: "revision-asked",
        matter: "taste", at: iso(T0) }, { kind: "revision-asked",
        matter: "fact", at: iso(T0) }]);
      await r.tick();
      const w = logoOrderWatch(r.ev, r.records, () => iso(T0));
      const f = await w.facts("cafe");
      expect(f).toHaveLength(1);
      expect(f[0]).toMatchObject({ order: "L1", paid: true,
        roundsUsed: 1 });
      await w.close("cafe", "L1", iso(T0));
      expect(await w.facts("cafe")).toEqual([]);
    });
  it("a closed order runs no further step", async () => {
    const r = rig(paid);
    await r.tick();
    const w = logoOrderWatch(r.ev, r.records, () => iso(T0));
    await w.close("cafe", "L1", iso(T0));
    r.events.push({ kind: "picked", concept: "c1", at: iso(T0 - 900_000) });
    r.ran.length = 0;
    await r.tick();
    expect(r.ran).toEqual([]);
  });
});

describe("a fact the intake does not hold", () => {
  const asked: LogoEvent = { kind: "facts-asked", fact: "public phone",
    at: iso(T0) };
  const reply = (r: ReturnType<typeof rig>, text: string) => logoAct(
    { records: r.records, host: { ports: { store: { get: async () =>
      ({ ok: false }) }, notify: { put: async () =>
      ({ ok: true }) } } } } as never, r.ev, "cafe", "L1",
    { kind: "facts", text }, iso(T0));

  it("waits on the client, and the reply sends the order on", async () => {
    const r = rig([...paid, asked]);
    expect(logoState(r.events, iso(T0)).step).toBe("facts");
    await r.tick();
    expect(r.ran).toEqual([]);
    expect(await reply(r, "+971 4 555 0182")).toEqual({ ok: true });
    expect(r.events.at(-1)).toMatchObject({ kind: "facts-given",
      fact: "public phone", text: "+971 4 555 0182" });
    const said = await queuedMessages(r.records, "cafe");
    const noted = said.filter((m) => m.key.includes("facts-noted"));
    expect(noted).toHaveLength(1);
    expect(noted[0]!.en).toContain(
      "your public phone number: “+971 4 555 0182”");
    expect(logoState(r.events, iso(T0)).step).toBe("brief");
    await r.tick();
    expect(r.ran).toEqual(["brief"]);
  });

  it("takes no reply when nothing was asked", async () => {
    const r = rig(paid);
    expect(await reply(r, "hello")).toMatchObject({ ok: false,
      code: "not-asked" });
  });
});

describe("the signed brief comes before any design call", () => {
  it("writes it, waits for the client's own words, then designs",
    async () => {
      const r = rig(paid);
      await r.tick();
      await r.tick();
      expect(r.ran).toEqual(["brief"]);
      expect(logoState(r.events, iso(T0)).step).toBe("brief-approval");
      const env = { records: r.records, host: {} } as never;
      const say = (text: string) => logoAct(env, r.ev, "cafe", "L1",
        { kind: "confirm-brief", text }, iso(T0));
      expect(await say("make it blue")).toMatchObject({ ok: false,
        code: "not-a-yes" });
      await r.tick();
      expect(r.ran).toEqual(["brief"]);
      expect(await say("yes")).toEqual({ ok: true });
      await r.tick();
      expect(r.ran).toEqual(["brief", "routes"]);
    });
});

describe("a host whose makers cannot write the brief", () => {
  it("tells the team once, names the step and never tries it",
    async () => {
      const r = rig(paid, { noBrief: true });
      await r.tick();
      await r.tick();
      expect(r.ran).toEqual([]);
      const matter = await r.records.get<{ status: string;
        reasons: string[] }>("senior-queue", "logo-brief/cafe/L1");
      expect(matter?.status).toBe("open");
      expect(matter?.reasons.join()).toContain("`brief`");
      expect(await r.records.get("job-state", "cafe/logo-order:L1"))
        .toBeUndefined();
    });
});
