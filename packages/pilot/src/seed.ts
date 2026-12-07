// Puts the client's own records in the host from the decisions file:
// the contract's sample records for what the file does not say, the
// file's choices over them, and the demo platforms it links. The
// profile is written last, so a profile means the seeding was whole.
import { marketingMayAdvertise } from "@payroll/contract";
import { marketingScope } from "@payroll/engine/marketing";
import {
  marketingDemoCapabilities, marketingFixture,
  MARKETING_DEMO_PLATFORMS, type MarketingCollection,
} from "@payroll/marketing/marketing";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Decisions } from "./decisions";
import type { Pilot } from "./host";

type Rec = Record<string, unknown>;

/** The person the first switch is put down to: whoever gave the
 * intake, else the first person named. */
function setter(d: Decisions) {
  return d.people[d.intake?.by ?? ""] ?? Object.values(d.people)[0];
}

/** The days the client asked for, stored on the period budget. */
function daysOf(d: Decisions): { days?: number } {
  const days = d.choices?.days ?? d.intake?.days;
  return days === undefined ? {} : { days };
}

function sampleRecords(d: Decisions): [MarketingCollection, Rec][] {
  const c = d.choices ?? {};
  const mine = (name: string, more: Rec | undefined, extra: Rec = {}):
    Rec => ({ ...marketingFixture(name), client: d.client, ...extra,
    ...(more ?? {}) });
  return [
    ["period-budget", mine("period-budget", c.periodBudget,
      { period: d.period, ...daysOf(d) })],
    ["content-choice", mine("content-choice", c.contentChoice)],
    ["scope", mine("scope", c.scope, { period: d.period })],
    ["settings", mine("client-settings", c.settings)],
    ["profile", mine("client-profile", c.profile)],
  ];
}

const paidOf = (profile: Rec) => {
  const v = (profile["regulated"] as { verdict?: string } | undefined)
    ?.verdict;
  return v === undefined ? "unknown" as const
    : marketingMayAdvertise(profile as never) ? "allowed" as const
      : "prohibited" as const;
};

/** What the file says and nothing else: no sample under it. */
function ownRecords(d: Decisions):
  { ok: true; list: [MarketingCollection, Rec][] }
  | { ok: false; message: string } {
  const c = d.choices ?? {};
  if (!c.profile) return { ok: false, message: "the file gives no profile "
    + "(choices.profile); a client's profile is never taken from a sample" };
  if (!c.contentChoice) return { ok: false, message: "the file gives no "
    + "content choice (choices.contentChoice), \"experts\" or ticked "
    + "kinds; none is taken from a sample" };
  const own = { client: d.client };
  const choice = { ...own, ...c.contentChoice };
  const budget: Rec | null = c.periodBudget
    ? { ...own, period: d.period, ...daysOf(d), ...c.periodBudget } : null;
  const scope = c.scope ? { ...own, period: d.period, ...c.scope }
    : marketingScope({ client: d.client, period: d.period,
      ...(budget ? { budgets: (budget as Rec)["budgets"] as never } : {}),
      ticked: [], connections: [],
      capabilities: marketingDemoCapabilities({}).map((x) => ({
        platform: x.platform, offered: x.offered,
        ...(x.contentKind === undefined ? {}
          : { contentKind: x.contentKind }) })),
      choice: choice as never, paidAdvertising: paidOf(c.profile) });
  if ("ok" in scope && scope.ok === false) {
    return { ok: false, message: "the scope cannot be worked out: "
      + String(scope.message) };
  }
  const record = "ok" in scope && scope.ok ? scope.scope : scope;
  return { ok: true, list: [
    ...(budget ? [["period-budget", budget] as [MarketingCollection, Rec]]
      : []),
    ["content-choice", choice], ["scope", record as Rec],
    ["settings", { ...own, replies: null, arabicCheck: true,
      changedAt: new Date().toISOString(), ...(c.settings ?? {}) }],
    ["profile", { ...own, ...c.profile }]] };
}

/** Operator data: the published figures a projection may lean on. The
 * rows are the operator's, entered in the file's `publishedFigures`
 * (each with its address and the day it was read, and going stale);
 * none is written for a real client until the operator enters them. A
 * sample client holds one made-up row, marked as such. */
