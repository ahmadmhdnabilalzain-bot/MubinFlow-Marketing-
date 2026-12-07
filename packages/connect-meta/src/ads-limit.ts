// The account's own spending limit: read it, and set it. Page: Ad
// Account reference. Reading `spend_cap` is in minor units ("cents
// for USD"); the Updating section says the value sent is "in
// standard denomination of the currency, e.g. 23.50", and that 0
// removes the cap. The two differ, so a set is read back at once and
// put back as it was if it did not land as asked.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import {
  describe, openAds, readAcct,
} from "./ads-account";
import { fromMinor, toMinor } from "./ads-money";
import type { MetaCtx } from "./ctx";
import { send, type Ans } from "./graph";
import { once, outcomeUnknown, sendOnce } from "./ledger";

const bad = (m: string) => marketingRefuse("invalid-input", m);

/** What the account says about its own limit. */
export async function readLimit(ctx: MetaCtx, client: string): Ans<object> {
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  const a = await readAcct(ctx, client, o);
  return a.ok ? marketingOk({ account: describe(a.acct) }) : a;
}

/** Sets the limit, in the account's currency, and checks it. */
export async function setAccountLimit(ctx: MetaCtx, client: string,
  i: { idempotencyKey: string; platform: unknown; amount: unknown }):
  Ans<object> {
  if (i.platform !== "meta-ads") return marketingRefuse(
    "operation-not-offered", "an account limit is set on the ad "
    + "platform `meta-ads`");
  if (typeof i.amount !== "string" || !/^\d{1,9}\.\d{2}$/.test(i.amount)
    || Number(i.amount) <= 0) return bad("an amount above zero");
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  const w = { client, platform: "meta-ads" };
  const amount = i.amount;
  return once(ctx, client, i.idempotencyKey, "setAccountLimit", i,
    async (st) => {
      if (st.pending()) return outcomeUnknown();
      const a = await readAcct(ctx, client, o);
      if (!a.ok) return a;
      const want = toMinor(amount, a.acct.currency);
      if (want === undefined) return bad("the amount does not fit the "
        + `smallest unit of ${a.acct.currency}`);
      const set = (v: string) => send(ctx, w, o.token, { method: "POST",
        path: `act_${o.acct}`, form: { spend_cap: v } });
      const r = await sendOnce(st, "limit", () => set(amount));
      if (!r.ok) return r;
      const b = await readAcct(ctx, client, o);
      if (b.ok && b.acct.capMinor === want) return marketingOk(
        { account: describe(b.acct) });
      const back = await sendOnce(st, "restore", () => set(restore(
        a.acct.capMinor, a.acct.currency)));
      return marketingRefuse("platform-error", "the limit did not land "
        + `as asked; ${back.ok ? "it was put back" : "putting it back "
        + "failed: check the account"}`);
    });
}

/** The old cap as the Updating section takes it (standard unit). */
const restore = (minor: number, cur: string) =>
  minor === 0 ? "0" : fromMinor(minor, cur) ?? "0";
