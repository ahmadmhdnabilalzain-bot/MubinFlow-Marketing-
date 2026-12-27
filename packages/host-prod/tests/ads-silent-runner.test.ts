// The answer to an ads order's held row reaches the ads job on the
// production runner: its own tick reads the row, so goOn buys the maker
// one more call. Stand-in maker and accounts only: nothing is called.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { openAdsOrder } from "@payroll/marketing-worker-service";
import { adsDoorsOf, runnerSteps, runnerTick, wiringOf } from "../src";
import { adsFormStore } from "../src/ads-form";
import { CLIENT, freshDb, hand, host } from "./kit";

const ORDER = "o1";
const FIELDS = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null,
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };

describe("a silent ads maker's row, answered", () => {
  it("is read by the runner's own tick: one more call", async () => {
    const clock = hand();
    const h = await host(await freshDb(), { now: clock });
    await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0012", strict: false, createdAt: h.time.iso() });
    let calls = 0;
    const ads = await adsDoorsOf(h, {
      accounts: { linked: async () => [{ platform: "meta",
        accountId: "act_1", username: "bakery", owned: true }],
      connectUrl: async () => "https://link.example/meta" },
      run: { spend: async () => ({ spentAed: 0, results: 0 }),
        pause: async () => {}, totals: async () => ({ spendAed: 0,
          reach: 0, clicks: 0, results: 0 }) },
      creatives: async () => { calls++; throw new Error("no answer"); },
      ask: null, read: null });
    await adsFormStore(h.db, h.time.iso).save(CLIENT, ORDER, FIELDS);
    await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
      at: h.time.iso(), event: { id: "evt-1", amountFils: 1 } }, false);
    const w = await wiringOf(h, {});
    const tick = async () => {
      clock.add(2 * 3_600_000);
      await runnerTick(h, runnerSteps(h, w, "w")
        .filter((x) => x.id === "jobs"), "w");
    };
    const rows = async () => {
      const got = await h.ports.store.list(CLIENT, "alarm",
        (a) => a.order === ORDER && !a.closedAt);
      if (!got.ok) throw new Error("unread");
      return got.records.map((x) => x.record);
    };
    for (let n = 0; n < 8; n++) await tick();
    expect(calls).toBe(3);
    expect(await rows()).toHaveLength(1);
    expect(await marketingAnswerAlarm(h.ports.store, CLIENT, "talk-held",
      (await rows())[0]!.subject, h.time.iso(), "account-manager",
      { kind: "action", words: "Ask again.", goOn: true }))
      .toEqual({ ok: true });
    await tick();
    expect(calls).toBe(4);
    await tick();
    expect(calls).toBe(4);
    expect(await rows()).toHaveLength(1);
  }, 120_000);
});
