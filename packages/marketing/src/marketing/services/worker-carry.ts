// Carries one judged and claimed action out: the connector is called
// once with the action's own key and the worker capability, its answer
// is parsed at the door, and the answer decides how the turn ends.
import { z } from "zod";
import { MarketingPlatformCampaign } from "@payroll/contract";
import type { MarketingAction } from "@payroll/contract";
import {
  marketingRateLimitWait, marketingRetryWait,
} from "@payroll/engine/marketing";
import type { MarketingWorkerCapability } from "../ports";
import {
  marketingWorkerFinish, type MarketingWorkerCtx,
  type MarketingWorkerResult,
} from "./worker-finish";
import type { MarketingWorkerReserve } from "./worker-store";
import type { MarketingWorkerPayload } from "./worker-payload";
import {
  MARKETING_PLATFORM_ID, marketingWorkerCampaignRecord,
} from "./worker-campaign";

type Lease = { action: MarketingAction; version: number };
type Fail = { ok: false; code: string; wait?: unknown };

const MINUTE = 60_000;
const REFUSED = ["invalid-input", "client-mismatch", "not-found"];
const KNOWN = ["invalid-input", "not-permitted", "operation-not-offered",
  "not-linked", "client-mismatch", "not-found", "idempotency-conflict",
  "rate-limited", "token-lapsed", "platform-error"];

const Good = z.looseObject({ ok: z.literal(true) });
const Ref = z.string().regex(MARKETING_PLATFORM_ID);
const SHAPE = {
  publish: Good.extend({ platformPostId: Ref,
    status: z.enum(["published", "awaiting-holder-confirmation"]) }),
  campaign: Good.extend({ campaign: MarketingPlatformCampaign }),
  audience: Good.extend({ platformAudienceId: Ref }),
  plain: Good,
};
const Bad = z.looseObject({ ok: z.literal(false),
  code: z.string().min(1).max(60), retryAfterSeconds: z.unknown().optional() });

const CAMPAIGN = ["createCampaign", "activate", "pause", "updateCampaign",
  "raiseTotal"];

function shapeOf(p: MarketingWorkerPayload) {
  return p.op === "publish" ? SHAPE.publish
    : p.op === "createAudience" ? SHAPE.audience
      : CAMPAIGN.includes(p.op) ? SHAPE.campaign : SHAPE.plain;
}

type Conn = MarketingWorkerCtx["deps"]["connector"];

/** The operations that act on what exists. */
function callMore(cn: Conn, cap: MarketingWorkerCapability,
  a: MarketingAction, p: MarketingWorkerPayload) {
  const k = { idempotencyKey: a.idempotencyKey };
  switch (p.op) {
    case "removePost": return cn.removePost(cap, a.client, { ...k,
      platform: a.platform!, platformPostId: p.platformPostId });
    case "reply": return cn.reply(cap, a.client, { ...k,
      platform: p.platform as never, conversationId: p.conversationId,
      words: p.words });
    case "moderate": return cn.moderate(cap, a.client, { ...k,
      platform: p.platform as never, commentId: p.commentId,
      action: p.how });
    case "updateCampaign": return cn.updateCampaign(cap, a.client,
      { ...k, campaignId: p.campaign.id, spec: p.spec });
    case "raiseTotal": return cn.raiseTotal(cap, a.client,
      { ...k, campaignId: p.campaign.id, total: p.total });
    default: return Promise.resolve({ ok: false, code: "invalid-input" });
  }
}

async function call(c: MarketingWorkerCtx, cap: MarketingWorkerCapability,
  a: MarketingAction, p: MarketingWorkerPayload, total: string) {
  const k = { idempotencyKey: a.idempotencyKey }, cn = c.deps.connector;
  const platform = a.platform!;
  switch (p.op) {
    case "publish": return cn.publish(cap, a.client, { ...k, post: p.post });
    case "createCampaign": return cn.createCampaign(cap, a.client,
      { ...k, spec: p.spec });
    case "createAudience": return cn.createAudience(cap, a.client,
      { ...k, audience: p.audience });
    case "activate": return cn.activate(cap, a.client,
      { ...k, campaignId: p.campaign.id });
    case "pause": return cn.pause(cap, a.client,
      { ...k, campaignId: p.campaign.id });
    case "boost": return cn.boost(cap, a.client, { ...k, platform,
      platformPostId: p.platformPostId, amount: p.amount, total });
    case "setAccountLimit": return cn.setAccountLimit(cap, a.client,
      { ...k, platform, amount: p.amount });
    default: return callMore(cn, cap, a, p);
  }
}

