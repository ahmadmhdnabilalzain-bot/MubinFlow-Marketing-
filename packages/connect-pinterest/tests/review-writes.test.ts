// A lowering Pinterest refused in part is not done; a write whose
// answer could not be read is not sent a second time.
import { describe, expect, it } from "vitest";
import type { Handler } from "./kit";
import { at, CLIENT, json, link, rig, writer } from "./kit";

const ACCT = "549755885175";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const REC = "7d0a0000-0000-4000-8000-0000000000aa";

const plan = { id: SPEC, client: CLIENT, period: "2026-12-01-31d",
  statusAtCreation: "paused", common: { objective: "traffic",
    budget: { amount: "20.00", per: "day" }, total: "100.00",
    schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [SPEC],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [SPEC], tracking: { utm: {} } },
  platform: { platform: "pinterest-ads", settings: {} } };

async function world(handlers: Handler[]) {
  const r = rig([...handlers, ...writer().handlers], (host) => ({ ads: {
    store: host.ports.store, phase: 4 } }) as never);
  await link(r);
  return { r, w: r.host.capabilities.worker, c: r.connector as any };
}

describe("lowering a budget", () => {
  it("is refused when Pinterest refused the item", async () => {
    const x = await world([
      at("GET", `ad_accounts/${ACCT}/campaigns`, () => json(200, {
        items: [{ id: "101", daily_spend_cap: 50_000_000 }] })),
      at("PATCH", `ad_accounts/${ACCT}/campaigns`, () => json(200, {
        items: [{ exceptions: [{ message: "Budget too low" }] }] }))]);
    const made = await x.r.host.ports.store.create(CLIENT,
      "platform-campaign", { id: REC, client: CLIENT,
        platform: "pinterest-ads", platformCampaignIdData: `${ACCT}:101`,
        spec: SPEC, total: "300.00", totalEnforced: false,
        state: "paused", createdAt: "2026-12-07T09:00:00.000Z" });
    expect(made.ok).toBe(true);
    const a = await x.c.updateCampaign(x.w, CLIENT, { idempotencyKey:
      "key-lower-0001", campaignId: REC, spec: plan });
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("Budget too low");
  });
});

describe("a board whose answer was lost", () => {
  it("is not made a second time", async () => {
    let sent = 0;
    const x = await world([at("POST", "boards", () => {
      if (++sent === 1) throw new Error("socket hang up");
      return json(201, { id: "900" });
    })]);
    const make = () => x.c.createBoard(x.w, CLIENT, { idempotencyKey:
      "key-board-0001", board: { name: "Breads" } });
    expect((await make()).ok).toBe(false);
    const again = await make();
    expect(again).toMatchObject({ ok: false, code: "platform-error" });
    expect(again.message).toContain("was not seen");
    expect(sent).toBe(1);
  });
});
