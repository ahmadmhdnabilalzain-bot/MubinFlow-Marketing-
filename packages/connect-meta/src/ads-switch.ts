// Switching on, pausing, and stopping everything at once. Switching
// on takes the campaign's ad sets and ads with it, since each was
// made paused; pausing a campaign pauses what is under it (Meta's
// Campaign page: its active children take the effective status
// CAMPAIGN_PAUSED). Each call has its own key.
import { marketingOk } from "@payroll/marketing/marketing";
import { openAds, type Opened } from "./ads-account";
import { campaignOf } from "./ads-record";
import { listIds, setStatus } from "./ads-status";
import type { MetaCtx } from "./ctx";
import type { Ans } from "./graph";
import { once, outcomeUnknown, type Steps } from "./ledger";

async function turnOn(ctx: MetaCtx, client: string, o: Opened,
  st: Steps, pid: string): Ans<object> {
  const sets = await listIds(ctx, client, o, `${pid}/adsets`);
  if (!sets.ok) return sets;
  const ads = await listIds(ctx, client, o, `${pid}/ads`);
  if (!ads.ok) return ads;
  for (const x of [...sets.ids, ...ads.ids]) {
    const r = await setStatus(ctx, client, o, st, x.id, "ACTIVE");
    if (!r.ok) return r;
  }
  return setStatus(ctx, client, o, st, pid, "ACTIVE");
}

/** Starts a paused campaign: its ad sets and ads, then the campaign. */
export async function activate(ctx: MetaCtx, client: string,
  i: { idempotencyKey: string; campaignId: unknown }): Ans<object> {
  const c = await campaignOf(ctx, client, i.campaignId);
  if (!c.ok) return c;
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "activate", i, async (st) => {
    if (st.pending()) return outcomeUnknown();
    const r = await turnOn(ctx, client, o, st, c.pid);
    return r.ok ? marketingOk({ campaign: { ...c.rec,
      state: "active" as const } }) : r;
  });
}

/** Pauses a campaign. */
export async function pause(ctx: MetaCtx, client: string,
  i: { idempotencyKey: string; campaignId: unknown }): Ans<object> {
  const c = await campaignOf(ctx, client, i.campaignId);
  if (!c.ok) return c;
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "pause", i, async (st) => {
    const r = await setStatus(ctx, client, o, st, c.pid, "PAUSED");
    return r.ok ? marketingOk({ campaign: { ...c.rec,
      state: "paused" as const } }) : r;
  });
}

/** The statuses of a campaign that is switched on and may deliver. */
const RUNNING = '["ACTIVE","IN_PROCESS","WITH_ISSUES"]';

/** Pauses every running campaign of the account, and says which. A
 * campaign that could not be paused is named; the rest still are. */
export async function stopAll(ctx: MetaCtx, client: string,
  i: { idempotencyKey: string }): Ans<object> {
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "stopAll", i, async (st) => {
    const run = await listIds(ctx, client, o, `act_${o.acct}/campaigns`,
      { effective_status: RUNNING });
    if (!run.ok) return run;
    const paused: { id: string; name?: string }[] = [];
    const failed: { id: string; why: string }[] = [];
    for (const c of run.ids) {
      const r = await setStatus(ctx, client, o, st, c.id, "PAUSED");
      if (r.ok) paused.push(c);
      else failed.push({ id: c.id, why: r.message });
    }
    return marketingOk({ paused, failed });
  }, (r) => (r.failed as unknown[]).length === 0);
}