/** The platform's answer, parsed: data of the right shape, or a failure
 * with a code from a closed list. A throw or rubbish is a platform error. */
async function answered(c: MarketingWorkerCtx,
  cap: MarketingWorkerCapability, a: MarketingAction,
  p: MarketingWorkerPayload, total: string):
Promise<{ ok: true; data: Record<string, unknown> } | Fail> {
  let raw: unknown;
  try {
    raw = await call(c, cap, a, p, total);
  } catch {
    return { ok: false, code: "platform-error" };
  }
  return parsed(raw, p);
}

/** An answer parsed; a getter that throws is a platform error. */
function parsed(raw: unknown, p: MarketingWorkerPayload):
{ ok: true; data: Record<string, unknown> } | Fail {
  try {
    const bad = Bad.safeParse(raw);
    if (bad.success) {
      const code = KNOWN.includes(bad.data.code) ? bad.data.code
        : "platform-error";
      return { ok: false, code, wait: bad.data.retryAfterSeconds };
    }
    const good = shapeOf(p).safeParse(raw);
    if (!good.success) return { ok: false, code: "platform-error" };
    const { ok: _ok, ...data } = good.data;
    return { ok: true, data };
  } catch {
    return { ok: false, code: "platform-error" };
  }
}

function later(c: MarketingWorkerCtx, minutes: number): string {
  return new Date(Date.parse(c.now) + minutes * MINUTE).toISOString();
}

async function failed(c: MarketingWorkerCtx, lease: Lease, r: Fail,
  giving: MarketingWorkerReserve | undefined):
Promise<MarketingWorkerResult> {
  const a = lease.action, code = r.code;
  const g = giving ? { giving } : {};
  if (code === "rate-limited") {
    return marketingWorkerFinish(c, lease, { outcome: "put-back", code,
      dueAt: later(c, marketingRateLimitWait(r.wait)), ...g });
  }
  if (code === "platform-error") {
    const n = a.attempts + 1, wait = marketingRetryWait(n, c.retryMinutes);
    return wait === null
      ? marketingWorkerFinish(c, lease, { outcome: "held", attempts: n,
        code: "retries-exhausted", tell: true, ...g })
      : marketingWorkerFinish(c, lease, { outcome: "put-back", code,
        attempts: n, dueAt: later(c, wait), ...g });
  }
  const lapsed = code === "token-lapsed" || code === "not-linked";
  return marketingWorkerFinish(c, lease, { code, tell: true, ...g,
    outcome: REFUSED.includes(code) ? "refused" : "held",
    ...(lapsed ? { persons: ["client", "operator"] as const } : {}) });
}

/** The platform's total for a campaign, read through the connector. */
async function platformTotal(c: MarketingWorkerCtx, a: MarketingAction,
  camp: { platformCampaignIdData: string; platform: string }) {
  const r = await c.deps.connector.read(a.client, { client: a.client,
    platform: camp.platform, question: "structure",
    about: camp.platformCampaignIdData }).catch(() => undefined);
  const seen = r?.ok ? Totals.safeParse(r.answer.data) : undefined;
  return seen?.success ? seen.data.campaigns[camp.platformCampaignIdData]
    ?.total : undefined;
}
const Totals = z.looseObject({ campaigns: z.record(z.string(),
  z.looseObject({ total: z.string() })) });

/** What the run knows when it carries one action out. */
export type MarketingWorkerCarryRun = {
  /** The ceiling a boost is sent with: what was released for its post. */
  total: string; reserve: MarketingWorkerReserve | undefined;
  /** Whether the platform holds campaigns to their totals. */
  enforced: boolean; again: boolean;
};

