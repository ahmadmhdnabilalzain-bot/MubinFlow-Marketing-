// The client's own words about what happened are the known cause the
// comment watch needs for a level 1 alert: filed through the host's
// door, read by the watch the host joins. The inbox is a stand-in.
import { describe, expect, it } from "vitest";
import {
  ADS_CRISIS, adsCrisisJobs, openAdsOrder, queuedMessages,
  type AdsInbound,
} from "@payroll/marketing-worker-service";
import { adsCauseView, adsDoorsOf, adsFormStore, fileAdsCause, liftAds }
  from "../src";
import { CLIENT_WORDS_MAX } from "../../client-api/src/limits";
import { pgRecords } from "../src/kv";
import { agreedYes } from "./ads-agreed";
import { CLIENT, freshDb, host } from "./kit";

const ORDER = "o1";
const FORM = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "awareness", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null,
  accounts: { "meta-page": "yes" } };
const me = { client: CLIENT, name: "Noor" };

async function world() {
  const h = await host(await freshDb());
  const ads = await adsDoorsOf(h);
  await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
    at: h.time.iso(), event: { id: "evt-1" } }, false);
  expect(await adsFormStore(h.db, h.time.iso).save(CLIENT, ORDER, FORM))
    .toMatchObject({ ok: true });
  await agreedYes(h, ORDER, FORM.monthlyAdBudgetAed);
  const said: AdsInbound[] = Array.from({ length: 5 }, (_, i) => ({
    id: `m${i}`, platform: "meta", kind: "comment", from: `u${i}`,
    text: "boycott them", at: h.time.iso() }));
  ads.ports.replies.inbox = async () => said;
  const watch = () => adsCrisisJobs(ads.env(), ads.ports,
    ads.jobs.adsCrisis!, CLIENT, h.time.iso());
  const alarms = async () => (await pgRecords(h.db, h.time.iso).get<{
    alarms: { level: number }[] }>(ADS_CRISIS, `${CLIENT}/${ORDER}`))!
    .alarms.map((a) => a.level);
  const alerts = async () => (await queuedMessages(
    pgRecords(h.db, h.time.iso), CLIENT))
    .filter((m) => m.en.includes("comments on"));
  return { h, ads, watch, alarms, alerts };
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
  it("files a double press once, and nothing on a closed order",
    async () => {
      const w = await world();
      const said = { about: "all", words: "Late." };
      await fileAdsCause(w.h, me, ORDER, said);
      await fileAdsCause(w.h, me, ORDER, said);
      expect((await adsCauseView(w.h, CLIENT, ORDER)).filed)
        .toHaveLength(1);
      const rec = pgRecords(w.h.db, w.h.time.iso);
      const key = `${CLIENT}/${ORDER}`;
      await rec.put("ads-order-config", key, { ...await rec.get<object>(
        "ads-order-config", key), closed: true });
      expect(await fileAdsCause(w.h, me, ORDER, { about: "all",
        words: "Another." })).toMatchObject({ ok: false });
      expect((await adsCauseView(w.h, CLIENT, ORDER)).closed).toBe(true);
    });
  it("measures a spike against the order's own earlier days, and lifts "
    + "only on the client's act, within the approved money", async () => {
    const w = await world();
    const now = Date.parse(w.h.time.iso());
    const made = (n: number, from: number, step: number, text: string) =>
      Array.from({ length: n }, (_, i): AdsInbound => ({ id: `${text}${i}`,
        platform: "meta", kind: "comment", from: `u${i}`, text,
        at: new Date(now - from * 3_600_000 + i * step).toISOString() }));
    const inbox = [...made(40, 500, 36_000_000, "nice"),
      ...made(12, 0.5, 1000, "terrible")];
    w.ads.ports.replies.inbox = async (_c, _o, _x, since) =>
      inbox.filter((m) => m.at >= since);
    await w.watch();
    expect(await w.alarms()).toEqual([]);
    const ask = (await queuedMessages(pgRecords(w.h.db, w.h.time.iso),
      CLIENT)).filter((m) => m.en.includes("Has something"));
    expect(ask).toHaveLength(1);
    await fileAdsCause(w.h, me, ORDER, { about: "all", words: "Late." });
    await w.watch();
    expect(await w.alarms()).toEqual([1]);
    const view = await adsCauseView(w.h, CLIENT, ORDER);
    expect(view.paused).toHaveLength(1);
    const lifted = await liftAds(w.h, me, ORDER, view.paused[0]!.alarm);
    expect(lifted).toEqual({ ok: true });
    await w.watch();
    expect((await adsCauseView(w.h, CLIENT, ORDER)).paused).toEqual([]);
  });
  it("is refused empty, too long, or under another's order", async () => {
    const w = await world();
    for (const [seat, a] of [[me, { about: "all", words: " " }],
      [me, { about: "all", words: "x".repeat(CLIENT_WORDS_MAX + 1) }],
      [me, { about: "radio", words: "late" }],
      [{ client: "another", name: "X" }, { about: "all", words: "late" }],
    ] as const) {
      expect(await fileAdsCause(w.h, seat, ORDER, a))
        .toMatchObject({ ok: false });
    }
    expect((await adsCauseView(w.h, CLIENT, ORDER)).filed).toEqual([]);
  });
  it("reads the older days once a day, even when they are too few",
    async () => {
      const w = await world();
      let old = 0;
      w.ads.ports.replies.inbox = async (_c, _o, _x, since) => {
        if (since < new Date(Date.parse(w.h.time.iso()) - 30 * 864e5)
          .toISOString()) old += 1;
        return [];
      };
      await w.watch();
      await w.watch();
      expect(old).toBe(1);
    });
  it("names on each pause only what that alarm paused", async () => {
    const w = await world();
    const rec = pgRecords(w.h.db, w.h.time.iso), at = w.h.time.iso();
    const alarm = (key: string) => ({ key, subject: key, level: 1,
      raisedAt: at, answerBy: at, figures: "",
      routeToAccountManager: false });
    await rec.put("ads-crisis", `${CLIENT}/${ORDER}`, { alarms: [
      alarm("a"), alarm("b")], paused: { meta: { at, alarm: "a" },
      tiktok: { at, alarm: "b" } }, pending: [], lifted: {},
    seenLifts: [], log: [], held: [] });
    const [a, b] = (await adsCauseView(w.h, CLIENT, ORDER)).paused;
    expect(a!.names.en).toContain("Instagram");
    expect(a!.names.en).not.toContain("TikTok");
    expect(b!.names.en).toContain("TikTok");
    expect(b!.names.en).not.toContain("Instagram");
    expect([a!.others, b!.others]).toEqual([true, true]);
  });
});
