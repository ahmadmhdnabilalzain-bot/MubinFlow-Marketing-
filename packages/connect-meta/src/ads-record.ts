// The record of a campaign made on Meta, as the contract holds it,
// and the lookup from the caller's campaign id to Meta's.
import { randomUUID } from "node:crypto";
import {
  MarketingPlatformCampaign, marketingIsId,
} from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { isId, type Ans } from "./graph";
import type { Steps } from "./ledger";

export const now = async (ctx: MetaCtx): Promise<string> => {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
};

/** The record, with its own id kept as a step so a resume reuses it. */
export async function recordFor(ctx: MetaCtx, client: string, st: Steps,
  i: { spec: string; total: string; platformId: string;
    state: "paused" | "active" }) {
  const id = st.get("record") ?? randomUUID();
  if (!st.get("record")) await st.set("record", id);
  return MarketingPlatformCampaign.parse({ id, client,
    platform: "meta-ads", platformCampaignIdData: i.platformId,
    spec: i.spec, total: i.total, totalEnforced: true, state: i.state,
    createdAt: await now(ctx) });
}

/** The record the caller names, and Meta's id inside it. */
export async function campaignOf(ctx: MetaCtx, client: string,
  id: unknown): Ans<{ rec: MarketingPlatformCampaign; pid: string }> {
  if (!marketingIsId(id)) return marketingRefuse("invalid-input",
    "a campaign id is a lower-case id");
  const g = await ctx.o.store.get(client, "platform-campaign", id);
  if (!g.ok) return marketingRefuse("not-found", "no such campaign");
  const r = g.record;
  if (r.client !== client) return marketingRefuse("client-mismatch",
    "that campaign belongs to another client");
  if (r.platform !== "meta-ads" || !isId(r.platformCampaignIdData)) {
    return marketingRefuse("operation-not-offered",
      "that is not a Meta campaign this connector made");
  }
  return marketingOk({ rec: r, pid: r.platformCampaignIdData });
}
