// The ad account of a client: which one is used, and what it says
// about its own money. Pages: Ad Account reference (spend_cap,
// amount_spent, currency, min_daily_budget, account_status), read
// 2026-12-07 at developers.facebook.com/docs/marketing-api/reference/
// ad-account (it shows no date for the fields; v25.0 examples).
import {
  marketingHolds, marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { graph, isId, type Ans } from "./graph";
import { fromMinor, offsetOf } from "./ads-money";
import { openSession, type Session } from "./session";

const KEY = "~ad-account";
const bad = (m: string) => marketingRefuse("invalid-input", m);
export const ACCOUNT_FIELDS =
  "currency,account_status,spend_cap,amount_spent,min_daily_budget";

/** What an account says about itself; money in minor units. */
export type Acct = {
  id: string; currency: string; status: number;
  /** 0 is "no cap", as Meta says it. */
  capMinor: number; spentMinor: number; minDailyMinor?: number;
};
export type Opened = { session: Session; token: string; acct: string };

/** The token of the client's link: the user's, from either link. */
async function tokenOf(ctx: MetaCtx, client: string) {
  for (const p of ["facebook", "instagram"]) {
    const o = await openSession(ctx, client, p);
    if (o.ok) return o;
    if (o.code !== "not-linked") return o;
  }
  return marketingRefuse("not-linked", "no link to a Meta platform");
}

/** The account the client has chosen, and the token to reach it. */
export async function openAds(ctx: MetaCtx, client: string):
Ans<Opened> {
  const t = await tokenOf(ctx, client);
  if (!t.ok) return t;
  const e = await ctx.ledger.get(client, KEY);
  const id = e?.steps.account;
  if (!isId(id)) return marketingRefuse("not-linked", "no ad account "
    + "has been chosen: call ads.useAccount first");
  return marketingOk({ session: t.session, token: t.session.user,
    acct: id });
}

/** Reads the account's currency and its own limit. */
export async function readAcct(ctx: MetaCtx, client: string, o: Opened):
Ans<{ acct: Acct }> {
  const r = await graph(ctx, { client, platform: "meta-ads" }, o.token,
    `act_${o.acct}`, { fields: ACCOUNT_FIELDS });
  if (!r.ok) return r;
  const j = r.json;
  const num = (v: unknown) => Number.isSafeInteger(Number(v))
    ? Number(v) : undefined;
  const cap = num(j.spend_cap ?? 0), spent = num(j.amount_spent ?? 0);
  if (!offsetOf(j.currency) || cap === undefined || spent === undefined) {
    return marketingRefuse("platform-error", "Meta's account answer "
      + "has a currency or amount this connector cannot read");
  }
  const min = num(j.min_daily_budget);
  return marketingOk({ acct: { id: o.acct, currency: String(j.currency),
    status: Number(j.account_status), capMinor: cap, spentMinor: spent,
    ...(min === undefined ? {} : { minDailyMinor: min }) } });
}

/** Chooses the ad account for a client, after reading it. */
export async function useAccount(ctx: MetaCtx, cap: unknown,
  client: string, i: { adAccount: unknown }): Ans<{ account: object }> {
  if (!marketingHolds(cap, "worker")) return marketingRefuse(
    "not-permitted", "the action worker alone writes");
  const raw = typeof i?.adAccount === "string"
    ? i.adAccount.replace(/^act_/, "") : "";
  if (!isId(raw)) return bad("an ad account is act_ and digits");
  const t = await tokenOf(ctx, client);
  if (!t.ok) return t;
  const a = await readAcct(ctx, client, { session: t.session,
    token: t.session.user, acct: raw });
  if (!a.ok) return a;
  await ctx.ledger.put(client, KEY, { shape: KEY, op: "useAccount",
    steps: { account: raw } });
  return marketingOk({ account: describe(a.acct) });
}

/** An account as an answer shows it: money as contract money. */
export function describe(a: Acct) {
  return { id: `act_${a.id}`, currency: a.currency,
    active: a.status === 1,
    limit: a.capMinor === 0 ? "none"
      : fromMinor(a.capMinor, a.currency),
    spent: fromMinor(a.spentMinor, a.currency),
    left: a.capMinor === 0 ? "no limit set"
      : fromMinor(Math.max(0, a.capMinor - a.spentMinor), a.currency) };
}
