// The demo store of the owner's screens: three made-up clients, seven
// orders in different stages, agent runs, cost lines from usage
// records, and support entries. Fictional; no real name, address or
// figure. It lives here, a test fixture, and never in jobs/.
import type { FixtureStore } from "../src/server/owner/fixture";
import type { Kind } from "../src/owner/records";
import { seeded } from "./owner-fixture";
import { DEMO_CLIENTS, demoViews } from "./owner-demo-views";

type Rec = Record<string, unknown>;
const order = (id: string, client: string, tier: string, service: string,
  start: string, end: string, state: string, stage: string): Rec =>
  ({ id, client, tier, service, period: { start, end }, state, stage,
    ...(state === "paid" ? { paidAt: `${start}T10:00:00.000Z` } : {}) });

const ORDERS: Rec[] = [
  order("harbour-loaf-2026-12-01-30d", "harbour-loaf", "standard",
    "organic-social", "2026-12-01", "2026-12-30", "paid", "production"),
  order("harbour-loaf-2026-12-08-30d", "harbour-loaf", "standard",
    "website", "2026-12-08", "2027-01-06", "paid", "planning"),
  order("harbour-loaf-2026-12-18-30d", "harbour-loaf", "starter",
    "paid-social", "2026-12-18", "2027-01-16", "paid", "execution"),
  order("meridian-smile-2026-12-05-30d", "meridian-smile", "standard",
    "search-keywords", "2026-12-05", "2027-01-03", "paid", "strategy"),
  order("meridian-smile-2026-11-05-30d", "meridian-smile", "starter",
    "paid-search", "2026-11-05", "2026-12-04", "payment-failed",
    "onboarding"),
  order("dune-atelier-2026-12-20-30d", "dune-atelier", "starter",
    "organic-social", "2026-12-20", "2027-01-18", "awaiting-payment",
    "onboarding"),
  order("dune-atelier-2026-12-14-30d", "dune-atelier", "standard",
    "website", "2026-12-14", "2027-01-12", "paid", "execution"),
];

/** One usage record: a paid call or fee on an order. */
const cost = (order: string, kind: string, provider: string,
  day: string, micros: number, agent: string | null = null): Rec =>
  ({ order, kind, provider, agent, recordedAt: `${day}T11:00:00.000Z`,
    cost: String(micros) });

const o = (n: number) => (ORDERS[n] as Rec).id as string;
const COSTS: Rec[] = [
  cost(o(0), "models", "anthropic", "2026-12-02", 312000, "copywriter"),
  cost(o(0), "models", "anthropic", "2026-12-09", 268000, "copywriter"),
  cost(o(0), "pictures", "fal", "2026-12-10", 160000, "graphic-designer"),
  cost(o(0), "pictures", "fal", "2026-12-17", 240000, "graphic-designer"),
  cost(o(0), "voice", "elevenlabs", "2026-12-12", 90000),
  cost(o(1), "models", "anthropic", "2026-12-09", 410000, "web-designer"),
  cost(o(1), "hosting", "render", "2026-12-15", 70000),
  cost(o(1), "pictures", "fal", "2026-12-16", 320000, "graphic-designer"),
  cost(o(2), "models", "anthropic", "2026-12-19", 205000, "ppc-specialist"),
  cost(o(2), "pictures", "fal", "2026-12-20", 330000, "graphic-designer"),
  cost(o(3), "models", "anthropic", "2026-12-06", 355000,
    "marketing-strategist"),
  cost(o(3), "models", "anthropic", "2026-12-18", 530000,
    "marketing-strategist"),
  cost(o(3), "other", "keyword-data", "2026-12-07", 120000),
  cost(o(6), "models", "anthropic", "2026-12-15", 290000, "web-designer"),
  cost(o(6), "pictures", "fal", "2026-12-17", 450000,
    "graphic-designer"),
  cost(o(6), "video", "fal", "2026-12-19", 780000, "motion-designer"),
  cost(o(6), "hosting", "render", "2026-12-19", 70000),
  cost(o(5), "models", "anthropic", "2026-12-20", 90000,
    "client-onboarding"),
];

