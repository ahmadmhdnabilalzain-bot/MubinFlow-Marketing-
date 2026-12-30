// LEDGER 4rg, 4rm, 4sy: the scheduler's order rules see the social and
// search orders of the host (their own records), beside the website's,
// and a machine can add its own watch. A close marks the machine's own
// record closed.
import { describe, expect, it } from "vitest";
import { newSearchOrder } from "@payroll/marketing-worker-service";
import { allOrderWatch, type RunnerWiring } from "../src";
import { pgRecords } from "../src/kv";
import { CLIENT, freshDb, host } from "./kit";

const AT = "2026-12-20T08:00:00.000Z";

async function world(w: Partial<RunnerWiring>) {
  const h = await host(await freshDb());
  const records = pgRecords(h.db, h.time.iso);
  return { h, records, watch: () => allOrderWatch(h, w as RunnerWiring) };
}
const social = (facts: { briefConfirmed: boolean; paid: boolean }) => ({
  orders: async () => ["s1"], facts: async () => ({ ...facts,
    regulated: false, count: 3, business: "Demo" }) } as never);

describe("the social order is watched", () => {
  it("lists an unpaid order as waiting, from its own record", async () => {
    const x = await world({ social: social({ briefConfirmed: true,
      paid: false }) });
    await x.records.put("social-order", `${CLIENT}/s1`, { step: "payment",
      since: AT, pieces: [] });
    const f = await x.watch()!.facts(CLIENT);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ order: "s1", paid: false, waiting: true,
      waitingSince: AT });
    await x.h.close();
  });
  // so the daily reminder never doubles the order's own for a piece or
  // a month with the client
  it("is not waiting for the daily rule once briefed and paid", async () => {
    const x = await world({ social: social({ briefConfirmed: true,
      paid: true }) });
    await x.records.put("social-order", `${CLIENT}/s1`, { step: "approve",
      since: AT, pieces: [{ id: "p1", status: "waiting", shownAt: AT }] });
    expect((await x.watch()!.facts(CLIENT))[0]).toMatchObject({
      order: "s1", waiting: false });
    await x.h.close();
  });
  it("lists nothing for a closed, a done or a never-ticked order",
    async () => {
      const x = await world({ social: social({ briefConfirmed: true,
        paid: true }) });
      expect(await x.watch()!.facts(CLIENT)).toEqual([]);
      await x.records.put("social-order", `${CLIENT}/s1`, { step: "x",
        since: AT, pieces: [], closed: true });
      expect(await x.watch()!.facts(CLIENT)).toEqual([]);
      await x.h.close();
    });
  it("the close marks the machine's record, so it runs no step",
    async () => {
      const x = await world({ social: social({ briefConfirmed: true,
        paid: false }) });
      await x.records.put("social-order", `${CLIENT}/s1`, { step: "payment",
        since: AT, pieces: [] });
      const w = x.watch()!;
      await w.facts(CLIENT);
      await w.close!(CLIENT, "s1", AT);
      const rec = await x.records.get<{ closed?: boolean }>("social-order",
        `${CLIENT}/s1`);
      expect(rec?.closed).toBe(true);
      await x.h.close();
    });
});

describe("the search order is watched", () => {
  it("lists an open order with no record yet as waiting, and a paid "
    + "whole one as not", async () => {
    const x = await world({ search: { ports: {} as never, rules: {} as
      never, open: async () => [
      { order: "q1", since: AT }, { order: "q2", since: AT }] } });
    const paid = newSearchOrder("q2", CLIENT, "https://x.example/", false);
    paid.paid = true;
    paid.done.push("brief", "readback", "payment", "audit-technical",
      "audit-onpage", "audit-local", "audit-geo", "themes", "change-set",
      "approval",
      "preview", "client-approval", "handover", // the steps of 4sy
      "fix-proposal"); // and the fixes lane (4vy), none offered
    await x.records.put("search-order", `${CLIENT}/q2`, paid);
    const f = await x.watch()!.facts(CLIENT);
    expect(f.find((o) => o.order === "q1")).toMatchObject({ waiting: true,
      paid: false });
    expect(f.find((o) => o.order === "q2")).toMatchObject({
      waiting: false, paid: true, approved: true });
    await x.h.close();
  });
});

