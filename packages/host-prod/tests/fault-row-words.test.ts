// A fault's row (not priced, packs not built) is not ended by words: with
// the fault standing it stays to be answered, is sent up and reaches a
// person; mending closes it. Each row is raised by its own raiser.
import {
  marketingRowAtPerson, marketingRowWaits,
} from "@payroll/engine/marketing";
import {
  marketingAnswerAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import {
  escalateAlarms, memoryRecords,
} from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { planHeld } from "../src/plan-held";
import {
  servicesOrRow, servicesRowsOver,
} from "../src/services-held";
import { tellRowsAtPerson } from "../src/team-notice";

const C = CLIENT;
const day = (n: number) =>
  `2026-12-${String(7 + n).padStart(2, "0")}T09:00:00.000Z`;

/** Each row's real raiser, run once as of `at`. */
const RAISERS = {
  // a client set up, with a switch and no cost table
  [`unpriced ${CLIENT}`]: async (store: any, at: string) => {
    const rig = await m2aRig();
    const reads = { ...rig.ports.store,
      list: async (c: string, k: never, f?: never) => k === "cost-table"
        ? { ok: true, records: [] } : rig.ports.store.list(c, k, f),
      create: store.create, get: (c: string, k: never, id: string) =>
        k === "alarm" ? store.get(c, k, id) : k === "switch"
          ? { ok: true } : rig.ports.store.get(c, k, id),
      replace: store.replace };
    const h = { time: { iso: () => at },
      ports: { ...rig.ports, store: reads } };
    await planHeld(h as never, C, "2026-12");
  },
  "services t1": async (store: any, at: string) => {
    const of = servicesOrRow({ ...store, list: async (_c: string,
      k: string, f?: never) => k === "signup-order"
      ? { ok: true, records: [{ record: { state: "paid",
        service: "website", period: { start: "2027-02-01",
          end: "2027-02-01", days: 1 } }, version: 1 }] }
      : store.list(C, k, f) } as never, () => at);
    await of({ id: "t1", client: C, artifact: "copy-deliverable",
      step: "submit", period: "2026-12-20-1d" } as never)
      .catch(() => undefined);
  },
};

describe("words do not end a fault's row", () => {
  it.each(Object.entries(RAISERS))("%s, the fault standing 10 days",
    async (subject, raise) => {
      const store = marketingMemoryStore();
      await store.create(C, "switch", { client: C } as never);
      await raise(store, day(0));
      const row = async () => {
        const got = await store.get(C, "alarm", `talk-held/${subject}`);
        if (!got.ok) throw new Error(got.message);
        return got.record;
      };
      expect(await marketingAnswerAlarm(store, C, "talk-held", subject,
        day(0), "account-manager", { kind: "reason",
          words: "I am looking into it." })).toMatchObject({ ok: true });
      let told = 0;
      const notify = { put: async () => { told += 1;
        return { ok: true }; } } as never;
      const records = memoryRecords();
      for (let d = 1; d <= 10; d += 1) {
        await raise(store, day(d));
        await escalateAlarms({ store, now: async () => day(d) } as never, C);
        await tellRowsAtPerson(records, notify, store, async () => [C],
          day(d));
        const a = await row();
        expect([a.closedAt, marketingRowWaits(a)]).toEqual([undefined,
          true]);
      }
      const a = await row();
      expect(a.escalatedTo).toBe("operations-manager");
      expect(marketingRowAtPerson(a, day(10))).toBe(true);
      expect(told).toBe(1);
    });
});

describe("a services row ends with its task", () => {
  const open = async (store: any) => {
    const got = await store.get(C, "alarm", "talk-held/services t1");
    return got.ok && got.record.closedAt === undefined;
  };
  const after = async (task: object | undefined) => {
    const store = marketingMemoryStore();
    await RAISERS["services t1"](store, day(0));
    await servicesRowsOver({ ...store, get: async (c: string, k: never,
      id: string) => k !== "task" ? store.get(c, k, id) : task
      ? { ok: true, record: task, version: 1 }
      : { ok: false, code: "not-found" } } as never, C, day(1));
    return open(store);
  };
  it.each(["cancelled", "delivered", "signed-off"])("closes when %s",
    async (state) => expect(await after({ state })).toBe(false));
  it("closes when the task is gone", async () =>
    expect(await after(undefined)).toBe(false));
  it.each(["queued", "in-progress", "blocked"])("stands while %s",
    async (state) => expect(await after({ state })).toBe(true));
});
