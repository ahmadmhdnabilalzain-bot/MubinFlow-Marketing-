// The click-cap talk at the one door over held talks, through the real
// host: a seat that stays down raises the order's own alarm, an answer
// releases it, and every held row says the order's real number.
import { TEAM_QUEUE } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { answerAlarm } from "@payroll/marketing-worker-service";
import { confirmCaps } from "../../worker-service/src/ads-cap-talk";
import { adsDoorsOf } from "../src";
import { CLIENT, freshDb, host } from "./kit";

// as long as an order id gets, and a reason past one screen
const ORDER = `demo-bakery-${"long-".repeat(16)}30d`;
const DOWN = `service down:\n${"the line stayed busy, ".repeat(30)}end`;
const at = (h: number) => `2026-12-20T${String(6 + h).padStart(2, "0")}`
  + ":00:00.000Z";

async function rig(down = DOWN) {
  const h = await host(await freshDb());
  const seat = { down: true, asked: 0 };
  const ads = await adsDoorsOf(h, { ask: async () => {
    seat.asked += 1;
    if (seat.down) throw new Error(down);
    return '{"confirmed": true, "words": "I accept it."}';
  } });
  const job = { number: "C-0001-J001" };
  const made = await h.ports.store.create(CLIENT, "job", { client: CLIENT,
    number: job.number, n: 1, kind: "paid-social", order: ORDER,
    title: "Ads", revisionRounds: 2, openedAt: at(0),
    openedBy: { kind: "client", id: "noor" } } as never);
  if (!made.ok) throw new Error(made.message);
  const e = ads.env();
  const s = { bids: { youtube: { key: "k", mark: "", tries: 1 } } };
  const pass = async (hour: number) => {
    const plan = { id: "p", platforms: [{ platform: "youtube",
      dailyAed: 19, days: 30, bid: { aed: 1, why: "local" } }] };
    await confirmCaps({ client: CLIENT, order: ORDER, at: at(hour), s, e,
      p: ads.ports } as never, plan as never);
    return plan;
  };
  return { h, e, seat, pass, number: job.number };
}

describe("a held click-cap talk on the real host", () => {
  it("is alarmed by the order's number, answered and confirmed",
    async () => {
      const r = await rig();
      for (const hour of [0, 1, 2]) {
        await expect(r.pass(hour)).rejects.toThrow("service down:");
      }
      // calls at hours 0, 1 and 2: the third waits 300 minutes
      // (talk-calls.ts, (b) and (c)), so the next is due at hour 7
      await expect(r.pass(3)).rejects.toThrow("asked again later");
      await expect(r.pass(7)).rejects.toThrow("service down:");
      await expect(r.pass(8)).rejects.toThrow("asked again later");
      expect(r.seat.asked).toBe(4);
      const l = await r.h.ports.store.list(CLIENT, "alarm");
      const alarms = l.ok ? l.records.map((x) => x.record) : [];
      expect(alarms).toHaveLength(1);
      expect(alarms[0]).toMatchObject({ kind: "talk-held", shelf: "ads" });
      expect(alarms[0]!.figures).toContain(`order ${r.number},`);
      expect(alarms[0]!.figures).not.toContain(ORDER);
      // the row is up to now, and the first why is kept, nothing cut (5dp)
      const why = DOWN.replace("\n", " ");
      expect(alarms[0]!.figures).toContain("asked 4 times");
      expect(alarms[0]!.history![0]!.figures)
        .toBe(`order ${r.number}, the click cap: ${why} (asked 3 times)`);
      expect(await r.e.records.get(TEAM_QUEUE,
        `${CLIENT}/${ORDER}/ads-click-cap/held`)).toBeUndefined();
      r.seat.down = false;
      expect(await answerAlarm({ store: r.h.ports.store,
        now: async () => at(8) } as never, CLIENT, "talk-held",
      alarms[0]!.subject, { kind: "action",
        words: "The service is back; ask again." })).toBe(true);
      expect((await r.pass(9)).platforms[0]!.bid.aed).toBe(1);
      expect(r.seat.asked).toBe(5);
      await r.h.close();
    }, 60_000);

  it("says how often it asked, where the row has room", async () => {
    const r = await rig("service down");
    for (const hour of [0, 1, 2]) {
      await expect(r.pass(hour)).rejects.toThrow("service down");
    }
    const figures = async () => {
      const l = await r.h.ports.store.list(CLIENT, "alarm");
      return l.ok ? l.records[0]!.record.figures : "";
    };
    const row = (n: number) =>
      `order ${r.number}, the click cap: service down (asked ${n} times)`;
    expect(await figures()).toBe(row(3));
    // due 300 minutes after the third call (talk-calls.ts, (c))
    await expect(r.pass(7)).rejects.toThrow("service down");
    expect(await figures()).toBe(row(4));
    await r.h.close();
  }, 60_000);
});
