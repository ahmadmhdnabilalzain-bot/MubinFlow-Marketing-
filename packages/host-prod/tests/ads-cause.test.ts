// The client's own words about what happened are the known cause the
// comment watch needs for a level 1 alert: filed through the host's
// door, read by the watch the host joins. The inbox is a stand-in.
import { describe, expect, it } from "vitest";
import {
  ADS_CRISIS, adsCrisisJobs, openAdsOrder, queuedMessages,
  type AdsInbound,
} from "@payroll/marketing-worker-service";
import { adsCauseView, adsDoorsOf, adsFormStore, fileAdsCause }
  from "../src";
import { pgRecords } from "../src/kv";
import { CLIENT, freshDb, host } from "./kit";

const ORDER = "o1";
const FORM = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "awareness", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null };
const me = { client: CLIENT, name: "Noor" };

async function world() {
  const h = await host(await freshDb());
  const ads = await adsDoorsOf(h);
  await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
    at: h.time.iso(), event: { id: "evt-1" } }, false);
  expect(await adsFormStore(h.db, h.time.iso).save(CLIENT, ORDER, FORM))
    .toMatchObject({ ok: true });
  const soon = () => new Date(Date.parse(h.time.iso()) + 60_000)
    .toISOString();
  const said: AdsInbound[] = Array.from({ length: 5 }, (_, i) => ({
    id: `m${i}`, platform: "meta", kind: "comment", from: `u${i}`,
    text: "boycott them", at: h.time.iso() }));
  ads.ports.replies.inbox = async () => said;
  const watch = () => adsCrisisJobs(ads.env(), ads.ports,
    ads.jobs.adsCrisis!, CLIENT, soon());
  const alarms = async () => (await pgRecords(h.db, h.time.iso).get<{
    alarms: { level: number }[] }>(ADS_CRISIS, `${CLIENT}/${ORDER}`))!
    .alarms.map((a) => a.level);
  const alerts = async () => (await queuedMessages(
    pgRecords(h.db, h.time.iso), CLIENT))
    .filter((m) => m.kind === "alert");
  return { h, watch, alarms, alerts };
}

describe("a cause the client files", () => {
  it("turns a watched rise into a level 1 alert", async () => {
    const w = await world();
    await w.watch();
    expect(await w.alarms()).toEqual([]);
    expect(await fileAdsCause(w.h, me, ORDER, { about: "all",
      words: "Our delivery was late this week." })).toEqual({ ok: true });
    await w.watch();
    expect(await w.alarms()).toEqual([1]);
    expect(await w.alerts()).toHaveLength(1);
    const view = await adsCauseView(w.h, CLIENT, ORDER);
    expect(view.filed.map((x) => x.words))
      .toEqual(["Our delivery was late this week."]);
    expect(view.lines.title.en).toContain("commenting about");
  });
  it("is refused empty, too long, or under another's order", async () => {
    const w = await world();
    for (const [seat, a] of [[me, { about: "all", words: " " }],
      [me, { about: "all", words: "x".repeat(501) }],
      [me, { about: "radio", words: "late" }],
      [{ client: "another", name: "X" }, { about: "all", words: "late" }],
    ] as const) {
      expect(await fileAdsCause(w.h, seat, ORDER, a))
        .toMatchObject({ ok: false });
    }
    expect((await adsCauseView(w.h, CLIENT, ORDER)).filed).toEqual([]);
  });
});
