// `ad_math`: the engine's arithmetic and name checks, run for four
// roles. Nothing is read from a platform or written to the store: the
// answer is a pure function of the figures given, so it is the same
// every time and no agent has to do a sum by hand.
import {
  MARKETING_ADMATH_CALLERS, type MarketingAdMathInput,
} from "@payroll/contract";
import {
  marketingAdProfit, marketingBreakEven, marketingBuildUtm,
  marketingCheckEvent, marketingCheckName, marketingCheckPlan,
  marketingCheckPrimary, marketingCheckUtm, marketingForecast,
  marketingMde, marketingNameClashes, marketingPacing,
  marketingPacingDays, marketingSampleSize, marketingSignificance,
  type MarketingNameKind,
} from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Figures = Record<string, unknown>;
type Out = { ok: boolean; message?: string } & Record<string, unknown>;

const KINDS = ["campaign", "adset", "ad", "creative", "email"];
const str = (v: unknown): string | null => typeof v === "string" ? v : null;
const bad = (message: string): Out => ({ ok: false, message });

function nameCheck(f: Figures): Out {
  const kind = str(f.kind);
  const name = str(f.name);
  if (kind === null || !KINDS.includes(kind) || name === null) {
    return bad("name_check needs kind (campaign, adset, ad, creative or "
      + "email) and name");
  }
  const clients = Array.isArray(f.clients)
    ? f.clients.filter((c): c is string => typeof c === "string") : [];
  const c = marketingCheckName(kind as MarketingNameKind, name,
    clients.length > 0 ? { clients } : {});
  return { ...c, ok: true, passes: c.ok };
}

function eventCheck(f: Figures): Out {
  const name = str(f.name);
  if (name === null) return bad("event_check needs name");
  const params = f.params !== null && typeof f.params === "object"
    && !Array.isArray(f.params) ? f.params as Record<string, unknown>
    : undefined;
  const plan = Array.isArray(f.plan)
    ? f.plan.filter((c): c is string => typeof c === "string") : [];
  const c = marketingCheckEvent({ name, ...(params ? { params } : {}) },
    plan);
  return { ...c, ok: true, passes: c.ok };
}

const CALCS: Record<string, (f: Figures) => Out> = {
  break_even: (f) => marketingBreakEven(f),
  ad_profit: (f) => marketingAdProfit(f),
  forecast: (f) => marketingForecast(f),
  pacing: (f) => marketingPacing(f),
  pacing_days: (f) => marketingPacingDays(f),
  sample_size: (f) => marketingSampleSize(f),
  mde: (f) => marketingMde(f),
  significance: (f) => marketingSignificance(f),
  plan_check: (f) => marketingCheckPlan(f),
  utm_build: (f) => marketingBuildUtm(f),
  utm_check: (f) => typeof f.url === "string"
    ? { ok: true, ...marketingCheckUtm(f.url) } : bad("needs url"),
  name_check: nameCheck,
  name_clashes: (f) => Array.isArray(f.names)
    ? { ok: true, clashes: marketingNameClashes(f.names.map(String)) }
    : bad("name_clashes needs names"),
  event_check: eventCheck,
  primary_check: (f) => Array.isArray(f.primary)
    ? { ok: true, faults: marketingCheckPrimary(f.primary.map(String)) }
    : bad("primary_check needs primary"),
};

const NOTICE = "Computed by the engine from the figures given and no "
  + "others; a figure not given was not assumed. It judges arithmetic "
  + "and names, not whether a plan is wise; a check says within the "
  + "rules we hold, never compliant.";

/** `ad_math`: the PPC specialist, the performance lead, the marketing
 * analyst and the CRO specialist. */
export async function marketingToolAdMath(env: MarketingToolEnv,
  i: MarketingAdMathInput): Promise<MarketingToolAnswer> {
  const { run } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  if (!(MARKETING_ADMATH_CALLERS as readonly string[])
    .includes(run.agent)) {
    return marketingToolNo("not-your-task", "only the PPC specialist, "
      + "the performance lead, the marketing analyst and the CRO "
      + "specialist use ad_math");
  }
  const r = (CALCS[i.calc] as (f: Figures) => Out)(i.figures);
  if (r.ok === false) {
    return marketingToolNo("bad-input", `${i.calc}: ${r.message ?? "the "
      + "figures do not fit"}`.slice(0, 400));
  }
  return marketingOk({ output: { calc: i.calc, result: r,
    notice: NOTICE } });
}
