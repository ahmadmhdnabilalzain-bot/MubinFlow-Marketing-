import { describe, expect, it } from "vitest";
import { runJobs } from "../src/jobs";
import { logoOrderPorts, type LogoEvents, type LogoMakers }
  from "../src/logo-ports";
import type { LogoEvent } from "../src/logo-order";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import { createService } from "../src/service";
import type { JobPorts, WebsiteOrderPorts } from "../src/types";

const AT = "2026-12-21T08:00:00Z";
const host = { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
  store: { get: async () => ({ ok: false }),
    list: async () => ({ ok: true, records: [] }),
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) } } };

const env = (ports: Partial<JobPorts>) => ({ records: memoryRecords(),
  settings: SERVICE_DEFAULTS, owner: "t", host,
  ports: { platforms: async () => [], posts: async () => [],
    ...ports } as JobPorts }) as never;

const website = (o: Partial<WebsiteOrderPorts>): WebsiteOrderPorts => ({
  orders: async () => ["w1", "w2"],
  state: async () => ({ step: "pick" }),
  maySpend: async () => ({ ok: true }),
  run: async () => ({ ok: true }), ...o });

function logo() {
  const events: LogoEvent[] = [{ kind: "intake" },
    { kind: "brief-confirmed" }, { kind: "paid" }];
  const ran: string[] = [];
  const ev: LogoEvents = { orders: async () => ["L1"],
    list: async () => [...events],
    add: async (_c, _o, e) => { events.push(e); } };
  const ok = async () => { ran.push("made"); return { ok: true as const }; };
  const m: LogoMakers = { brief: ok, routes: ok, adjust: ok, revise: ok,
    fix: ok,
    kit: ok, gates: ok, approve: ok, deliver: ok,
    maySpend: async () => ({ ok: true }) };
  return { ran, ports: logoOrderPorts(ev, m, () => AT) };
}

describe("one failing piece of work never stops the rest", () => {
  it("another kind of order still runs when one kind's list fails",
    async () => {
      const l = logo();
      const out = await runJobs(env({ logoOrders: l.ports,
        websiteOrders: website({ orders: async () => {
          throw new Error("down"); } }) }), "cafe", AT);
      // the brief, then the designs: their one yes approved it (5dw)
      expect(l.ran).toEqual(["made", "made"]);
      expect(out.find((j) => j.job === "website-order")).toMatchObject({
        state: "retrying", why: "down" });
    });

  it("the client's next order still runs when one order cannot be read",
    async () => {
      const out = await runJobs(env({ websiteOrders: website({
        state: async (_c, o) => { if (o === "w1") throw new Error("bad");
          return { step: "pick" }; } }) }), "cafe", AT);
      expect(out.map((j) => [j.job, j.state])).toEqual(expect
        .arrayContaining([["website-order:w1", "retrying"],
          ["website-order:w2", "waiting-client"]]));
    });
});

describe("the service rests between ticks", () => {
  it("does not spin while orders only wait for their client", async () => {
    let ticks = 0;
    const report = { tick: 0, clients: 1, ran: 0, walks: 0, silence: [],
      posts: [], pieces: [], waiting: [], jobs: [{ client: "cafe",
        job: "website-order:w1", slot: "pick", state: "waiting-client" }] };
    const stop = new AbortController();
    const s = createService({ records: memoryRecords(), jobs: {} as never,
      host: { ports: { store: {}, clock: {} }, run: {} } as never,
      single: async () => { ticks += 1;
        if (ticks > 3) stop.abort();
        return report as never; } });
    setTimeout(() => stop.abort(), 100);
    await s.run(stop.signal);
    expect(ticks).toBe(1);
  });
});
