// A waiting hand-over's line: a writer's line ends and marks never stop
// it reaching the client, and a write the store refuses is told and buys
// nothing again.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingWatchAfter, type MarketingWatchAfter,
} from "../../src/marketing";
import { AR, AT, C, SAFE, turn } from "./intake-watch-after-kit";

const DAY = 86_400_000;

async function waiting(en: string) {
  const store = marketingMemoryStore();
  const w = await store.create(C, "intake-chat", { client: C, order: "o1",
    service: "website", status: "open", scenario: null, floor: {},
    brief: {}, ready: false, briefVersion: 0, study: null, startedAt: AT,
    uploads: [], benchmarks: [],
    safeRoad: { at: AT, reason: "a price", turn: 1, told: true },
    turns: [turn("client", "Are you there?"), turn("agent", SAFE)] });
  if (!w.ok) throw new Error(w.message);
  let written = 0, day = 5;
  const ports: MarketingWatchAfter = {
    watch: async () => ({ ok: true, lost: false, reason: "",
      words: "This may be sent." }),
    write: async () => {
      written += 1;
      return { en, ar: AR };
    } };
  /** One tick, a day after the last: past any wait. */
  const run = () => marketingWatchAfter({ store, now: () =>
    new Date(Date.parse(AT) + (day += 1) * DAY).toISOString() }, ports);
  const get = async () => {
    const c = await store.list(C, "intake-chat");
    const a = await store.list(C, "alarm");
    if (!c.ok || !a.ok) throw new Error("unread");
    return { said: c.records[0]!.record.turns.slice(2).map((x) => x.text),
      alarms: a.records.map((x) => x.record.figures) };
  };
  return { run, get, written: () => written };
}

describe("a waiting hand-over's line", () => {
  it.each(["We are on it.\r\nMore soon.", "We are on it.\u007f More soon.",
    "We are on it.\u202e More soon.\u202c"])(
    "reaches the client whole: %j", async (en) => {
      const x = await waiting(en);
      await x.run();
      await x.run();
      expect(x.written()).toBe(1);
      expect((await x.get()).said).toEqual(["We are on it. More soon."]);
    });

  it("is told and not bought again where its write is refused",
    async () => {
      const x = await waiting("A".repeat(100_001));
      for (let n = 0; n < 6; n += 1) await x.run();
      expect(x.written()).toBe(1);
      const got = await x.get();
      expect(got.said).toEqual([]);
      expect(got.alarms.filter((f) => f.includes("could not be kept")))
        .toHaveLength(1);
    });
});