describe("the client's wait is counted from when they were asked", () => {
  it("our own silence before the preview is none of their 30 days",
    async () => {
      const x = await world({ search: { ports: {} as never, rules: {} as
        never, open: async () => [{ order: "q3", since: AT }] } });
      const o = newSearchOrder("q3", CLIENT, "https://x.example/", false);
      o.paid = true;
      o.done.push("brief", "readback", "payment", "audit-technical",
        "audit-onpage", "audit-local", "audit-geo", "themes",
        "change-set", "approval", "preview");
      // the preview was shown only on the 31st day: we were late
      o.shownAt = "2027-01-20T08:00:00.000Z";
      await x.records.put("search-order", `${CLIENT}/q3`, o);
      const f = await x.watch()!.facts(CLIENT);
      expect(f[0]).toMatchObject({ waiting: true,
        waitingSince: o.shownAt, lastClientActionAt: o.shownAt });
      await x.h.close();
    });
});

describe("a fix offered later is a new wait", () => {
  it("counts from the offer, not from the preview", async () => {
    const x = await world({ search: { ports: {} as never, rules: {} as
      never, open: async () => [{ order: "q4", since: AT }] } });
    const o = newSearchOrder("q4", CLIENT, "https://x.example/", false);
    o.paid = true;
    o.done.push("brief", "readback", "payment", "audit-technical",
      "audit-onpage", "audit-local", "audit-geo", "themes", "change-set",
      "approval", "preview", "client-approval", "handover",
      "fix-proposal");
    o.shownAt = "2026-12-22T08:00:00.000Z";
    o.fix = { status: "offered", at: "2027-02-05T08:00:00.000Z" };
    await x.records.put("search-order", `${CLIENT}/q4`, o);
    const f = await x.watch()!.facts(CLIENT);
    expect(f[0]).toMatchObject({ waiting: true, waitingSince: o.fix.at });
    await x.h.close();
  });
});

describe("each watch names what was asked, as a thing to do", () => {
  const steps = ["brief", "readback", "payment", "audit-technical",
    "audit-onpage", "audit-local", "audit-geo", "themes", "change-set",
    "approval", "preview", "client-approval", "handover", "fix-proposal"];
  it("search, at every step of the client's", async () => {
    for (const [next, words] of [["brief", /form/], ["readback", /read back/],
      ["payment", /payment/], ["client-approval", /change set/],
      ["fix-approval", /fixes/]] as const) {
      const x = await world({ search: { ports: {} as never, rules: {} as
        never, open: async () => [{ order: "q5", since: AT }] } });
      const o = newSearchOrder("q5", CLIENT, "https://x.example/", false);
      o.done.push(...next === "fix-approval" ? steps
        : steps.slice(0, steps.indexOf(next)));
      if (next === "fix-approval") o.fix = { status: "offered", at: AT };
      await x.records.put("search-order", `${CLIENT}/q5`, o);
      const [f] = await x.watch()!.facts(CLIENT);
      expect(f!.owes?.en, next).toMatch(words);
      await x.h.close();
    }
  });
  it("social, the chat and the payment", async () => {
    for (const [brief, words] of [[false, /short chat/],
      [true, /payment/]] as const) {
      const x = await world({ social: social({ briefConfirmed: brief,
        paid: false }) });
      await x.records.put("social-order", `${CLIENT}/s1`, { step: "x",
        since: AT, pieces: [] });
      const [f] = await x.watch()!.facts(CLIENT);
      expect(f!.owes?.en).toMatch(words);
      await x.h.close();
    }
  });
});

describe("another machine adds its watch", () => {
  it("is read with the rest", async () => {
    const x = await world({ watches: [{ facts: async () => [{ order: "l1",
      paid: false, waiting: true, waitingSince: AT,
      lastClientActionAt: AT, approved: false, roundsUsed: 0 }] }] });
    expect((await x.watch()!.facts(CLIENT)).map((o) => o.order))
      .toEqual(["l1"]);
    await x.h.close();
  });
  it("with nothing joined, only the logo watch is there, and it is "
    + "empty", async () => {
    const x = await world({});
    expect(await x.watch()?.facts("demo-bakery")).toEqual([]);
    await x.h.close();
  });
});
