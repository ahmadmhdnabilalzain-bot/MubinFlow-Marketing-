// Whatever step of whatever order gives up, our team is told once, with
// the order, the step and why; a build that changes starts again.
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { AUTO_STEPS, HELD_STEPS } from "../src/order-steps";
import { tellGaveUps } from "../src/gave-up";
import { orderJobs } from "../src/website-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import type { JobPorts, OrderState, WebsiteOrderPorts }
  from "../src/types";

function rig(state: () => OrderState, run: () => boolean,
  judge?: boolean) {
  let t = Date.parse("2026-12-07T04:00:00Z");
  const notified: { refersTo: string[] }[] = [];
  const fail = async () => (run() ? { ok: true as const }
    : { ok: false as const, code: "failed" as const, message: "boom" });
  const ports: WebsiteOrderPorts = { orders: async () => ["o1"],
    state: async () => state(), maySpend: async () => ({ ok: true }),
    run: fail, ...(judge ? { judge: fail } : {}) };
  const records = memoryRecords();
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { websiteOrders: ports } as JobPorts,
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
      await tellGaveUps(e, "demo", await orderJobs(e, row, "demo", at,
        "Asia/Dubai"), at);
      t += 24 * 3_600_000;
    }
  };
  return { ticks, notified, records };
}
const told = (step: string) => [{ to: { kind: "operator" },
  kind: "to-read", refersTo: ["step-gave-up", "o1", step] }];

describe("a step that gives up is told to our team", () => {
  it.each(Object.keys(AUTO_STEPS))("%s", async (step) => {
    const r = rig(() => ({ step }), () => false);
    await r.ticks(6);
    expect(r.notified).toEqual(told(step));
    expect(await r.records.get("gave-up-told",
      `demo/website-order:o1/o1:${step}`)).toMatchObject(
      { order: "o1", step, why: "boom" });
  });

  it.each([...HELD_STEPS])("%s: the judge that gives up", async (step) => {
    const r = rig(() => ({ step, of: "website-design", round: 1 }),
      () => false, true);
    await r.ticks(6);
    expect(r.notified).toEqual(told("judge:website-design:1"));
  });

  it("a newer build is a new slot: tried again and told again",
    async () => {
      let round = 1;
      let ran = 0;
      const r = rig(() => ({ step: "build-match", round }), () => {
        ran += 1;
        return false;
      });
      await r.ticks(5);
      expect(ran).toBe(3);
      round = 2;
      await r.ticks(5);
      expect(ran).toBe(6);
      expect(r.notified.map((n) => n.refersTo.at(-1)))
        .toEqual(["build-match:1", "build-match:2"]);
    });

  it.each(JOBS.filter((j) => j.every === "order").map((j) => j.id))(
    "%s: any order kind's job", async (id) => {
      const r = rig(() => ({ step: "done", done: true }), () => true);
      const e = { records: r.records, host: { ports: { notify: {
        put: async (_c: string, n: unknown) => {
          r.notified.push(n as never);
        } } } } } as never;
      const ran = [{ job: `${id}:O-7`, slot: "Make", why: "no",
        state: "gave-up" as const }];
      await tellGaveUps(e, "demo", ran, "2026-12-22T00:00:00Z");
      await tellGaveUps(e, "demo", ran, "2026-12-23T00:00:00Z");
      expect(r.notified).toEqual([{ to: { kind: "operator" },
        kind: "to-read", refersTo: ["step-gave-up", "o-7", "make"] }]);
    });
});
