// The gate of `media_make`, put in front of every paid attempt: the
// plan-level checks, the media package's gate when connected, the
// second-attempt rule with its lesson, and the waste log. A refusal is
// free and says what is missing. (LEDGER 4eb, 4dt.)
import type {
  MarketingGenerationAsset, MarketingWasteCause,
} from "@payroll/contract";
import { marketingToolLessonPropose } from "./toolhost-lesson";
import {
  marketingSecondAttemptRefusal, marketingShotMissing,
  marketingShotWords, type Redo,
} from "./first-shot-check";
import {
  MARKETING_FIRST_SHOT_NEEDS, type FirstShotNeed, type ShotRecord,
  type ShotSpec,
} from "./first-shot-types";
import { settingOf } from "./make-sheet";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

/** The needs the signed plan confirms: its `confirmed` setting. */
export function confirmedOf(a: MarketingGenerationAsset): FirstShotNeed[] {
  const v = settingOf(a, "confirmed") ?? "";
  return v.split(",").map((x) => x.trim()).filter(
    (x): x is FirstShotNeed =>
      (MARKETING_FIRST_SHOT_NEEDS as readonly string[]).includes(x));
}

export type ShotCtx = { piece: string; asset: MarketingGenerationAsset;
  provider: string; model: string; prompt: string; refs: string[] };

/** The spec of one paid call, from the plan and the route. */
export function specOf(env: MarketingToolEnv, c: ShotCtx): ShotSpec {
  const size = settingOf(c.asset, "size") ?? settingOf(c.asset, "seconds");
  return { piece: c.piece, asset: c.asset.id, agent: env.run.agent,
    service: env.opts.serviceOf?.(env.run.client) ?? "marketing",
    kind: c.asset.kind, provider: c.provider, model: c.model,
    prompt: c.prompt, ...(size === undefined ? {} : { size }),
    references: c.refs, confirmed: confirmedOf(c.asset) };
}

/** The gate: null when the call may be made, else the refusal. */
export async function firstShotGate(env: MarketingToolEnv,
  spec: ShotSpec): Promise<MarketingToolAnswer | null> {
  const missing = marketingShotMissing(spec);
  if (missing.length > 0) {
    return marketingToolNo("make-refused", marketingShotWords(missing));
  }
  const heavy = await env.opts.firstShot?.admit(env.run.client, spec);
  if (heavy && !heavy.ok) {
    return marketingToolNo("make-refused", heavy.message);
  }
  return null;
}

/** Refuses a further attempt without cause and fix. */
export function secondAttemptGate(r: Redo): MarketingToolAnswer | null {
  const why = marketingSecondAttemptRefusal(r);
  return why ? marketingToolNo("redo-refused", why) : null;
}

const GROUND: Record<MarketingWasteCause, string> = {
  "brief-gap": "brief", "prompt-fault": "rule", "wrong-route": "rule",
  "rules-break": "rule", "asset-unlocked": "rule",
  "reference-fault": "rule", "size-fault": "rule",
  "words-fault": "rule", "provider-fault": "delivery",
  "output-fault": "delivery", "taste-fault": "taste" };

/** Proposes the cause of a second attempt as a lesson (4dt). */
export async function proposeCause(env: MarketingToolEnv, piece: string,
  asset: string, r: Redo): Promise<MarketingToolAnswer | null> {
  const cause = r.cause as MarketingWasteCause;
  const got = await marketingToolLessonPropose(env, { client:
    env.run.client, scope: "client", roles: [env.run.agent as never],
  artifacts: ["generation-plan"], trigger: "failed-check",
  ground: GROUND[cause] as never, rule: r.fix as string,
  evidence: `second paid attempt of ${asset} in ${piece}: ${cause}` });
  return got.ok ? null : got;
}

/** Writes the pending record of a paid attempt. */
export async function recordShot(env: MarketingToolEnv, spec: ShotSpec,
  attempt: number, estimate: number, at: string, r?: Redo) {
  const row: ShotRecord = { client: env.run.client, piece: spec.piece,
    asset: spec.asset, attempt, agent: spec.agent, service: spec.service,
    kind: spec.kind, estimate, cost: 0, outcome: "pending", at,
    ...(r?.cause ? { cause: r.cause } : {}),
    ...(r?.fix ? { fix: r.fix } : {}) };
  await env.opts.shotLedger?.put(row);
}

/** Settles a paid attempt: used, or waste with its cause. */
export async function settleShot(env: MarketingToolEnv, piece: string,
  asset: string, attempt: number, cost: number,
  outcome: "used" | "waste", cause?: MarketingWasteCause) {
  await env.opts.shotLedger?.settle(env.run.client, piece, asset, attempt,
    { outcome, cost, ...(cause ? { cause } : {}) });
}
