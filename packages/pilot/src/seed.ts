// Puts the client's own records in the host from the decisions file:
// the contract's sample records for what the file does not say, the
// file's choices over them, and the demo platforms it links. The
// profile is written last, so a profile means the seeding was whole.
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

function records(d: Decisions): [MarketingCollection, Rec][] {
  const c = d.choices ?? {};
  const mine = (name: string, more: Rec | undefined, extra: Rec = {}):
    Rec => ({ ...marketingFixture(name), client: d.client, ...extra,
    ...(more ?? {}) });
  return [
    ["switch", mine("switch", undefined, { review: "on",
      planApproved: false, pauses: [], level: 0, changedAt:
      new Date().toISOString(), changedBy: setter(d) })],
    ["period-budget", mine("period-budget", c.periodBudget,
      { period: d.period, ...daysOf(d) })],
    ["content-choice", mine("content-choice", c.contentChoice)],
    ["scope", mine("scope", c.scope, { period: d.period })],
    ["settings", mine("client-settings", c.settings)],
    ["cost-table", marketingFixture("cost-table")],
    ["default-mix", marketingFixture("default-mix")],
    ["profile", mine("client-profile", c.profile)],
  ];
}

/** Seeds the client once; a folder that has its profile is left. */
export async function seedClient(p: Pilot, d: Decisions):
  Promise<{ ok: true; seeded: boolean } | { ok: false; message: string }> {
  const { store, connector } = p.ports;
  const held = await store.get(d.client, "profile", d.client);
  if (held.ok) return { ok: true, seeded: false };
  const fail = (what: string, m: string) =>
    ({ ok: false as const, message: `seeding ${what}: ${m}` });
  for (const [collection, rec] of records(d)) {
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
  for (const platform of d.platforms ?? demo) {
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
  const profile = records(d).find((r) => r[0] === "profile") as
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
