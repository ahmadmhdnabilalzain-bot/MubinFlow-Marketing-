// A question about the order, where none ran on that date, offers the
// client's paid orders by number, running or ended: never nothing.
import { describe, expect, it } from "vitest";
import { marketingJudged }
  from "../../../src/marketing/services/piece-work";
import { marketingOrderMeant }
  from "../../../src/marketing/services/which-order";
import { CLIENT, fakeStore, J1, J2, P } from "./fake-kit";

// both orders ran in December and were closed; P is a later February
const ended = () => {
  const store = fakeStore({
  job: [J1, J2].map((number) => ({ number, id: number,
    order: `o-${number}` })),
  "signup-order": [J1, J2].map((n) => ({ id: `o-${n}`, state: "paid",
    service: "organic-social", planned: "2026-12-01-31d",
    paidAt: "2026-11-20T00:00:00Z" })),
  "job-history": [J1, J2].map((jobNumber) => ({ jobNumber, seq: 2,
    kind: "closed", at: "2027-01-02T00:00:00Z" })) });
  // one job's history, as the store reads it by key
  store.range = async (c: string, shelf: string, q: { from: string }) =>
    store.list(c, shelf, (e: any) => q.from.startsWith(e.jobNumber)
      && q.from.endsWith("0".repeat(6)));
  return store;
};

describe("no order ran on that date", () => {
  it("a piece's question offers both ended ones", async () => {
    const got = await marketingJudged(ended(), CLIENT,
      [{ period: P, envelope: { version: 1 } }], { period: P }, "order x");
    expect(got.ask).toEqual([J1, J2]);
  });

  it("a calendar filed with no order is asked of both", async () => {
    const env: any = { run: { client: CLIENT,
      task: { id: "t1", period: P } }, ports: { store: ended(),
      clock: { now: async () => ({ ok: true,
        instant: "2027-02-06T09:00:00.000Z" }) } } };
    const got: any = await marketingOrderMeant(env, "artifact_submit",
      { client: CLIENT, document: { envelope: {
        artifact: "content-calendar", version: 1 } } });
    expect(JSON.stringify(got)).toContain(`${J1} or ${J2}`);
  });

  it("never offers a closed order for a note written later", async () => {
    const store = ended();
    const list = store.list.bind(store);
    // the second is open; the first was closed, then noted on
    store.list = async (c: string, shelf: string, f?: any) => {
      const got = await list(c, shelf, f);
      if (shelf !== "job-history") return got;
      const closed = { jobNumber: J1, seq: 2, kind: "closed",
        at: "2027-01-02T00:00:00Z" };
      return { ...got, records: [closed, { ...closed, seq: 3,
        kind: "follow-up" }].map((record) => ({ record, version: 1 }))
        .filter((x) => !f || f(x.record)) };
    };
    const env: any = { run: { client: CLIENT, task: { id: "t1",
      period: "2026-12-01-31d" } }, ports: { store, clock: { now:
      async () => ({ ok: true, instant: "2026-12-06T09:00:00.000Z" }) } } };
    const got: any = await marketingOrderMeant(env, "artifact_submit",
      { client: CLIENT, document: { envelope: {
        artifact: "content-calendar", version: 1 } } });
    expect(JSON.stringify(got)).toContain(`number only: ${J2};`);
  });
});
