// Carries one judged action out: the connector is called once with
// the action's own key and the worker capability, and the answer
// decides how the turn ends.
import type { MarketingAction } from "@payroll/contract";
import type { MarketingWorkerCapability } from "../ports";
import {
  marketingWorkerFinish, type MarketingWorkerCtx,
  type MarketingWorkerResult,
} from "./worker-finish";
import { marketingWorkerBump } from "./worker-store";
import type { MarketingWorkerPayload } from "./worker-payload";

type Lease = { action: MarketingAction; version: number };
type Ans = { ok: true; [k: string]: unknown }
  | { ok: false; code: string; message?: string; [k: string]: unknown };

const MINUTE = 60_000;
const SOON = 15;
const REFUSED = ["invalid-input", "client-mismatch", "not-found"];

async function call(c: MarketingWorkerCtx, cap: MarketingWorkerCapability,
  a: MarketingAction, p: MarketingWorkerPayload, total: string):
Promise<Ans> {
  const k = { idempotencyKey: a.idempotencyKey }, cn = c.deps.connector;
  const platform = a.platform!;
  try {
    switch (p.op) {
      case "publish": return await cn.publish(cap, a.client,
        { ...k, post: p.post });
      case "createCampaign": return await cn.createCampaign(cap, a.client,
        { ...k, spec: p.spec });
      case "createAudience": return await cn.createAudience(cap, a.client,
        { ...k, audience: p.audience });
      case "activate": return await cn.activate(cap, a.client,
        { ...k, campaignId: p.campaign.id });
      case "pause": return await cn.pause(cap, a.client,
        { ...k, campaignId: p.campaign.id });
      case "boost": return await cn.boost(cap, a.client, { ...k, platform,
        platformPostId: p.platformPostId, amount: p.amount,
        total });
      case "setAccountLimit": return await cn.setAccountLimit(cap,
        a.client, { ...k, platform, amount: p.amount });
    }
  } catch {
    return { ok: false, code: "platform-error", message: "the call threw" };
  }
}

function later(c: MarketingWorkerCtx, minutes: number): string {
  return new Date(Date.parse(c.now) + minutes * MINUTE).toISOString();
}

async function failed(c: MarketingWorkerCtx, lease: Lease,
  r: Extract<Ans, { ok: false }>): Promise<MarketingWorkerResult> {
  const a = lease.action, code = r.code;
  if (code === "rate-limited") {
    // contract: missing. A refusal carries no time to wait.
    const secs = Number(r["retryAfterSeconds"]);
    const mins = Number.isFinite(secs) && secs > 0 ? secs / 60 : SOON;
    return marketingWorkerFinish(c, lease, { outcome: "put-back", code,
      dueAt: later(c, mins) });
  }
  if (code === "platform-error") {
    const n = a.attempts + 1, wait = c.retryMinutes[n - 1];
    return wait === undefined
      ? marketingWorkerFinish(c, lease, { outcome: "held", attempts: n,
        code: "retries-exhausted", tell: true })
      : marketingWorkerFinish(c, lease, { outcome: "put-back", code,
        attempts: n, dueAt: later(c, wait) });
  }
  const lapsed = code === "token-lapsed" || code === "not-linked";
  return marketingWorkerFinish(c, lease, { code, tell: true,
    outcome: REFUSED.includes(code) ? "refused" : "held",
    ...(lapsed ? { persons: ["client", "operator"] as const } : {}) });
}

function usageFor(c: MarketingWorkerCtx, a: MarketingAction,
  basis: string, u: Parameters<typeof marketingWorkerBump>[0] | undefined,
  day: string) {
  return basis === "standing" && u
    ? { usage: marketingWorkerBump(u, a.amount, day) } : {};
}

/** Calls the connector for a judged action and ends its turn. */
export async function marketingWorkerCarry(
  c: MarketingWorkerCtx, cap: MarketingWorkerCapability, lease: Lease,
  p: MarketingWorkerPayload, run: { basis: string; today: string;
    budget: string | undefined;
    usage: Parameters<typeof marketingWorkerBump>[0] | undefined },
): Promise<MarketingWorkerResult> {
  const a = lease.action;
  // The platform's own ceiling for a boost is the period's budget, which
  // the engine has already checked the action against.
  const r = await call(c, cap, a, p, run.budget ?? a.amount ?? "0.00");
  if (!r.ok) return failed(c, lease, r);
  const { ok: _ok, ...data } = r;
  const u = usageFor(c, a, run.basis, run.usage, run.today);
  const writes = { ...u, ...marketingWorkerWrites(p, data) };
  const awaiting = data["status"] === "awaiting-holder-confirmation";
  return marketingWorkerFinish(c, lease, { attempts: a.attempts + 1,
    outcome: awaiting ? "awaiting-holder" : "done", answer: data, writes });
}

/** The records a carried-out action changes beside itself. */
function marketingWorkerWrites(p: MarketingWorkerPayload,
  data: Record<string, unknown>) {
  const pid = data["platformPostId"];
  if (p.op === "publish" && typeof pid === "string") {
    const awaiting = data["status"] === "awaiting-holder-confirmation";
    return { post: awaiting ? { ...p.post, state: "publishing" as const }
      : { ...p.post, state: "public" as const, platformPostId: pid } };
  }
  const campaign = data["campaign"];
  const wants = ["createCampaign", "activate", "pause"].includes(p.op);
  return wants && campaign ? { campaign: campaign as never } : {};
}