function publishedOf(d: Decisions): Rec {
  const made = { measure: "cost for a thousand reached",
    platform: "instagram", low: 12, high: 20, unit: "aed",
    address: "https://example.com/made-up-rates",
    readOn: new Date().toISOString().slice(0, 10), validDays: 90,
    note: "made up for tests and demonstrations: not a real figure" };
  return { version: 1, updatedOn: new Date().toISOString().slice(0, 10),
    rows: d.publishedFigures ?? (d.sample === true ? [made] : []) };
}

function records(d: Decisions) {
  const head = (): [MarketingCollection, Rec][] => [
    ["switch", { ...marketingFixture("switch"), client: d.client,
      review: "on", planApproved: false, pauses: [], level: 0,
      changedAt: new Date().toISOString(), changedBy: setter(d) }],
    ["cost-table", (d.costTable
      ?? marketingFixture("cost-table")) as Rec],
    ["published-figures", publishedOf(d)],
    ["default-mix", marketingFixture("default-mix")]];
  const rest = d.sample === true ? { ok: true as const,
    list: sampleRecords(d) } : ownRecords(d);
  return rest.ok ? { ok: true as const, list: [...head(), ...rest.list] }
    : rest;
}

/** Seeds the client once; a folder that has its profile is left. */
export async function seedClient(p: Pilot, d: Decisions):
  Promise<{ ok: true; seeded: boolean } | { ok: false; message: string }> {
  const { store, connector } = p.ports;
  const held = await store.get(d.client, "profile", d.client);
  if (held.ok) return { ok: true, seeded: false };
  const fail = (what: string, m: string) =>
    ({ ok: false as const, message: `seeding ${what}: ${m}` });
  const all = records(d);
  if (!all.ok) return fail("the records", all.message);
  for (const [collection, rec] of all.list) {
    if (collection === "profile") break;
    const w = await store.create(d.client, collection,
      rec as never);
    if (!w.ok && w.code !== "exists") return fail(collection, w.message);
  }
  for (const c of marketingDemoCapabilities({})) {
    const w = await store.create(d.client, "capability", c);
    if (!w.ok && w.code !== "exists") return fail("capability", w.message);
  }
  const demo: string[] = Object.values(MARKETING_DEMO_PLATFORMS);
  const consents = [{ wording: "Automated posting is allowed.",
    givenAt: new Date().toISOString() }];
  for (const platform of d.platforms ?? (d.sample ? demo : [])) {
    // a platform linked for real is linked by `linkReal`, not here
    if (p.real.includes(platform)) continue;
    if (!demo.includes(platform)) {
      return fail("platform", `${platform} is not a demo platform`);
    }
    const had = await store.get(d.client, "connection", platform);
    if (had.ok) continue;
    const l = await connector.link(p.host.capabilities.link, d.client,
      { platform: platform as never, wayIn: "operator-app", consents,
        credential: `demo-${randomBytes(16).toString("hex")}`,
        accountLabelData: "demo-account" });
    if (!l.ok) return fail(platform, l.message);
  }
  const docs = await beforeRun(p, d);
  if (!docs.ok) return docs;
  const profile = all.list.find((r) => r[0] === "profile") as
    [MarketingCollection, Rec];
  const w = await store.create(d.client, "profile", profile[1] as never);
  return w.ok || w.code === "exists" ? { ok: true, seeded: true }
    : fail("profile", w.message);
}

/** Stores the documents the file says existed before the run. */
async function beforeRun(p: Pilot, d: Decisions):
  Promise<{ ok: true } | { ok: false; message: string }> {
  for (const f of d.documents ?? []) {
    const abs = path.resolve(p.folder, f.path);
    if (!abs.startsWith(path.resolve(p.folder) + path.sep)) {
      return { ok: false, message: `${f.path} lies outside the folder` };
    }
    let doc: { envelope: Rec; body: unknown };
    try { doc = JSON.parse(readFileSync(abs, "utf8")); } catch {
      return { ok: false, message: `${f.path} cannot be read` };
    }
    const w = await p.ports.store.create(d.client, "document", {
      client: d.client, body: doc.body,
      ...(f.period ? { period: f.period } : {}),
      ...(f.key ? { key: f.key } : {}),
      envelope: { ...doc.envelope, client: d.client } } as never);
    if (!w.ok && w.code !== "exists") {
      return { ok: false, message: `${f.path}: ${w.message}` };
    }
  }
  return { ok: true };
}
