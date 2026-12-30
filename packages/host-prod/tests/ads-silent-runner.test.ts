// An ads order on the whole production runner. The answer to its held row
// reaches the ads job: goOn buys the maker one more call. With the maker,
// the link or the plan failing for 45 days the paid order is never
// closed and its row stands. Stand-ins only: nothing is called.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { openAdsOrder } from "@payroll/marketing-worker-service";
import { adsDoorsOf, runnerSteps, runnerTick, wiringOf } from "../src";
import { adsFormStore } from "../src/ads-form";
import { agreedYes } from "./ads-agreed";
import { pgRecords } from "../src/kv";
import { CLIENT, freshDb, hand, host } from "./kit";

const ORDER = "o1";
type Fail = "make" | "link" | "plan";
const FIELDS = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: "start",
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };

/** A paid order on a fresh host whose `fails` step never works. */
async function world(fails: Fail) {
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: h.time.iso() });
  const talk = { calls: 0 };
  const youtube = fails === "plan";
  const ads = await adsDoorsOf(h, {
    accounts: { linked: async () => {
      if (fails === "link") throw new Error("down");
      return [{ platform: youtube ? "youtube" : "meta", accountId: "act_1",
        username: "bakery", owned: true }];
    }, connectUrl: async () => "https://link.example/meta" },
    run: { spend: async () => ({ spentAed: 0, results: 0 }),
      pause: async () => {}, totals: async () => ({ spendAed: 0, reach: 0,
        clicks: 0, results: 0 }) },
    creatives: async () => { talk.calls++; throw new Error("no answer"); },
    ask: null, read: null });
  expect(await adsFormStore(h.db, h.time.iso).save(CLIENT, ORDER, youtube
    ? { ...FIELDS, platforms: [{ platform: "youtube", adAccount: null }],
      goal: "visits", accounts: { "youtube-own": "yes",
      "youtube-site": "https://bakery.example/", "youtube-film":
        "https://youtu.be/abcdefghijk" } } : FIELDS))
    .toMatchObject({ ok: true });
  // the budget is the figure the client said yes to
  await agreedYes(h, ORDER, 3000);
  await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
    at: h.time.iso(), event: { id: "evt-1", amountFils: 1 } }, false);
  const w = await wiringOf(h, {});
  const tick = async (hours: number, only?: string) => {
    clock.add(hours * 3_600_000);
    await runnerTick(h, runnerSteps(h, w, "w")
      .filter((x) => !only || x.id === only), "w");
  };
  const rows = async () => {
    const got = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.order === ORDER && !a.closedAt);
    if (!got.ok) throw new Error("unread");
    return got.records.map((x) => x.record);
  };
  const closed = async () => (await pgRecords(h.db, h.time.iso)
    .get<{ closed?: boolean }>("ads-order-config",
      `${CLIENT}/${ORDER}`))?.closed === true;
  /** The order's open team matters: our rows, or the click cap's own. */
  const matters = async () => [
    ...(await rows()).map((x) => x.subject),
    ...(await pgRecords(h.db, h.time.iso).list<{ status: string }>(
      "senior-queue")).filter((x) => x.key.includes(`:${ORDER}/`)
      && x.value.status === "open").map((x) => x.key)];
  return { h, talk, tick, rows, matters, closed };
}

describe("a failing ads maker's row, answered", () => {
  it("is read by the runner's own tick: one more call", async () => {
    const { h, talk, tick, rows } = await world("make");
    for (let n = 0; n < 8; n++) await tick(2, "jobs");
    expect(talk.calls).toBe(3);
    expect(await rows()).toHaveLength(1);
    expect(await marketingAnswerAlarm(h.ports.store, CLIENT, "talk-held",
      (await rows())[0]!.subject, h.time.iso(), "account-manager",
      { kind: "action", words: "Ask again.", goOn: true }))
      .toEqual({ ok: true });
    await tick(2, "jobs");
    expect(talk.calls).toBe(4);
    await tick(2, "jobs");
    expect(talk.calls).toBe(4);
    expect(await rows()).toHaveLength(1);
  }, 120_000);
});

describe.each(["make", "link", "plan"] as const)(
  "45 days with the %s failing", (fails) => {
    it("closes nothing and is never without its row", async () => {
      const { talk, tick, matters, closed } = await world(fails);
      const silent: number[] = [];
      for (let n = 1; n <= 90; n++) {
        await tick(12);
        if (n > 4 && n % 2 === 0 && (await matters()).length === 0) {
          silent.push(n / 2);
        }
      }
      expect(silent).toEqual([]);
      expect(await closed()).toBe(false);
      // a silent click-cap seat (no model here) has the plan's own row
      // and is asked on the clock
      expect(await matters()).toEqual([`ads-ask ${fails} ${ORDER}`]);
      expect(talk.calls).toBe(fails === "make" ? 3 : 0);
    }, 600_000);
  });
