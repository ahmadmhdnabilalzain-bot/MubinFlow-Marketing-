// What the queue, plan and switches tests share: documents of the
// contract's fixtures stored for the demo client, stored actions and
// releases built straight through the Store with the contract's
// shapes (M2a stores the real ones), and the three services.
import { readFileSync } from "node:fs";
import {
  MARKETING_LIFECYCLE, marketingPayloadHash,
} from "@payroll/contract";
import { marketingPlan, marketingQueue, marketingSwitches } from
  "../../../src/marketing";
import { action, uid } from "../kit";
import { rig, type Rig } from "./kit";

const DIR = new URL(
  "../../../../contract/tests/fixtures/marketing/", import.meta.url);

function expand(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(expand);
  if (v && typeof v === "object") {
    const lines = (v as Record<string, unknown>)["$lines"];
    if (Array.isArray(lines)) {
      return (lines as string[]).filter((l) => l !== "").join(" ");
    }
    return Object.fromEntries(Object.entries(v)
      .filter(([k]) => k !== "_from").map(([k, x]) => [k, expand(x)]));
  }
  return v;
}

/** The plan screen's documents, each as a signed-off, unreleased,
 * unapproved document of the client. */
export const PLAN_DOCS = ["budget-allocation", "creative-direction",
  "content-calendar", "community-rules", "lifecycle-map",
  "paid-media-plan"] as const;

/** The nth stored document of a fixture, signed off and dated. */
export function document(name: string, client: string, more = {}) {
  const d = expand(JSON.parse(readFileSync(new URL(`${name}.json`, DIR),
    "utf8"))) as { envelope: any; body: object };
  const { release: _r, clientApproval: _c, ...env } = d.envelope;
  const day = "2026-12-05";
  const envelope = { ...env, client, status: "signed-off", date: day,
    reviews: env.reviews.map((r: any) => ({ ...r, date: day })),
    signOff: env.signOff && { ...env.signOff, date: day },
    approval: undefined, ...more };
  if (envelope.approval === undefined) delete envelope.approval;
  const cadence = (MARKETING_LIFECYCLE as any)[name]?.cadence;
  const body: any = d.body;
  // the fixture's rules send alone, which only a level 2 release may
  if (name === "community-rules") body.machineBoundaries.sendAlone = [];
  return { client, envelope, body,
    ...(cadence === "once" ? {} : { period: "2026-12" }),
    ...(cadence === "weekly" ? { key: "2026-W49" } : {}),
    ...(["on-event", "per-campaign"].includes(cadence)
      ? { key: "campaign-1" } : {}) };
}

/** Stores the plan screen's documents, signed off. */
/** Prices each option as the product does: a price for each line, its
 * month, each category and the option's total. */
function pricedTiers(body: any) {
  const fils = (m: string) => Math.round(Number(m) * 100);
  const money = (n: number) => (n / 100).toFixed(2);
  for (const t of body?.tiers ?? []) {
    const cats = new Map<string, any>();
    let month = 0;
    for (const x of t.plan ?? []) {
      const n = Math.floor(x.perWeek * 30 / 7);
      x.priceEach = "10.00"; x.monthlyCount = n;
      x.monthTotal = money(1000 * n); month += 1000 * n;
      const k = `${x.presents}/${x.lengthSeconds ?? 0}`;
      const c = cats.get(k) ?? { presents: x.presents, monthlyCount: 0,
        sum: 0, ...(x.lengthSeconds ? { lengthSeconds: x.lengthSeconds }
          : {}) };
      c.monthlyCount += n; c.sum += 1000 * n; cats.set(k, c);
    }
    t.monthlyContent = money(month);
    t.categories = [...cats.values()].map(({ sum, ...c }) =>
      ({ ...c, total: money(sum) }));
    const services = (t.services ?? []).reduce((n: number, x: any) =>
      n + fils(x.priceMonthly ?? "0.00"), 0);
    t.totalMonthly = money(month + services + fils(t.monthlyBoosting
      ?? "0.00"));
  }
}

export async function storePlanDocs(r: Rig, only: readonly string[] =
  PLAN_DOCS) {
  for (const n of only) {
    const doc: any = document(n, r.client);
    // a recommendation is stored as a priced one: each option's total
    if (n === "agency-recommendation") pricedTiers(doc.body);
    const w = await r.host.ports.store.create(r.client, "document", doc);
    if (!w.ok) throw new Error(`${n}: ${w.message}`);
  }
}

/** A post the agent finished after the calendar's release. */
export async function storePost(r: Rig, n: number, more = {}) {
  const hash = marketingPayloadHash("post", { n });
  const a = action(n, r.client, { classId:
    "publish-post-made-after-calendar-release", agent: "social-media-manager",
  payload: { type: "post", ref: uid(900 + n), hash },
  platform: "instagram", item: { type: "calendar-slot", id: `slot-${n}` },
  carriesArabic: false, dueAt: "2026-12-08T06:00:00Z",
  notAfter: "2026-12-08T18:00:00Z", idempotencyKey: `key-post-${n}-demo`,
  allowedBy: { by: "awaiting", person: "client" }, ...more });
  const w = await r.host.ports.store.create(r.client, "action", a);
  if (!w.ok) throw new Error(w.message);
  return a;
}

/** Sets the switch as a test needs it. */
export async function setSwitch(r: Rig, part: object, c = r.client) {
  const cur = await r.host.ports.store.get(c, "switch", c);
  if (!cur.ok) throw new Error("no switch");
  const next = { ...cur.record, ...part };
  const { marketingLevelOf } = await import("@payroll/contract");
  const w = await r.host.ports.store.replace(c, "switch",
    { ...next, level: marketingLevelOf(next as never) }, cur.version);
  if (!w.ok) throw new Error(w.message);
}

/** The rig with the three services. */
export async function peopleRig(more: object = {}, stated?: any) {
  const r = await rig(more);
  const ports = r.ports as any;
  const queue = marketingQueue(ports, r.settings);
  const cap = r.host.capabilities.billing;
  const raw = marketingPlan(ports, r.billing, cap,
    stated ? { stated } : {});
  const plan = { approve: raw.approve, raw,
    settle: (i: unknown) => raw.settle(cap, i) };
  const switches = marketingSwitches(ports, stated ? { stated } : {});
  const other = r.sign({ userId: "u-owner-9", name: "Zed Owner",
    role: "client-owner" }, "other-shop");
  return { ...r, queue, plan, switches, other };
}
export type PeopleRig = Awaited<ReturnType<typeof peopleRig>>;

/** A client whose plan is approved, paid and settled, at level 1. */
export async function plannedRig(more: object = {}, stated?: any) {
  const r = await peopleRig(more, stated);
  await setSwitch(r, { planApproved: false });
  await storePlanDocs(r);
  const a: any = await r.plan.approve({ session: r.owner, client: r.client,
    id: uid(1), period: "2026-12", cardRef: await r.card(),
    documents: PLAN_DOCS.map((artifact) => ({ artifact, version: 1 })) });
  if (!a.ok) throw new Error(a.message);
  const s: any = await r.plan.settle({ client: r.client, period: "2026-12" });
  if (!s.ok) throw new Error(s.message);
  return r;
}

/** A stored document and its version, found by its artifact. */
export async function getDoc(r: Rig, artifact: string) {
  const l: any = await r.host.ports.store.list(r.client, "document",
    (d: any) => d.envelope.artifact === artifact);
  return l.records[0] as { record: any; version: number };
}
