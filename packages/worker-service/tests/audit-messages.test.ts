import { describe, expect, it } from "vitest";
import { recordPacing } from "../src/pacing-steps";
import { adsListenJobs, type ListenDeps } from "../src/ads-listen";
import { adsCrisisJobs } from "../src/ads-crisis";
import { watchSilence } from "../src/search-client";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";

const AT = "2026-12-21T08:00:00Z";
function env() {
  const records = memoryRecords();
  let fail = false;
  const put = records.put;
  records.put = async (c, k, v) => {
    if (c === "client-message" && fail) {
      fail = false; throw new Error("mail is down"); }
    return put(c, k, v);
  };
  const e = { records, host: { ports: { notify: { put: async () =>
    ({ ok: true }) }, store: { get: async () => ({ ok: false }) } } } };
  return { records, e: e as never, breakMail: () => { fail = true; },
    keys: async () => (await queuedMessages(records, "cafe"))
      .map((m) => m.key) };
}

describe("a message that failed once is said on the next pass", () => {
  it("a corrective step", async () => {
    const t = env();
    const step = [{ periodStart: "2026-12-01", platform: "instagram",
      figure: "reach", clientWords: "We add one more post this week.",
      raisedOn: "2026-12-21" }] as never;
    t.breakMail();
    await recordPacing(t.e, "cafe", step, AT).catch(() => undefined);
    await recordPacing(t.e, "cafe", step, AT);
    expect((await t.keys()).join()).toContain("pacing/");
  });

  it("the weekly listening digest", async () => {
    const t = env();
    await t.records.put("ads-order-config", "cafe/o1", { paid: true });
    await t.records.put("ads-order", "cafe/o1", { step: "running" });
    const d: ListenDeps = { door: { read: async () => [] },
      label: async () => "neutral", setup: async () => ({ source: "s",
        sentiment: null, searches: [{ brand: "Cafe", own: true,
          version: "1", terms: { en: ["cafe"], ar: ["مقهى"] },
          test: { verdict: "pass" } as never }] }) };
    const p = { order: { orders: async () => ["o1"], config: async () =>
      ({ periodStart: "2026-12-01" }) } } as never;
    t.breakMail();
    await adsListenJobs(t.e, p, d, "cafe", AT);
    await adsListenJobs(t.e, p, d, "cafe", AT);
    expect((await t.keys()).join()).toContain("listen/");
  });
});

describe("a later preview of a search change set", () => {
  it("has its own reminder and silence notice", async () => {
    const keys: string[] = [];
    const port = { tell: async (_o: unknown, k: string) => {
      if (!keys.includes(k)) keys.push(k); },
    // the sender stands in: what was queued has gone
    heard: async (_o: unknown, _k: string, shownAt: string) =>
      ({ window: 48, since: shownAt }),
    // the reminder went out: the rule's own tests are silence-nudge
    nudge: { reminded: async () => true, sent: async () => undefined } };
    const o = (revised: number) => ({ id: "S1", done: ["preview"],
      shownAt: "2026-12-20T08:00:00Z", stage: "final", reminded: false,
      revised }) as never;
    for (const n of [1, 2]) {
      await watchSilence(o(n), port, "2026-12-21T09:00:00Z");
      await watchSilence(o(n), port, "2026-12-23T09:00:00Z");
    }
    expect(keys).toHaveLength(4);
  });
});

describe("lifting a comment alarm", () => {
  it("never restarts a campaign the spend run has paused", async () => {
    const t = env();
    let started = 0;
    await t.records.put("ads-order-config", "cafe/o1", { paid: true });
    await t.records.put("ads-order", "cafe/o1", { money: { plan: "p" },
      built: { meta: { campaignId: "c1" } }, launched: { meta: { at: AT } } });
    await t.records.put("ads-run", "cafe/o1", { paused: {
      meta: { at: AT, why: "total" } } });
    await t.records.put("ads-crisis", "cafe/o1", { alarms: [], pending: [],
      lifted: {}, seenLifts: [], log: [], held: [],
      paused: { meta: { at: AT, alarm: "a1" } } });
    const p = { order: { orders: async () => ["o1"], config: async () =>
      ({ form: { platforms: [] } }) },
    writers: { meta: { start: async () => { started++; } } },
    replies: { inbox: async () => [] },
    maySpend: async () => ({ ok: true }) } as never;
    const d = { lifts: async () => [], baseline: async () => undefined };
    await adsCrisisJobs(t.e, p, d as never, "cafe", AT);
    expect(started).toBe(0);
  });
});
