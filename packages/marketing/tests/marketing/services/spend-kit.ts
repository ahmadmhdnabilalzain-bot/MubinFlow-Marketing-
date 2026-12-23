// A campaign of ours in the records, and Sync's real spend read run
// over a real connector with scripted platform answers.
import { randomUUID } from "node:crypto";
import { syncReadSpend } from
  "../../../src/marketing/services/sync-spend-read";

const AT = "2026-12-01T06:00:00.000Z";

export async function ourCampaign(store: any, client: string,
  platform: string, platformId: string, settings: object) {
  const id = randomUUID(), spec = randomUUID();
  const made = await store.create(client, "campaign-spec", { id: spec,
    client, period: "2026-12-01-31d", statusAtCreation: "paused",
    common: { objective: "sales", total: "400.00",
      budget: { amount: "50.00", per: "day" }, schedule: {
        start: "2026-12-01T08:00:00.000Z",
        end: "2026-12-07T08:00:00.000Z" }, audiences: [randomUUID()],
      placements: ["feed"], bidding: { strategy: "lowest-cost" },
      creative: [randomUUID()], tracking: { utm: {} } },
    platform: { platform, settings } });
  if (!made.ok) throw new Error(`spec: ${made.code}`);
  const kept = await store.create(client, "platform-campaign", { id,
    client, platform, platformCampaignIdData: platformId, spec,
    total: "400.00", totalEnforced: false, state: "active",
    createdAt: AT });
  if (!kept.ok) throw new Error(`campaign: ${kept.code}`);
  return id;
}

/** Runs the read and returns what it kept. */
export async function readIntoRecords(ports: any, connector: any,
  client: string) {
  const p = { ...ports, connector };
  const out = await syncReadSpend(p, async () => true, client,
    "2026-12-01-31d", ["2026-12-01", "2026-12-07"]);
  const list = await ports.store.list(client, "spend-entry");
  const entries = list.ok ? list.records.map((r: any) => r.record) : [];
  return { out, entries: entries.map((e: any) => ({ platform: e.platform,
    campaign: e.campaign, day: e.day, aed: e.aed }))
    .sort((a: any, b: any) => a.day < b.day ? -1 : 1) };
}
