import { describe, expect, it } from "vitest";
import { mapSpendCampaigns } from "../../src/marketing/spend-campaign-map";
import { newSpendAlarms, storeSpendAlarms }
  from "../../src/marketing/spend-alarm-store";
import type { SpendAlarmStore }
  from "../../src/marketing/spend-alarm-store";
import { spendWatchStored } from "../../src/marketing/spend-watch";
import type { SpendDay, SpendPlan }
  from "../../src/marketing/spend-watch-types";

const plan: SpendPlan = { campaignId: "ours-1", currency: "AED",
  startDate: "2026-03-01", endDate: "2026-03-10", dailyCap: 150 };
const row = (id: string, date: string, spend: number): SpendDay => ({
  date, platform: "tiktok", campaignId: id, campaignName: "Spring",
  spend, currency: "AED", impressions: 1000, clicks: 50, conversions: 2 });
const lookup = (_p: string, id: string) => id === "p-1" ? "ours-1"
  : undefined;
const memory = (open: string[] = []) => {
  const saved: string[] = [];
  const store: SpendAlarmStore = {
    openKeys: async () => open,
    save: async (a) => {
      for (const x of a) saved.push(`${x.kind}/${x.subject}`);
    },
  };
  return { store, saved };
};

describe("campaign mapping", () => {
  it("turns platform ids into ours", async () => {
    const r = await mapSpendCampaigns([row("p-1", "2026-03-01", 10)], lookup);
    expect(r.ok && r.rows[0]?.campaignId).toBe("ours-1");
  });
  it("refuses unmapped ids in plain words, naming each", async () => {
    const r = await mapSpendCampaigns([row("p-1", "2026-03-01", 10),
      row("p-9", "2026-03-01", 10), row("p-9", "2026-03-02", 10)], lookup);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe("unmapped-campaign");
      expect(r.message).toContain("tiktok/p-9");
      expect(r.message.match(/p-9/g)).toHaveLength(1);
    }
  });
  it("accepts an async lookup", async () => {
    const r = await mapSpendCampaigns([row("p-1", "2026-03-01", 10)],
      async () => "ours-1");
    expect(r.ok).toBe(true);
  });
});

describe("stored alarms", () => {
  const rows = [row("p-1", "2026-03-01", 200)];
  it("stores a new alarm once", async () => {
    const { store, saved } = memory();
    const r = await spendWatchStored("c", [plan], rows, "2026-03-01",
      "2026-03-01T10:00:00Z", { lookup, store });
    expect(r.ok && r.alarms.map((a) => a.kind)).toContain("spend-daily-cap");
    expect(saved).toContain("spend-daily-cap/ours-1");
  });
  it("does not repeat an alarm already open", async () => {
    const { store, saved } = memory(["spend-daily-cap/ours-1"]);
    const r = await spendWatchStored("c", [plan], rows, "2026-03-01",
      "2026-03-01T10:00:00Z", { lookup, store });
    expect(r.ok && r.alarms).toHaveLength(0);
    expect(saved).toHaveLength(0);
  });
  it("stores nothing when a campaign is unmapped", async () => {
    const { store, saved } = memory();
    const r = await spendWatchStored("c", [plan],
      [row("p-9", "2026-03-01", 200)], "2026-03-01", "x",
      { lookup, store });
    expect(r.ok).toBe(false);
    expect(saved).toHaveLength(0);
  });
  it("drops repeats inside one batch", async () => {
    const a = { kind: "spend-pace", subject: "s" } as never;
    expect(newSpendAlarms([a, a], [])).toHaveLength(1);
    const { store, saved } = memory();
    await storeSpendAlarms(store, "c", []);
    expect(saved).toHaveLength(0);
  });
});
