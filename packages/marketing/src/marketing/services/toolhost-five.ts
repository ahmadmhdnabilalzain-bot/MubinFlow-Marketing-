// The five leaders of the field (LEDGER 4bl): a research dossier or a
// win plan that names fewer than five is refused unless the trail shows
// at least twelve businesses considered, with why each other one was
// set aside; and a leader's pages said to be looked at are the ones the
// viewer looked at.
import {
  MARKETING_FIVE_LEADERS as FIVE, MARKETING_TRAIL_MIN as TRAIL,
  marketingAddressKey, type MarketingArtifactSubmitInput,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingPageAddress } from "./survey-map";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Cand = { status: string; why?: string };
type Leaders = { table?: unknown[]; found?: unknown[]; trail?: Cand[] };

/** The refusal for leaders fewer than five with no trail to show for
 * it, or null. */
export function marketingFiveRefusal(L: Leaders | undefined) {
  const n = (L?.table?.length ?? 0) + (L?.found?.length ?? 0);
  const trail = L?.trail ?? [];
  if (n >= FIVE || trail.length >= TRAIL) return null;
  return `${n} leaders are named: name five, confirmed on their own `
    + `pages. Widen the search (the speciality, then the city, then the `
    + `country, then the web) until five are confirmed; only where the `
    + `field has fewer may fewer stand, and then \`trail\` lists at `
    + `least ${TRAIL} businesses considered (${trail.length} given), `
    + "each with why it was set aside";
}

/** The pages a leader says it looked at must be pages the viewer looked
 * at for a rival of this client. */
async function lookedAt(env: MarketingToolEnv, tx: MarketingStoreOps,
  L: { table?: { name: string; looked?: string[] }[];
    found?: { name: string; looked?: string[] }[] }) {
  const l = await tx.list(env.run.client, "site-look", (x) =>
    x.whose !== "client");
  const seen = new Set((l.ok ? l.records : []).map((r) =>
    marketingAddressKey(marketingPageAddress(r.record.address))));
  for (const r of [...(L.table ?? []), ...(L.found ?? [])]) {
    for (const a of r.looked ?? []) {
      if (!seen.has(marketingAddressKey(marketingPageAddress(a)))) {
        return `the leader "${r.name}" says ${a} was looked at, and no `
          + "look of it is kept: look at it with `site_look`";
      }
    }
  }
  return null;
}

/** The checks of the leaders, for a dossier going into review and a
 * win plan. */
export async function marketingFiveCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const art = i.document.envelope.artifact;
  const body = i.document.body as Record<string, any>;
  if (art === "research-dossier") {
    const L: Leaders | undefined = body?.competitors?.leaders;
    const no = i.as === "for-review" ? marketingFiveRefusal(L) : null;
    const bad = no ?? await lookedAt(env, tx, (L ?? {}) as never);
    return bad === null ? null : marketingToolNo("not-ready", bad);
  }
  if (art !== "win-plan" || (body?.field?.leaders ?? FIVE) >= FIVE) {
    return null;
  }
  const d = await tx.list(env.run.client, "document", (x) =>
    x.envelope.artifact === "research-dossier");
  const top = (d.ok ? d.records.map((r) => r.record) : []).sort((a, b) =>
    b.envelope.version - a.envelope.version)[0];
  const trail = (top?.body as any)?.competitors?.leaders?.trail ?? [];
  return trail.length >= TRAIL ? null : marketingToolNo("not-ready",
    `the win plan studies ${body.field.leaders} leaders: five are `
    + `studied unless the dossier's trail shows at least ${TRAIL} `
    + "businesses considered");
}
