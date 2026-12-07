// `updateCampaign`: lowers a paused or running campaign's budget or
// total. It never raises either (`raiseTotal` is refused here), never
// changes the kind of budget, and leaves the status as it was.
import { MarketingCampaignSpec } from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse,
} from "@payroll/marketing/marketing";
import { openAds, readAcct } from "./ads-account";
import { toMinor } from "./ads-money";
import { campaignOf } from "./ads-record";
import type { MetaCtx } from "./ctx";
import { graph, send, type Ans } from "./graph";
import { once, outcomeUnknown, sendOnce } from "./ledger";

const bad = (m: string) => marketingRefuse("invalid-input", m);

/** Lowers the budget and the total of a campaign. */
export async function updateCampaign(ctx: MetaCtx, client: string,
  i: { idempotencyKey: string; campaignId: unknown; spec: unknown }):
  Ans<object> {
  const c = await campaignOf(ctx, client, i.campaignId);
  if (!c.ok) return c;
  const p = marketingParse(MarketingCampaignSpec, i.spec, "invalid-input");
  if (!p.ok) return p;
  if (p.value.client !== client || p.value.id !== c.rec.spec) {
    return marketingRefuse("client-mismatch", "that plan is not the "
      + "one this campaign was made from");
  }
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  const w = { client, platform: "meta-ads" };
  return once(ctx, client, i.idempotencyKey, "updateCampaign", i,
    async (st) => {
      if (st.pending()) return outcomeUnknown();
      const a = await readAcct(ctx, client, o);
      if (!a.ok) return a;
      const now = await graph(ctx, w, o.token, c.pid, { fields:
        "daily_budget,lifetime_budget,spend_cap" });
      if (!now.ok) return now;
      const f = lowered(now.json, p.value, a.acct.currency);
      if (typeof f === "string") return bad(f);
      if (Object.keys(f).length) {
        const r = await sendOnce(st, "update", () => send(ctx, w,
          o.token, { method: "POST", path: c.pid, form: f }));
        if (!r.ok) return r;
      }
      return marketingOk({ campaign: { ...c.rec,
        total: p.value.common.total } });
    });
}

/** The fields to change, or the reason none may be. */
function lowered(now: Record<string, unknown>,
  spec: ReturnType<typeof MarketingCampaignSpec.parse>, cur: string):
  Record<string, number> | string {
  const b = spec.common.budget;
  const key = b.per === "day" ? "daily_budget" : "lifetime_budget";
  const other = b.per === "day" ? "lifetime_budget" : "daily_budget";
  const budget = toMinor(b.amount, cur), total = toMinor(spec.common.total,
    cur);
  if (budget === undefined || total === undefined) return "an amount "
    + `does not fit the smallest unit of ${cur}`;
  if (Number(now[other]) > 0) return "the kind of budget cannot change";
  const was = Number(now[key]), cap = Number(now.spend_cap);
  if (!(was > 0) || !(cap > 0)) return "the campaign has no budget of "
    + "that kind or no total to lower";
  if (budget > was || total > cap) return "raising is not done here: "
    + "an update only lowers; raiseTotal is its own operation";
  return { ...(budget < was ? { [key]: budget } : {}),
    ...(total < cap ? { spend_cap: total } : {}) };
}
