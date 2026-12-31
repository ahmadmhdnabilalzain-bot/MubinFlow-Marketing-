// Rows on the real loop: an end that cannot be written, a pass that
// cannot read, a half of the background that starts again, and a stopped
// order start that the clock takes forward.
import { marketingFixture } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { JOBS } from "../../worker-service/src/jobs-table";
import { SERVICE_DEFAULTS } from "../../worker-service/src/settings";
import { orderJobs } from "../../worker-service/src/website-order";
import { serveBackground } from "../src";
import { pgRecords } from "../src/kv";
import { serviceHost, serviceJobs } from "../src/service-host";
import { unitStopped } from "../src/stopped";
import { serveWorker } from "../src/worker";
import {
  C, doorsHost, drive, openRows, rowOf, unitStates, type H,
} from "./doors-kit";
import type { Hand } from "./kit";

const clock = (h: H) => h.time.ms as Hand;
const sleep = (ms: number) => new Promise((f) => setTimeout(f, ms));

/** The loop, its clock moved on by less than a lease at each turn. */
async function until(h: H, holds: () => Promise<boolean>) {
  for (let i = 0; i < 300; i++) {
    if (await holds()) return;
    clock(h).set(h.time.ms() + 30_000);
    await sleep(100);
  }
  throw new Error("it never came to hold");
}

const answering = (h: H) => {
  h.ports.connector.read = (async (_c: string, i: { to: string }) => ({
    ok: true, answer: { asData: true, platform: "instagram",
      data: { days: [{ day: i.to, figures: { reach: 5 } }] } } })) as never;
};

describe("an end that cannot be written", () => {
  it("has its own row, and closes with the work's when written",
    async () => {
      const h = await doorsHost();
      answering(h);
      await unitStopped(h)({ client: C, kind: "daily-read", payload:
        { platform: "instagram", day: "2026-12-01" } }, "away");
      await h.db.exec("create function no_end() returns trigger as $$ "
        + "begin raise exception 'disk full'; end $$ language plpgsql; "
        + "create trigger no_end before update on queue_units for each "
        + "row when (new.state = 'done' and new.kind = 'daily-read') "
        + "execute function no_end();");
      await serviceJobs(h).readDay!(C, "instagram", "2026-12-01");
      const stop = new AbortController();
      const run = serveWorker(h, stop.signal,
        { wiring: { steps: [] } as never });
      await until(h, async () => (await openRows(h)).length === 2);
      const [work, unwritten] = await openRows(h);
      expect(work).toBe("daily-read-instagram");
      expect(unwritten).toMatch(/^unwritten-u-/);
      await h.db.exec("drop trigger no_end on queue_units");
      await until(h, async () => (await openRows(h)).length === 0);
      stop.abort();
      await run;
      expect(await unitStates(h, "daily-read")).toEqual(["done"]);
    });
});

describe("a pass that cannot read the actions", () => {
  it("is tried again, has a row, and a good pass closes it", async () => {
    const h = await doorsHost();
    const w = await h.ports.store.create(C, "action", {
      ...marketingFixture("action"), client: C, state: "done",
      attempts: 1 } as never);
    expect(w.ok).toBe(true);
    const list = h.ports.store.list;
    h.ports.store.list = (async (c: string, col: never, f?: never) =>
      col === "action" ? { ok: false, code: "unavailable", message: "down" }
        : list.call(h.ports.store, c as never, col, f)) as never;
    const pass = () => serviceHost(h).runDue!();
    await drive(h, pass);
    // the service raises a pass of its own beside the test's
    expect(new Set(await unitStates(h, "due-action")))
      .toEqual(new Set(["failed"]));
    expect(await openRows(h)).toEqual(["due-action"]);
    h.ports.store.list = list;
    // with nothing due, a client is asked in an hour's first minute
    clock(h).set((Math.floor(h.time.ms() / 3_600_000) + 2) * 3_600_000);
    await drive(h, pass);
    expect(await openRows(h)).toEqual([]);
  });
});

describe("a pass whose facts cannot be read", () => {
  it("is asked again, never counted as done", async () => {
    const h = await doorsHost();
    const w = await h.ports.store.create(C, "action", {
      ...marketingFixture("action"), client: C } as never);
    expect(w.ok).toBe(true);
    const got = await h.queue.handlers["due-action"]!.run(
      { id: "u", client: C, kind: "due-action", payload: null } as never,
      {} as never);
    expect(got).toMatchObject({ ok: false, retryable: true,
      cause: expect.stringMatching(/unreadable|unavailable/) });
  });
});

describe("a half of the background", () => {
  it("has a row when it stops, cleared when it starts again",
    async () => {
      const h = await doorsHost();
      const start = async (watch?: () => never) => {
        const stop = new AbortController();
        const run = serveBackground(h, stop.signal, { id: "x",
          wiring: { env: {} }, env: { MARKETING_RUNNER: "off" },
          ...(watch ? { seats: { watch } as never } : {}) });
        await sleep(400);
        stop.abort();
        await run;
      };
      await start(() => { throw new Error("the queue is gone"); });
      expect((await rowOf(h, "worker-stopped", "host"))?.status)
        .toBe("open");
      await start();
      expect((await rowOf(h, "worker-stopped", "host"))?.status)
        .toBe("cleared");
    });
});

type Order = { step: string; done?: true; pay?: false; fail?: true;
  /** Where the order stands once the step has run. */
  after?: string };

/** The website order's clock over the host's own records. */
async function tick(h: H, o: Order) {
  let done = false;
  const ports = { orders: async () => ["o1"],
    state: async () => done ? { step: o.after ?? "pick" }
      : { step: o.step, ...(o.done ? { done: true } : {}) },
    maySpend: async () => o.pay === false || (done && o.after)
      ? { ok: false, reason: "unpaid" } : { ok: true },
    run: async () => {
      if (o.fail) return { ok: false, code: "failed", message: "boom" };
      done = true;
      return { ok: true };
    } };
  const store = { get: async () => ({ ok: false }),
    list: async () => ({ ok: true, records: [] }),
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) };
  const e = { records: pgRecords(h.db, h.time.iso), owner: "t",
    settings: SERVICE_DEFAULTS, ports: { websiteOrders: ports },
    host: { run: {}, ports: { store,
      notify: { put: async () => ({ ok: true }) } } } } as never;
  await orderJobs(e, JOBS.find((j) => j.id === "website-order")!, C,
    h.time.iso(), "Asia/Dubai");
}

describe("an order whose start stopped", () => {
  const stopped = async () => {
    const h = await doorsHost();
    await unitStopped(h)({ client: C, kind: "website-order-start",
      payload: { order: "o1" } }, "boom");
    return h;
  };
  const NAME = "website-order-start-o1";
  it.each([["waits for the client", { step: "pick" }],
    ["is finished", { step: "done", done: true as const }],
    ["ran a step", { step: "website-build" }],
    ["ran a step, the next one held",
      { step: "website-build", after: "website-design" }]])(
    "closes once the clock finds it %s", async (_n, o) => {
      const h = await stopped();
      await tick(h, o as Order);
      expect(await openRows(h)).toEqual([]);
    });
  it("stays open while a step of ours does not run", async () => {
    const h = await stopped();
    await tick(h, { step: "website-build", fail: true });
    expect(await openRows(h)).toEqual([NAME]);
  });
});
