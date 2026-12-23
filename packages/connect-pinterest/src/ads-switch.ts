// Switching a Pinterest campaign on or off: its ads, ad groups and the
// campaign itself. A switch Pinterest only half did is not done.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { call, opened, refused, type Named, type Opened }
  from "./ads-write";
import type { Ans } from "./call";
import type { PinCtx } from "./ctx";
import type { Steps } from "./ledger";

/** The ids of a campaign's ad groups or ads, from Pinterest. */
async function idsOf(ctx: PinCtx, client: string, o: Opened,
  edge: string, pid: string): Ans<{ ids: string[] }> {
  const r = await call(ctx, client, o, "GET", edge, undefined,
    { campaign_ids: pid, page_size: 250 });
  if (!r.ok) return r;
  if (r.json.bookmark) return marketingRefuse("platform-error",
    `Pinterest holds more ${edge} than one page of this campaign`);
  const it = (Array.isArray(r.json.items) ? r.json.items : []) as
    { id?: unknown }[];
  const ids = it.map((x) => String(x.id));
  return ids.every((v) => /^\d{1,25}$/.test(v)) ? marketingOk({ ids })
    : marketingRefuse("platform-error", `Pinterest's ${edge} answer did `
      + "not name each item");
}

/** Sets the state of the ads, the ad groups, then the campaign (the
 * campaign first when pausing, so spend stops at once). */
export async function flip(ctx: PinCtx, client: string, { rec, acct, pid }:
  Named, status: "ACTIVE" | "PAUSED", st: Steps) {
  const o = await opened(ctx, client, acct);
  if (!o.ok) return o;
  const g = await idsOf(ctx, client, o.o, "ad_groups", pid);
  if (!g.ok) return g;
  const a = await idsOf(ctx, client, o.o, "ads", pid);
  if (!a.ok) return a;
  const cs: [string, string[]] = ["campaigns", [pid]];
  const order: [string, string[]][] = status === "PAUSED"
    ? [cs, ["ad_groups", g.ids], ["ads", a.ids]]
    : [["ads", a.ids], ["ad_groups", g.ids], cs];
  for (const [edge, ids] of order) {
    if (st.get(`${status}:${edge}`)) continue;
    const r = await call(ctx, client, o.o, "PATCH", edge, ids.map((id) =>
      ({ id, status, ...(edge === "ads" ? { ad_account_id: acct }
        : {}) })));
    if (!r.ok) return r;
    const no = refused(r.json);
    if (no) return marketingRefuse("platform-error", `Pinterest said: ${
      no}. Not every item of ${edge} was switched: look at the account`);
    await st.set(`${status}:${edge}`, "done");
  }
  return marketingOk({ campaign: { ...rec, state: status === "ACTIVE"
    ? "active" as const : "paused" as const } });
}
