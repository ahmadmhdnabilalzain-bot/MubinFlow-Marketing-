// Whatever step of whatever order gives up, nobody is asked (4qp): the
// stop is recorded and mailed to operations once, the step rests and is
// tried again by itself, and the client is told the truth.
import { describe, expect, it, vi } from "vitest";
import { JOBS } from "../src/jobs-table";
import { AUTO_STEPS, HELD_STEPS } from "../src/order-steps";
import { recordStop, recordStops } from "../src/stops";
import { queuedMessages } from "../src/client-messages";
import { orderJobs } from "../src/website-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import type { JobPorts, OrderState, WebsiteOrderPorts }
  from "../src/types";

function rig(state: () => OrderState, run: () => boolean,
  judge?: boolean) {
  let t = Date.parse("2026-12-07T04:00:00Z");
  const notified: unknown[] = [];
  const mailed: { id: string; text: string }[] = [];
  const fail = async () => (run() ? { ok: true as const }
    : { ok: false as const, code: "failed" as const, message: "boom" });
  const ports: WebsiteOrderPorts = { orders: async () => ["o1"],
    state: async () => state(), maySpend: async () => ({ ok: true }),
    run: fail, ...(judge ? { judge: fail } : {}) };
  const records = memoryRecords();
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { websiteOrders: ports, tellOperations: async (a) => {
      mailed.push(a);
    } } as JobPorts,
    host: { run: {}, ports: { notify: { put: async (_c: string,
      n: { to: { kind: string }; refersTo: string[] }) => {
      if (n.to.kind === "operator") notified.push(n);
      return { ok: true };
    } }, store: { get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }),
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const ticks = async (n: number) => {
    for (let i = 0; i < n; i++) {
      const at = new Date(t).toISOString();
      await recordStops(e, "demo", await orderJobs(e, row, "demo", at,
        "Asia/Dubai"), at);
      t += 24 * 3_600_000;
    }
  };
  const said = async () => (await queuedMessages(records))
    .filter((m) => m.kind === "delay").map((m) => m.en);
  const answers = (what: string) => {
    (e as unknown as { ports: JobPorts }).ports.clientAnswered =
      async () => what;
  };
  return { e, ticks, notified, mailed, records, said, answers };
}

describe("a step that gives up", () => {
  it.each(Object.keys(AUTO_STEPS))("%s", async (step) => {
    const r = rig(() => ({ step }), () => false);
    await r.ticks(6);
    expect(r.notified).toEqual([]);
    expect(r.mailed.map((m) => m.id))
      .toEqual([`stop/demo/website-order:o1/o1:${step}`]);
    expect(await r.records.get("gave-up-told",
      `demo/website-order:o1/o1:${step}`)).toMatchObject(
      { order: "o1", step, why: "boom" });
  });

  it("is tried again after its rest, and runs on when it works",
    async () => {
      let ran = 0;
      let works = false;
      const r = rig(() => ({ step: "build-match" }), () => {
        ran += 1;
        return works;
      });
      await r.ticks(3);
      expect(ran).toBe(3);
      await r.ticks(2);
      expect(ran).toBe(5);
      works = true;
      await r.ticks(1);
      expect(ran).toBeGreaterThan(5);
      expect(await r.records.get("job-state", "demo/website-order:o1"))
        .toMatchObject({ state: "done", failures: 0 });
    });

  it("tells the delay, that we still try, then that it is with us",
    async () => {
      const r = rig(() => ({ step: "build-match" }), () => false);
      await r.ticks(8);
      const said = await r.said();
      // days apart: three lines for the hold, each once, no time named
      expect(said).toHaveLength(3);
      expect(said[0]).toMatch(/write to you tomorrow at the latest/);
      expect(said[1]).toMatch(/not been able to finish/);
      expect(said[2]).toMatch(/holding your.*do not need to do anything\.$/);
    });

  it.each([...HELD_STEPS])("%s: the judge that gives up", async (step) => {
    const r = rig(() => ({ step, of: "website-design", round: 1 }),
      () => false, true);
    await r.ticks(6);
    expect(r.notified).toEqual([]);
    expect(r.mailed).toHaveLength(1);
    expect(r.mailed[0]!.text).toContain("judge:website-design:1");
  });

  it("a newer build is a new slot: tried at once and recorded again",
    async () => {
      let round = 1;
      let ran = 0;
      const r = rig(() => ({ step: "build-match", round }), () => {
        ran += 1;
        return false;
      });
      await r.ticks(3);
      expect(ran).toBe(3);
      round = 2;
      await r.ticks(3);
      expect(ran).toBe(6);
      expect(r.mailed.map((m) => m.id.split(":").slice(-2).join(":")))
        .toEqual(["build-match:1", "build-match:2"]);
    });

  it.each(JOBS.filter((j) => j.every === "order").map((j) => j.id))(
    "%s: any order kind's job", async (id) => {
      const r = rig(() => ({ step: "done", done: true }), () => true);
      const mailed: string[] = [];
      const e = { records: r.records, ports: { tellOperations: async (
        a: { text: string }) => { mailed.push(a.text); } } } as never;
      const ran = [{ job: `${id}:O-7`, slot: "Make", why: "no",
        state: "gave-up" as const }];
      await recordStops(e, "demo", ran, "2026-12-22T00:00:00Z");
      await recordStops(e, "demo", ran, "2026-12-23T00:00:00Z");
      expect(mailed).toHaveLength(1);
      expect(mailed[0]).toMatch(/O-7, step Make: no.*nothing waits/);
    });
});

describe("a paid step still failing after a week", () => {
  const counted = (step: string) => {
    let ran = 0;
    const r = rig(() => ({ step }), () => { ran += 1; return false; });
    return { ...r, ran: () => ran };
  };

  it("waits, at no cost, until the client answers", async () => {
    const r = counted("website-visuals");
    await r.ticks(40);
    expect(r.ran()).toBe(6);
    r.answers("answer-1");
    await r.ticks(8);
    expect(r.ran()).toBe(7);
    await r.ticks(30);
    expect(r.ran()).toBe(7);
  });

  it("waits, at no cost, until new code runs", async () => {
    const r = counted("website-visuals");
    await r.ticks(40);
    vi.stubEnv("MARKETING_VERSION", "v2");
    await r.ticks(8);
    vi.unstubAllEnvs();
    expect(r.ran()).toBe(7);
  });

  it("is still tried weekly when it costs nothing", async () => {
    // no step of the flow is free today: one outside the paid list
    const r = counted("unpaid-read");
    await r.ticks(40);
    expect(r.ran()).toBeGreaterThan(8);
  });
});

describe("after the senior seat's second read (4er)", () => {
  const stop = async (why: string) => {
    const r = rig(() => ({}) as OrderState, () => false);
    await recordStop(r.e, "demo", "k", { order: "o1", step: "website-copy",
      why, at: "2026-12-07T04:00:00Z" });
    return r;
  };
  it("a second stop is an alarm to the owner", async () => {
    const r = await stop("make-second-stop: managing-director returned it");
    expect(r.mailed.map((m) => (m as { subject?: string }).subject))
      .toEqual(["ALARM, second stop: o1 website-copy"]);
    expect(r.mailed[0]!.text).toContain("Nothing has been sent");
  });
  it("a question only the client can answer reaches them", async () => {
    const q = { en: "Which day are you closed?", ar: "في أي يوم تغلقون؟" };
    const r = await stop(`make-asks-client: ${JSON.stringify(q)}`);
    expect((await queuedMessages(r.records)).filter((m) =>
      m.kind === "question").map((m) => [m.en, m.ar]))
      .toEqual([[q.en, q.ar]]);
  });
});
