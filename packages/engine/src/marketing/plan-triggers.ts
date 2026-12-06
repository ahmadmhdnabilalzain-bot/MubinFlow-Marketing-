import { z } from "zod";
import { MarketingPeriod } from "@payroll/contract";
import { marketingParse } from "./common";
import type { MarketingTrigger } from "./triggers";

// contract: missing. No row of the lifecycle data has the cadence
// `per-piece`, so the documents a slot or a campaign calls for are
// named here, until the data names them.
/** The documents each slot of a released content calendar calls for. */
export const MARKETING_SLOT_DOCUMENTS = [
  "creative-brief", "copy-deliverable", "design-deliverable",
] as const;

/** The documents each campaign of a released paid media plan calls for. */
export const MARKETING_CAMPAIGN_DOCUMENTS = [
  "campaign-build", "landing-page-spec",
] as const;

const Released = z.object({
  artifact: z.string(),
  version: z.number().int().min(1),
  status: z.string(),
  period: MarketingPeriod,
  body: z.unknown(),
});
const Slots = z.object({ postSlots: z.array(z.object({
  id: z.string().min(1) })) });
const Campaigns = z.object({ structure: z.object({ campaigns: z.array(
  z.object({ name: z.string().min(1) })) }) });

/** A released document, as the mapping reads it: its identity, its
 * period and its body. Anything not released gives no trigger. */
export type MarketingReleasedDoc = z.input<typeof Released>;

const slug = (name: string): string => name.toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
// A stored document's key is letters, digits and hyphens: a post id
// such as `rim_202612_001` is kept as `rim-202612-001`.
const KEY = /^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/;
const keyOf = (id: string): string => id.replace(/_/g, "-");

function rowsOf(d: z.output<typeof Released>): {
  keys: string[]; artifacts: readonly string[] } | null {
  if (d.artifact === "content-calendar") {
    const s = marketingParse(Slots, d.body);
    return s.ok ? { keys: s.data.postSlots.map((x) => keyOf(x.id))
      .filter((k) => KEY.test(k)), artifacts: MARKETING_SLOT_DOCUMENTS }
      : null;
  }
  if (d.artifact === "paid-media-plan") {
    const c = marketingParse(Campaigns, d.body);
    return c.ok ? { keys: c.data.structure.campaigns
      .map((x) => slug(x.name)).filter((k) => k.length > 0),
    artifacts: MARKETING_CAMPAIGN_DOCUMENTS } : null;
  }
  return null;
}

/** The triggers a client's released documents call for: one for each
 * slot of a released content calendar and each campaign of a released
 * paid media plan, for each document that slot or campaign calls for.
 * A document that is not released, or whose rows cannot be read, gives
 * none. Pure: the same documents in any order give the same list. */
export function marketingPlanTriggers(
  docs: readonly MarketingReleasedDoc[],
): MarketingTrigger[] {
  const out = new Map<string, MarketingTrigger>();
  if (!Array.isArray(docs)) return [];
  const parsed = docs.map((d) => marketingParse(Released, d))
    .flatMap((p) => p.ok && p.data.status === "released" ? [p.data] : [])
    .sort((a, b) => b.version - a.version
      || a.artifact.localeCompare(b.artifact));
  for (const d of parsed) {
    const p = { data: d };
    const rows = rowsOf(p.data);
    for (const key of rows?.keys ?? []) {
      for (const artifact of rows?.artifacts ?? []) {
        const id = `${artifact}/${p.data.period}/${key}`;
        if (out.has(id)) continue;
        out.set(id, { artifact, key, period: p.data.period,
          from: { document: { artifact: p.data.artifact,
            version: p.data.version } } });
      }
    }
  }
  return [...out.entries()].sort(([a], [b]) => a.localeCompare(b))
    .map(([, t]) => t);
}
