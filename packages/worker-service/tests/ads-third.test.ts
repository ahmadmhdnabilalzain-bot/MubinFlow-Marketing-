// Paid ads where something goes wrong or changes: a refused restart, an
// asked change to an ad, a new plan's words, a share changed after
// another platform started.
import { describe, expect, it } from "vitest";
import { StartRefused } from "../src";
import { adsCrisisJobs, CRISIS } from "../src/ads-crisis";
import { adsPreviewOver } from "../src/ads-preview";
import { adsRunJobs } from "../src/ads-run";
import { at, C, ORDER, rig, FORM } from "./ads-kit";
import { approved, world } from "./ads-switch-kit";

type State = { step: string; creatives: Record<string, { status: string;
  creative: { text: { en: string } } }>; launched: object;
  plan: { id: string; platforms: { platform: string }[] } };
const state = async (r: { records: { get<T>(c: string, k: string):
  Promise<T | undefined> } }) => (await r.records.get<State>("ads-order",
  `${C}/${ORDER}`))!;

describe("a restart one platform refuses", () => {
  it("keeps the lift, starts the other and says which did not",
    async () => {
      const w = world(["meta", "tiktok"]);
      await approved(w, ["meta", "tiktok"]);
      await w.pass(at(4));
      const alarm = { key: "a1", subject: "meta", level: 2,
        raisedAt: at(5), figures: "", routeToAccountManager: false };
      const lifts: unknown[] = [];
      const deps = { baseline: async () => undefined,
        lifts: async () => lifts as never };
      await w.records.put(CRISIS, `${C}/${ORDER}`, { alarms: [alarm],
        paused: {}, pending: ["meta", "tiktok"], lifted: {}, seenLifts: [],
        log: [], held: [] });
      await adsCrisisJobs(w.e, w.ports, deps, C, at(6));
      expect([...w.state.values()]).toEqual(["paused", "paused"]);
      const start = w.ports.writers.meta!.start;
      w.ports.writers.meta!.start = async () => {
        throw new StartRefused("ended", "the last day has passed");
      };
      lifts.push({ id: "l1", at: at(7), by: "Sara", signedInAs: C,
        alarm: "a1" });
      await adsCrisisJobs(w.e, w.ports, deps, C, at(8));
      const kept = await w.records.get<{ alarms: { clearedAt?: string }[] }>(
        CRISIS, `${C}/${ORDER}`);
      expect(kept!.alarms[0]!.clearedAt).toBe(at(7));
      expect(w.state.get("tiktok-c1")).toBe("live");
      expect(w.state.get("meta-c1")).toBe("paused");
      expect((await w.records.list("senior-queue")).length)
        .toBeGreaterThan(0);
      const said = (await w.msgs()).map((m) => m.en).join(" ");
      expect(said).toContain("have not started again yet");
      expect(said).not.toContain("Your ads start again");
      w.ports.writers.meta!.start = start;
    });
});

describe("a change the client asks", () => {
  const asked = async (rewrite?: boolean) => {
    const r = rig();
    if (rewrite) r.ports.preview.rewrite = async (_c, _o, old, note) =>
      ({ ...old, text: { en: `Fresh bread, ${note}`, ar: "خبز" } });
    await r.pay();
    r.st.linked = [{ platform: "meta", accountId: "meta-1", username: "b",
      owned: true }, { platform: "tiktok", accountId: "tiktok-1",
      username: "b", owned: true }];
    await r.tick(at(0));
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    r.act({ kind: "revise", creative: "cr-meta", note: "say Sharjah" });
    await r.tick(at(1));
    await r.tick(at(24 * 10));
    return r;
  };
  it("is never approved by silence while the words are old", async () => {
    const r = await asked();
    expect((await state(r)).creatives["cr-meta"]!.status)
      .not.toBe("approved");
    expect(r.log.filter((l) => l === "build:meta")).toEqual([]);
    expect(JSON.stringify(await r.records.list("senior-queue")))
      .toContain("say Sharjah");
  });
  it("is written again where a writer is joined", async () => {
    const r = await asked(true);
    expect((await state(r)).creatives["cr-meta"]!.creative.text.en)
      .toBe("Fresh bread, say Sharjah");
  });
});

describe("a plan made again", () => {
  it("shows the words already made, not new ones", async () => {
    const r = rig();
    let made = 0;
    const port = adsPreviewOver(r.e, async (_c, _o, plan) => {
      made += 1;
      return plan.platforms.map((p) => ({ id: `cr-${p.platform}`,
        platform: p.platform, text: { en: `words ${made}`, ar: "خ" } }));
    });
    const plan = (id: string) => ({ id, monthlyAed: 3000, totalAed: 3000,
      startDate: "2026-12-02", platforms: [{ platform: "meta" as const,
        adAccountId: "a", dailyAed: 100, days: 30, totalAed: 3000 }] });
    const first = await port.show(C, ORDER, plan("p1"));
    const next = await port.show(C, ORDER, plan("p2"), first.creatives);
    expect(next.creatives).toEqual(first.creatives);
    expect(made).toBe(1);
  });
});

describe("a budget changed after one platform started", () => {
  it("does not start the other on the old sum, and says so", async () => {
    const r = rig();
    r.st.linked = [{ platform: "meta", accountId: "meta-1", username: "b",
      owned: true }, { platform: "tiktok", accountId: "tiktok-1",
      username: "b", owned: true }];
    // refused before the platform was asked: it never started
    r.ports.writers.tiktok!.start = async () => {
      throw new StartRefused("refused", "not taken");
    };
    await r.pay();
    await r.tick(at(0));
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    await r.tick(at(1));
    r.act({ kind: "approve-money", plan: `${ORDER}-plan1`, totalAed: 12000,
      at: at(3) });
    await r.tick(at(4));
    r.st.form = { ...FORM, adBudget: { monthlyAed: 6000,
      paidTo: "platforms" } };
    await r.tick(at(5));
    const s = await state(r);
    expect(s.plan.platforms.map((p) => p.platform)).toEqual(["meta"]);
    expect((await r.msgs()).map((m) => m.en).join(" "))
      .toContain("did not start this one");
    await adsRunJobs(r.e, r.ports, C, at(48), true);
  });
});