const run = (id: string, task: string, agent: string, model: string,
  state: string, day: string, micros: number): Rec =>
  ({ id, task, agent, model, state, startedAt: `${day}T09:05:00.000Z`,
    actualCost: String(micros) });

const RUNS: Record<string, Rec[]> = {
  "harbour-loaf": [
    run("ra1", "a1", "copywriter", "sonnet-5-5", "done", "2026-12-10",
      300000),
    run("ra2", "a1", "copywriter", "sonnet-5-5", "failed", "2026-12-10",
      120000),
    run("ra3", "a2", "graphic-designer", "sonnet-5-5", "done",
      "2026-12-17", 610000)],
  "meridian-smile": [
    run("rb1", "b1", "marketing-strategist", "sonnet-5-5", "done",
      "2026-12-18", 530000)],
  "dune-atelier": [
    run("rc1", "c1", "client-onboarding", "haiku-5-5", "done",
      "2026-12-20", 90000)],
};

const entry = (id: string, kind: string, words: string, state: string,
  at: string, page: string): Rec => ({ id, kind, words, state, at, page,
  lang: "en", heldForPerson: kind === "complaint" });

const SUPPORT: Record<string, Rec[]> = {
  "harbour-loaf": [entry("tk-1", "complaint", "A post went out with the "
    + "wrong opening hours", "open", "2026-12-19T09:30:00.000Z",
  "/client/job/C-0001-J001")],
  "meridian-smile": [
    entry("tk-2", "stuck", "How do I change the sign-in e-mail?",
      "closed", "2026-12-12T11:00:00.000Z", "/client/account"),
    entry("tk-3", "complaint", "The first draft arrived a day late",
      "open", "2026-12-20T06:45:00.000Z", "/client/job/C-0002-J001")],
  "dune-atelier": [entry("tk-4", "stuck", "Can the posts be in Arabic "
    + "only?", "open", "2026-12-20T07:30:00.000Z", "/client")],
};

const AT = "2026-12-20T08:00:00.000Z";
const standingRow = (c: number, standing: string, alarms: number) => ({
  client: DEMO_CLIENTS[c]!.client, nameEn: DEMO_CLIENTS[c]!.nameEn,
  nameAr: DEMO_CLIENTS[c]!.nameAr, standing, targets: [],
  openAlarms: alarms, oldestDays: alarms ? 3 : 0, escalated: 0 });

/** The whole demo store, as the fixture file holds it. */
export function demoStore(): FixtureStore {
  const base = seeded();
  const records: FixtureStore["records"] = {};
  for (const c of DEMO_CLIENTS.map((x) => x.client)) {
    const per: Partial<Record<Kind, unknown[]>> = {
      "signup-order": ORDERS.filter((r) => r.client === c),
      "agent-run": RUNS[c] ?? [], "help-ticket": SUPPORT[c] ?? [],
      "cost-entry": [] };
    records[c] = per;
  }
  for (const r of COSTS) {
    const id = String(r.order);
    const client = DEMO_CLIENTS.find((c) => id.startsWith(c.client))!;
    (records[client.client]!["cost-entry"] as Rec[]).push(r);
  }
  return { note: "Made-up demo data for the owner's screens. Fictional.",
    clients: DEMO_CLIENTS, views: demoViews(),
    standing: [standingRow(0, "behind", 2), standingRow(1, "on-the-path",
      0), standingRow(2, "not-read", 0)] as FixtureStore["standing"],
    firstShot: base.firstShot, health: base.health === null ? null
      : { ...base.health, snapshot: { ...base.health.snapshot, at: AT,
        grants: [{ client: "harbour-loaf", connector: "meta",
          expiresAt: "2027-01-28T00:00:00.000Z" },
        { client: "meridian-smile", connector: "google",
          expiresAt: "2026-12-30T00:00:00.000Z" }] },
        alerts: base.health.alerts.map((a) => ({ ...a,
          client: "harbour-loaf" })) },
    records };
}
