// A recommendation is refused at submit when a discipline it says it
// saw has no signed assessment, or when a tier names more pieces a week
// than the sizing gives for its monthly sum. Where there is no sizing
// nothing is enforced on the tiers, as for a calendar.
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingSizingFor } from "./plan-sizing";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Saw = { discipline: string; version: number };
type Tier = { tier: string; monthlyContent: string;
  buys: { kind: string; perWeek: number }[] };
type Body = { whatWeSaw?: Saw[]; tiers?: Tier[] };

const SIGNED = ["signed-off", "released"];

async function unsigned(tx: MarketingStoreOps, client: string,
  rows: readonly Saw[]): Promise<string | null> {
  for (const w of rows) {
    const id = `assessment-${w.discipline}`;
    const l = await tx.list(client, "document", (d) =>
      d.envelope.artifact === id && d.envelope.version === w.version);
    const got = l.ok ? l.records[0]?.record.envelope.status : undefined;
    if (got === undefined || !SIGNED.includes(got)) {
      return `the ${w.discipline} assessment v${w.version} is not signed`
        + " off: sign it off first, or say only what was signed";
    }
  }
  return null;
}

async function overSized(env: MarketingToolEnv, tx: MarketingStoreOps,
  tiers: readonly Tier[]): Promise<string | null> {
  const { run, opts } = env;
  for (const t of tiers) {
    const s = await marketingSizingFor(tx, opts.pricing, run.client,
      run.task.period, { budget: t.monthlyContent, days: 30 });
    if (!s) continue;
    for (const b of t.buys) {
      const held = s.perWeek.perKind.find((k) => k.kind === b.kind)
        ?.count ?? 0;
      if (b.perWeek > held) {
        return `the ${t.tier} tier names ${b.perWeek} ${b.kind} a week and `
          + `AED ${t.monthlyContent} a month holds ${held}: use the sizing`;
      }
    }
  }
  return null;
}

/** The refusal for a recommendation that is not ready, or null. */
export async function marketingRecommendCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  if (i.document.envelope.artifact !== "agency-recommendation") return null;
  const body = i.document.body as Body;
  const why = await unsigned(tx, env.run.client, body.whatWeSaw ?? [])
    ?? await overSized(env, tx, body.tiers ?? []);
  return why === null ? null : marketingToolNo("not-ready", why);
}
