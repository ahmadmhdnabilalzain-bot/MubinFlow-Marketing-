// `targets_project`: the rows a plan aims at, projected by the
// engine from inputs the host gathers, kept as the client's targets
// record, and answered with the rows and the workings.
// A row with no basis comes back as "no basis yet", with no number.
import {
  MARKETING_TARGETS_CALLERS, MarketingGrowthTargets,
  type MarketingTargetsProjectInput,
} from "@payroll/contract";
import { projectTargets, type Ranged } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  costOfThousand, leadersReach, ownReading, ownReach, type Own,
} from "./toolhost-targets-inputs";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const NOTICE = "These are targets, not promises: ranges with their "
  + "basis. A row with no basis yet holds no number; say so, and never "
  + "fill it in. Show the rows unchanged in the documents.";

async function reachByKind(env: MarketingToolEnv,
  i: MarketingTargetsProjectInput, own: Own | undefined) {
  const out: Record<string, Ranged | undefined> = {};
  for (const k of i.postsPerWeek) {
    out[k.kind] = (own ? ownReach(own, k.kind) : undefined)
      ?? await leadersReach(env, i.platform, i.leaders ?? [], k.kind);
  }
  return out;
}

type Set = Pick<MarketingGrowthTargets, "rows" | "noBasisYet"
  | "workings">;

/** Keeps the rows: those of this platform replace what it had, those of
 * the others stand. */
async function keep(env: MarketingToolEnv, platform: string, made: Set,
  startsOn: string, at: string) {
  const { run, ports } = env;
  const held = await ports.store.get(run.client, "targets",
    run.task.period);
  const prior = held.ok ? held.record : undefined;
  const others = <T extends { platform: string }>(x: readonly T[] = []) =>
    x.filter((r) => r.platform !== platform);
  const next = MarketingGrowthTargets.safeParse({ client: run.client,
    period: run.task.period, version: (prior?.version ?? 0) + 1,
    startsOn: prior?.startsOn ?? startsOn,
    rows: [...others(prior?.rows), ...made.rows],
    noBasisYet: [...others(prior?.noBasisYet), ...made.noBasisYet],
    workings: [...others(prior?.workings), ...(made.workings ?? [])],
    computedAt: at });
  if (!next.success) return "the rows did not fit the record";
  const w = held.ok
    ? await ports.store.replace(run.client, "targets", next.data,
      held.version)
    : await ports.store.create(run.client, "targets", next.data);
  return w.ok ? null : w.message;
}

/** `targets_project`: only the performance lead and the analyst. */
export async function marketingToolTargets(env: MarketingToolEnv,
  i: MarketingTargetsProjectInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  if (!(MARKETING_TARGETS_CALLERS as readonly string[])
    .includes(run.agent)) {
    return marketingToolNo("not-your-document", "only the performance "
      + "lead and the analyst project targets");
  }
  const now = await ports.clock.now();
  const day = await ports.clock.localDate();
  if (!now.ok || !day.ok) return marketingToolNo("internal", "no clock");
  const read = await ownReading(env, i.platform, day.date);
  const own = "baselines" in read ? read : undefined;
  const p = projectTargets({ platform: i.platform,
    postsPerWeek: i.postsPerWeek, reachPerPost: await reachByKind(env, i,
      own), boostingAed: i.boostingAed,
    costPerThousand: await costOfThousand(env, i.platform, day.date),
    visitRatio: own?.visitRatio, baselines: own?.baselines ?? {},
    readBy: "the analyst, from the platform's results each week" });
  const made = { rows: p.rows, noBasisYet: p.noBasisYet,
    workings: p.workings };
  const why = await keep(env, i.platform, made, i.startsOn ?? day.date,
    now.instant);
  if (why !== null) return marketingToolNo("store-failed", why);
  return marketingOk({ output: { asData: true, notice: NOTICE, ...made,
    readings: own ? own.said : read.said } });
}
