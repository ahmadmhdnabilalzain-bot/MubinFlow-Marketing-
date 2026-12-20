// LEDGER 4rg, 4rm, 4sy: the reminder, the close and the question read
// every service's orders, not only the website's. A social order and a
// search order, kept in their own records, are reminded every 24 hours
// by the scheduler; a close reaches the watch that listed the order; a
// watch that fails does not stop the others.
import { describe, expect, it } from "vitest";
import {
  combineWatches, keptOrderWatch, storeOrderWatch, type KeptOrder,
} from "../src";
import { C, DAY, H, ORDER, orderWorld } from "./order-kit";

const SOCIAL = "demo-bakery-social-1";
const SEARCH = "demo-bakery-search-1";

/** A machine's own order list, and what its close was told. */
function kept(order: string, state: { v: Partial<KeptOrder> },
  closed: string[]) {
  return keptOrderWatch({
    list: async () => [{ order, paid: false, waiting: true,
      since: new Date(Date.UTC(2026, 11, 1, 9)).toISOString(),
      ...state.v }],
    close: async (_c, o) => { closed.push(o); },
  });
}

async function world() {
  const w = await orderWorld(false);
  const social = { v: {} as Partial<KeptOrder> };
  const search = { v: {} as Partial<KeptOrder> };
  const closed: string[] = [];
  w.deps.orders = combineWatches([
    storeOrderWatch(w.store, async () => w.said.v),
    kept(SOCIAL, social, closed), kept(SEARCH, search, closed)]);
  return { ...w, social, search, closed };
}
const ids = (w: Awaited<ReturnType<typeof world>>, part: string) =>
  w.channel.sent.map((m) => m.id).filter((i) => i.includes(part));

describe("4sy: one reminder every 24 hours for every service", () => {
  it("reminds a social and a search order, and the website's", async () => {
    const w = await world();
    await w.run();
    expect(ids(w, "nudge")).toEqual([]);
    w.jump(25 * H);
    await w.run();
    expect(ids(w, "nudge").sort()).toEqual([`${ORDER}/nudge-1`,
      `${SEARCH}/nudge-1`, `${SOCIAL}/nudge-1`]);
    w.jump(DAY + H);
    await w.run();
    expect(ids(w, "nudge")).toHaveLength(6);
  });
  it("sends no second reminder inside 24 hours, for any of them",
    async () => {
      const w = await world();
      w.jump(25 * H);
      await w.run(); await w.run(); await w.run();
      expect(ids(w, "nudge")).toHaveLength(3);
    });
  it("stops when the client acts on that order only", async () => {
    const w = await world();
    w.social.v = { waiting: false };
    w.jump(25 * H);
    await w.run();
    expect(ids(w, "nudge").some((i) => i.startsWith(SOCIAL))).toBe(false);
    expect(ids(w, "nudge").some((i) => i.startsWith(SEARCH))).toBe(true);
  });
});

describe("4rg: thirty silent days after payment close any service's "
  + "order", () => {
  it("closes the paid social order, once, with no refund, and tells "
    + "its own machine", async () => {
    const w = await world();
    w.social.v = { paid: true };
    w.jump(31 * DAY);
    await w.run(); await w.run();
    expect(ids(w, `${SOCIAL}/closed`)).toHaveLength(1);
    expect(w.closed).toEqual([SOCIAL]);
    expect(w.records.get(`order-close|${C}/${SOCIAL}`)).toContain(
      "\"refund\":false");
    // the unpaid search order is reminded, never closed
    expect(ids(w, `${SEARCH}/closed`)).toEqual([]);
  });
  it("a watch that fails does not stop the others", async () => {
    const w = await world();
    w.deps.orders = combineWatches([{ facts: async () => {
      throw new Error("down"); } }, w.deps.orders!]);
    w.jump(25 * H);
    await w.run();
    expect(ids(w, "nudge")).toHaveLength(3);
  });
});

describe("4rm: the seven-day question reads every service's orders",
  () => {
    it("asks once after the last round with no approval", async () => {
      const w = await world();
      const last = new Date(Date.UTC(2026, 11, 1, 9)).toISOString();
      w.social.v = { paid: true, waiting: false, roundsUsed: 2,
        lastRoundAt: last, approved: false };
      w.jump(8 * DAY);
      await w.run(); await w.run();
      expect(ids(w, `${SOCIAL}/issue`)).toHaveLength(1);
      expect(ids(w, `${SEARCH}/issue`)).toEqual([]);
    });
    it("never asks when the order is approved", async () => {
      const w = await world();
      const last = new Date(Date.UTC(2026, 11, 1, 9)).toISOString();
      w.social.v = { paid: true, waiting: false, roundsUsed: 2,
        lastRoundAt: last, approved: true };
      w.jump(8 * DAY);
      await w.run();
      expect(ids(w, `${SOCIAL}/issue`)).toEqual([]);
    });
  });