/** The records a carried-out action changes beside itself. */
function writesOf(p: MarketingWorkerPayload, data: Record<string, unknown>,
  camp: MarketingPlatformCampaign | undefined, at: string) {
  const pid = data["platformPostId"];
  if (p.op === "publish" && typeof pid === "string") {
    const awaiting = data["status"] === "awaiting-holder-confirmation";
    return { post: awaiting ? { ...p.post, state: "publishing" as const }
      : { ...p.post, state: "public" as const, platformPostId: pid,
        publishedAt: at } };
  }
  if (p.op === "removePost") {
    return { post: { ...p.post, state: "removed" as const } };
  }
  return camp && p.op !== "updateCampaign" ? { campaign: camp } : {};
}

/** The ids of an answer, validated, kept as given. */
function keptIds(data: Record<string, unknown>,
  camp: MarketingPlatformCampaign | undefined) {
  const out: Record<string, string> = {};
  for (const k of ["platformPostId", "platformAudienceId"]) {
    if (typeof data[k] === "string") out[k] = data[k] as string;
  }
  return camp ? { ...out, campaignId: camp.id } : out;
}

const CHANGES = ["createCampaign", "activate", "pause", "updateCampaign",
  "raiseTotal"];

/** A raise already made on the platform ends done without a call. */
async function raised(c: MarketingWorkerCtx, lease: Lease,
  p: Extract<MarketingWorkerPayload, { op: "raiseTotal" }>,
  run: MarketingWorkerCarryRun): Promise<MarketingWorkerResult | undefined> {
  if (!run.again) return undefined;
  const a = lease.action;
  const seen = await platformTotal(c, a, p.campaign);
  if (seen !== p.total) return undefined;
  const campaign = { ...p.campaign, total: p.total };
  return marketingWorkerFinish(c, lease, { attempts: Math.max(1, a.attempts),
    outcome: "done", code: "already-done", writes: { campaign },
    answer: { confirmed: true } });
}

/** An answer that changed more than its operation can: held, the
 * operator told, nothing of it stored. */
const wrong = (c: MarketingWorkerCtx, lease: Lease,
  giving: MarketingWorkerReserve | undefined) => marketingWorkerFinish(c,
  lease, { attempts: lease.action.attempts + 1, outcome: "held",
    code: "platform-answer-wrong", tell: true,
    ...(giving ? { giving } : {}) });

/** Calls the connector for a claimed action and ends its turn. */
export async function marketingWorkerCarry(
  c: MarketingWorkerCtx, cap: MarketingWorkerCapability, lease: Lease,
  p: MarketingWorkerPayload, run: MarketingWorkerCarryRun,
): Promise<MarketingWorkerResult> {
  const a = lease.action;
  if (p.op === "raiseTotal") {
    const done = await raised(c, lease, p, run);
    if (done) return done;
  }
  const r = await answered(c, cap, a, p, run.total);
  if (!r.ok) return failed(c, lease, r, run.reserve);
  const got = CHANGES.includes(p.op)
    ? marketingWorkerCampaignRecord(p, r.data["campaign"] as never,
      run.enforced) : undefined;
  const fresh = p.op === "createCampaign" && got
    ? await c.deps.store.get(a.client, "platform-campaign", got.id) : undefined;
  if (CHANGES.includes(p.op) && (!got || fresh?.ok)) {
    return wrong(c, lease, run.reserve);
  }
  const awaiting = r.data["status"] === "awaiting-holder-confirmation";
  return marketingWorkerFinish(c, lease, { attempts: a.attempts + 1,
    outcome: awaiting ? "awaiting-holder" : "done", answer: r.data,
    keep: keptIds(r.data, got ?? undefined),
    writes: writesOf(p, r.data, got ?? undefined, c.now),
    // The done action names the campaign it made, so the spend rule
    // counts that money once, as the campaign's enforced total.
    ...(p.op === "createCampaign" && got
      ? { item: { type: "campaign" as const, id: got.id } } : {}) });
}
