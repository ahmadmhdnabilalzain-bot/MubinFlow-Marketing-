// The allowance of a period is that of all its paid orders; a question
// that cannot be filed is said; one order not running is still asked.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore, marketingRefuse,
  marketingRowsKept,
} from "../../../src/marketing";
import { marketingRevisionState }
  from "../../../src/marketing/services/revisions";
import {
  marketingAskOrder, marketingOrderSaid, marketingTagWork,
}
  from "../../../src/marketing/services/order-of";
import { marketingAskWhich, marketingOrderMeant }
  from "../../../src/marketing/services/which-order";
import { CLIENT, fakeStore, J1 } from "./fake-kit";
import { paidOrder, PERIOD } from "./paid-kit";

async function pieces(orders: [1 | 2, string?][]) {
  const store = marketingMemoryStore();
  for (const [i, [pack, start]] of orders.entries()) {
    await paidOrder({ client: CLIENT, host: { ports: { store } } },
      { id: `o-${i}`, package: pack, ...(start ? { start } : {}) });
  }
  return (await marketingRevisionState(store, CLIENT, PERIOD))?.pieces;
}

describe("the period's revision allowance", () => {
  it.each([
    ["24 then 12", [[2], [1]], 36],
    ["12 then 24", [[1], [2]], 36],
    ["two of 12", [[1], [1]], 24],
    ["one order", [[1]], 12],
    ["another period left out", [[1], [2, "2027-02-01"]], 12],
  ] as [string, [1 | 2, string?][], number][])(
    "is the sum: %s", async (_name, orders, sum) => {
      expect(await pieces(orders)).toBe(sum);
    });
});

describe("a question filed again after a refusal", () => {
  it("is a store failure where it cannot be filed", async () => {
    const store = marketingMemoryStore();
    const broken = { ...store, create: async () =>
      marketingRefuse("store-failed", "down") } as never;
    const env: any = { run: { client: CLIENT, task: { id: "t1",
      period: PERIOD } }, ports: { store, clock: { now: async () =>
      ({ ok: true, instant: "2026-12-06T09:00:00.000Z" }) } } };
    const got = await marketingRowsKept(() => broken, () =>
      store.transaction(CLIENT, async (tx) => {
        await marketingAskWhich({ ...env, ports: { ...env.ports,
          store: tx } }, "content-calendar", [J1]);
        return marketingRefuse("not-found", "held") as never;
      }));
    expect(got).toMatchObject({ ok: false, code: "store-failed" });
  });
});

describe("one order, and it does not run then", () => {
  it("is asked about, not given", async () => {
    const store = fakeStore({
      job: [{ number: J1, id: J1, order: "o-1" }],
      "signup-order": [{ id: "o-1", state: "paid",
        service: "organic-social", planned: "2026-12-01-31d",
        paidAt: "2026-11-20T00:00:00Z" }] });
    const env: any = { run: { client: CLIENT, task: { id: "t1",
      period: "2027-02-01-28d" } }, ports: { store, clock: { now:
      async () => ({ ok: true, instant: "2027-02-06T09:00:00.000Z" }) } } };
    const got = await marketingOrderMeant(env, "artifact_submit",
      { client: CLIENT, document: { envelope: {
        artifact: "content-calendar", version: 1 } } });
    expect(JSON.stringify(got)).toContain(`answer with the number only`);
    expect("env" in got).toBe(false);
  });
});

describe("a job number past a thousand", () => {
  it("is an order, never a period", () => {
    expect(marketingTagWork("C-0001-J1000"))
      .toEqual({ jobNumber: "C-0001-J1000" });
  });
});

describe("an answer to a which-order row", () => {
  it.each([
    ["a matter's row", "which order talk-1", "C-0001-J001"],
    ["a number past a thousand", "order export p 1", "C-0001-J1000"],
  ])("is taken as one offered number alone: %s",
    async (_name, subject, job) => {
      const store = marketingMemoryStore();
      const at = "2026-12-06T09:00:00.000Z";
      await marketingAskOrder(store, CLIENT, subject,
        [job, "C-0001-J002"], at);
      const answer = (words: string) => marketingAnswerAlarm(store, CLIENT,
        "talk-held", subject, at, "account-manager",
        { kind: "action", words });
      expect((await answer("the newer one")).ok).toBe(false);
      expect(await answer(`it is ${job.toLowerCase()} please`))
        .toMatchObject({ ok: true });
      expect(await marketingOrderSaid(store, CLIENT, subject)).toBe(job);
    });
});
