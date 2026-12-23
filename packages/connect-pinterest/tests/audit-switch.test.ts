// A switch Pinterest only half did is never reported as done.
import { describe, expect, it } from "vitest";
import { CLIENT, START, at, body, healthy, json, link, rig }
  from "./kit";
import type { Handler } from "./kit";

const ACCT = "549755885175";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
const CR2 = "7d0a0000-0000-4000-8000-0000000000c2";
const KEY = (n: number) => `pin-ads-key-${String(n).padStart(8, "0")}`;

type Call = { method: string; edge: string; body: any };
type Opts = { currency?: string; live?: boolean; dropGroups?: number;
  stuck?: { edge?: string };
  now?: { daily_spend_cap?: number; lifetime_spend_cap?: number } };

/** A scripted Pinterest that takes ad writes and says what it got. */
function ads(o: Opts = {}) {
  const calls: Call[] = [];
  let n = 100, dropped = 0;
  const made: Record<string, string[]> = { ad_groups: [], ads: [] };
  const edge = (u: URL) => u.pathname.replace(
    new RegExp(`^/v5/ad_accounts/${ACCT}/?`), "");
  const make = (m: string): Handler => at(m, /^ad_accounts\/\d+\/\w+$/,
    (u, r) => {
      const e = edge(u), b = body(r);
      calls.push({ method: m, edge: e, body: b });
      if (m === "PATCH" && o.stuck?.edge === e) return json(200, { items:
        b.map((x: any) => ({ data: { id: x.id, status: "ACTIVE" },
          exceptions: [{ code: 1, message: "could not be updated" }] })) });
      if (e === "ad_groups" && dropped < (o.dropGroups ?? 0)) {
        dropped += 1; throw new Error("connection reset");
      }
      return json(200, { items: b.map((x: any) => {
        const id = String(++n);
        made[e]?.push(id);
        return { data: { id, status: o.live && e === "campaigns"
          && m === "POST" ? "ACTIVE" : x.status } };
      }) });
    });
  const list = (e: string): Handler => at("GET", `ad_accounts/${ACCT}/${e}`,
    () => json(200, { items: (made[e] ?? []).map((id) => ({ id,
      status: "PAUSED" })) }));
  const handlers: Handler[] = [...healthy(),
    at("GET", `ad_accounts/${ACCT}`, () => json(200,
      { id: ACCT, currency: o.currency ?? "AED" })),
    at("GET", `ad_accounts/${ACCT}/campaigns`, () => json(200, { items: [
      { id: "101", status: "PAUSED", daily_spend_cap: 50_000_000,
        ...o.now }] })),
    list("ad_groups"), list("ads"), make("POST"), make("PATCH")];
  return { calls, handlers };
}

const aud = (over: object = {}) => ({ id: AUD, client: CLIENT,
  platform: "pinterest", name: "UAE bakery lovers", source: "targeting",
  targeting: { locations: ["Dubai", "Sharjah"], languages: [],
    interests: [], ageMin: 21, ageMax: 40 }, settings: {}, ...over });

const spec = (settings: object = {}, common: object = {}): any => ({
  id: SPEC, client: CLIENT, period: "2026-12-01-31d",
  statusAtCreation: "paused",
  common: { objective: "traffic", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR1, CR2], tracking: { utm: {} }, ...common },
  platform: { platform: "pinterest-ads", settings: { limit: "500.00",
    adAccountId: ACCT, pins: { [CR1]: "1001", [CR2]: "1002" },
    ...settings } } });

async function ready(o: Opts = {}, phase: number | null = 4,
  a: object = aud()) {
  const h = ads(o);
  const r = rig(h.handlers, (host) => ({ ads: { store: host.ports.store,
    ...(phase === null ? {} : { phase }) } }) as never);
  await link(r);
  await r.host.ports.store.create(CLIENT, "audience-spec", a);
  const w = r.host.capabilities.worker;
  const make = (key: number, s = spec()) => (r.connector as any)
    .createCampaign(w, CLIENT, { idempotencyKey: KEY(key), spec: s });
  return { r, h, w, make, c: r.connector as any };
}
const writes = (h: ReturnType<typeof ads>) => h.calls.map((c) =>
  `${c.method} ${c.edge}`);

describe("pausing a campaign", () => {
  it.each(["campaigns", "ad_groups", "ads"])(
    "is refused when an item of %s stays on", async (edge) => {
      const stuck: { edge?: string } = {};
      const x = await ready({ stuck });
      const made: any = await x.make(1);
      await x.r.host.ports.store.create(CLIENT, "platform-campaign",
        made.campaign);
      stuck.edge = edge;
      const a: any = await x.c.pause(x.w, CLIENT,
        { idempotencyKey: KEY(9), campaignId: made.campaign.id });
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("could not be updated");
    });
});
