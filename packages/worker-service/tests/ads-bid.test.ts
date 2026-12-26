// The most a YouTube click may cost is the ads specialist's own figure
// for the order, with its reason: no figure of ours stands in for it.
import { describe, expect, it, vi } from "vitest";
import { setBids } from "../src/ads-bid";
import { link } from "../src/ads-order-plan";
import type { AdsPlan } from "../src/ads-ports";
import { adsPreviewOver } from "../src/ads-preview";
import { queuedMessages } from "../src/client-messages";
import { C, ORDER, rig } from "./ads-kit";

const plan = (): AdsPlan => ({ id: "o-plan1", monthlyAed: 3000,
  totalAed: 1140, startDate: "2026-12-26", platforms: [
    { platform: "youtube", adAccountId: "a", dailyAed: 19, days: 30,
      totalAed: 570 },
    { platform: "meta", adAccountId: "b", dailyAed: 19, days: 30,
      totalAed: 570 }] });
const run = (bid?: unknown) => ({ client: "c", order: "o",
  cfg: { form: { goal: "visits" } }, p: bid ? { bid } : {},
  s: {}, e: { ports: {} } }) as never;

describe("the click cap of an ads plan", () => {
  it("is asked for YouTube alone and kept with its reason", async () => {
    const bid = vi.fn(async () => ({ aed: 1.2, why: "a local bakery" }));
    const p = plan();
    await setBids(run(bid), p);
    expect(bid).toHaveBeenCalledTimes(1);
    expect(p.platforms[0]!.bid).toEqual({ aed: 1.2, why: "a local bakery" });
    expect(p.platforms[1]!.bid).toBeUndefined();
    await setBids(run(bid), p);
    expect(bid).toHaveBeenCalledTimes(1);
  });
  it.each([{ aed: 0, why: "x" }, { aed: 20, why: "x" },
    { aed: NaN, why: "x" }, { aed: 1, why: " " }])(
    "refuses %o", async (said) => {
      await expect(setBids(run(async () => said), plan()))
        .rejects.toThrow(/click/);
    });
  it("makes no plan line without a specialist", async () => {
    await expect(setBids(run(), plan())).rejects.toThrow(/specialist/);
  });
});

describe("the mail that shows a YouTube ad", () => {
  it("says the film is not shown and gives its link", async () => {
    const r = rig(), link = "https://youtu.be/dQw4w9WgXcQ";
    const port = adsPreviewOver(r.e as never, async () => [{
      id: "cr-youtube", platform: "youtube", film: link,
      text: { en: "Warm bread", ar: "" } }]);
    await port.show(C, ORDER, { ...plan(), platforms: [
      plan().platforms[0]!] });
    const mail = (await queuedMessages(r.e.records, C))
      .find((m) => m.key.endsWith("/shown"))!;
    expect(mail.en).toContain(link);
    expect(mail.en).toContain("not shown");
  });
});

describe("the earlier figures of one Google account", () => {
  const read = async (youtube: string) => {
    const asked: string[] = [];
    const own = (platform: string, adAccountId: string) => ({ platform,
      adAccountId, accountId: "x", owned: true });
    const r = { client: "c", order: "o", s: { asked: [] } as never,
      cfg: { periodStart: "2026-12-26", form: { platforms: [
        { platform: "google" }, { platform: "youtube" }] } },
      p: { accounts: { linked: async () => [own("google", "111"),
        own("youtube", youtube)] }, run: { totals: async (
        _c: string, _o: string, x: string) => { asked.push(x);
        return { spendAed: 100 }; } } } };
    await link(r as never);
    return asked;
  };
  it("are read once, not once for Search and again for YouTube",
    async () => {
      expect(await read("111")).toEqual(["google"]);
    });
  it("are read for each of two accounts", async () => {
    expect(await read("222")).toEqual(["google", "youtube"]);
  });
});
