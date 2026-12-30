// What the queue, plan and switches tests share: documents of the
// contract's fixtures stored for the demo client, stored actions and
// releases built straight through the Store with the contract's
// shapes (M2a stores the real ones), and the three services.
import { fileAll } from "./inputs-kit";
import { readFileSync } from "node:fs";
import {
  MARKETING_ARTIFACTS, MARKETING_LIFECYCLE, marketingPayloadHash,
} from "@payroll/contract";
import { marketingQueue, marketingSwitches } from
  "../../../src/marketing";
import { action, uid } from "../kit";
import { rig, type Rig } from "./kit";
import {
  marketingRecordPaidYes,
} from "../../../src/marketing/services/paid-level";
import { paidPlan } from "./paid-kit";
import { marketingLifecycleRow } from "@payroll/engine/marketing";
import {
  marketingSeatReleases,
} from "../../../src/marketing/services/orchestrator-seat-release";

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

/** The documents the client is only shown, each as a signed-off,
 * unreleased, unapproved document of the client. */
export const PLAN_DOCS = ["budget-allocation", "creative-direction",
  "content-calendar", "community-rules",
  "paid-media-plan"] as const;

/** The fixture's reviews, one by each reviewer the catalogue now names
 * (the shared fixtures are not ours to edit, so this is in memory). */
function reviewsFor(name: string, reviews: any[]): any[] {
  const want = MARKETING_ARTIFACTS.find((a) => a.id === name)?.reviewers;
  if (want === undefined || reviews.length === 0) return reviews;
  return want.map((by) => reviews.find((r) => r.by === by)
    ?? { ...reviews[0], by });
}

/** The nth stored document of a fixture, signed off and dated. */
export function document(name: string, client: string, more = {}) {
  const d = expand(JSON.parse(readFileSync(new URL(`${name}.json`, DIR),
    "utf8"))) as { envelope: any; body: object };
  const { release: _r, clientApproval: _c, ...env } = d.envelope;
  const day = "2026-12-05";
  const envelope = { ...env, client, status: "signed-off", date: day,
    reviews: reviewsFor(name, env.reviews)
      .map((r: any) => ({ ...r, date: day })),
    signOff: env.signOff && { ...env.signOff, date: day },
    approval: undefined, ...more };
  if (envelope.approval === undefined) delete envelope.approval;
  const cadence = (MARKETING_LIFECYCLE as any)[name]?.cadence;
  const body: any = d.body;
  // the fixture's rules send alone, which only a level 2 release may
  if (name === "community-rules") body.machineBoundaries.sendAlone = [];
  return { client, envelope, body,
    ...(cadence === "once" ? {} : { period: "2026-12-01-31d" }),
    ...(cadence === "weekly" ? { key: "2026-W49" } : {}),
    ...(["on-event", "per-campaign"].includes(cadence)
      ? { key: "campaign-1" } : {}) };
}

/** Stores the shown documents, signed off. */
export async function storePlanDocs(r: Rig, only: readonly string[] =
  PLAN_DOCS) {
  const { store } = r.host.ports;
  await fileAll(store, r.client, only.map((n) => document(n, r.client)),
    async (d) => {
      const w = await store.create(r.client, "document", d);
      if (!w.ok) throw new Error(`${d.envelope.artifact}: ${w.message}`);
    });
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
  const switches = marketingSwitches(ports, stated ? { stated } : {});
  const other = r.sign({ userId: "u-owner-9", name: "Zed Owner",
    role: "client-owner" }, "other-shop");
  return { ...r, queue, switches, other };
}
export type PeopleRig = Awaited<ReturnType<typeof peopleRig>>;

/** A client who paid the period, so is at level 1 by their yes, with
 * the plan's documents released by their managers. */
export async function plannedRig(more: object = {}, stated?: any) {
  const r = await peopleRig(more, stated);
  await setSwitch(r, { planApproved: false });
  await storePlanDocs(r);
  await paidPlan(r);
  const yes = await marketingRecordPaidYes(r.host.ports.store as never,
    { client: r.client, order: `${r.client}-2026-12-01-31d`,
      at: "2026-12-01T09:00:00.000Z" });
  if (!yes.ok) throw new Error(yes.why);
  await managersRelease(r);
  return r;
}

/** Each plan document released by its signing manager, as the walk
 * does it: the client only reads them. */
export async function managersRelease(r: Rig) {
  const steps = PLAN_DOCS.map((artifact) => ({ kind: "release" as const,
    artifact, version: 1, period: "2026-12-01-31d",
    by: marketingLifecycleRow(artifact as never)!.releaseSeat! }));
  const out = await marketingSeatReleases(r.host.ports, { client: r.client,
    period: "2026-12-01-31d", today: "2026-12-06", level: 1,
    major: false } as never, steps as never);
  if (out.refused.length) throw new Error(out.refused[0]!.why);
}

/** A stored document and its version, found by its artifact. */
export async function getDoc(r: Rig, artifact: string) {
  const l: any = await r.host.ports.store.list(r.client, "document",
    (d: any) => d.envelope.artifact === artifact);
  return l.records[0] as { record: any; version: number };
}
