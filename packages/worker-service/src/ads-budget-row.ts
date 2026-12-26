// A campaign already running keeps its cap when the client changes the
// budget. The account manager is told on one row a campaign, whose words
// follow the state as it now is; it closes when the two agree again. A
// raised budget may be declined with words. A lowered one is the client's
// money: it is told again by the clock until the campaign is at or under.
import { createHash } from "node:crypto";
import {
  marketingHeldAlarm, marketingHeldOver,
} from "@payroll/marketing/marketing";
import { addDays, gulfDate, makePlan, type AdsRun } from "./ads-core";
import type {
  AdsPlan, AdsPlatform, AdsPlatformPlan,
} from "./ads-ports";

const hash = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 16);

/** What the row says of one campaign, or undefined where all agree. */
function state(r: AdsRun, was: AdsPlatformPlan,
  asked: AdsPlatformPlan | undefined) {
  const hand = r.s.setByHand?.[was.platform];
  const cap = hand?.aed ?? r.s.built[was.platform]?.dailyAed ?? was.dailyAed;
  const want = asked?.dailyAed ?? 0;
  if (want < cap) {
    return { lowered: true, figures: `the campaign still spends up to AED ${
      cap} a day; the client asked for AED ${want}: lower or pause it `
      + `(order ${r.order}, ${was.platform})` };
  }
  // set by hand at or under what is still asked: nothing left to say
  if (hand && hand.asked === want) return undefined;
  if (asked && asked.dailyAed === was.dailyAed
    && asked.totalAed === was.totalAed) return undefined;
  return { lowered: false, figures: `agreed higher sum, not set yet: AED ${
    want} a day asked, the campaign is set to AED ${cap}: raise it on the `
    + `platform yourself, then answer done with the daily figure (order ${
      r.order}, ${was.platform})` };
}

/** A declared "done" on the row: the figure now set is the cap. */
async function declared(r: AdsRun, subject: string, platform: AdsPlatform,
  asked: number) {
  const got = await r.e.host.ports.store.get(r.client, "alarm",
    `talk-held/${subject}`);
  const reply = got.ok ? got.record.answer?.reply : undefined;
  if (reply?.do === "done") {
    (r.s.setByHand ??= {})[platform] = { aed: reply.dailyAed, asked };
  }
}

/** Compares the budget the client now asks with what each launched
 * campaign has set, before anything else a pass does. */
export async function budgetCheck(r: AdsRun) {
  const old = r.s.plan;
  if (!old || !Object.keys(r.s.launched).length) return;
  await budgetRows(r, old, makePlan(r.order, r.cfg.form, r.s.linked,
    addDays(gulfDate(r.at), 1), r.at, r.s.planNo ?? 1));
}

/** Brings each running campaign's row up to the plan `now` asks for. */
async function budgetRows(r: AdsRun, old: AdsPlan, now: AdsPlan) {
  const store = r.e.host.ports.store;
  let lower = false;
  for (const was of old.platforms) {
    if (!r.s.launched[was.platform]) continue;
    const subject = `ads budget ${hash(`${r.order}/${was.platform}`)}`;
    const next = now.platforms.find((p) => p.platform === was.platform);
    await declared(r, subject, was.platform, next?.dailyAed ?? 0);
    const s = state(r, was, next);
    lower ||= s?.lowered === true;
    const told = s
      ? await marketingHeldAlarm(store, r.client, subject, "your ad budget",
        s.figures, r.at, "ads", "account-manager",
        s.lowered ? "ads-over-budget" : undefined)
      : await marketingHeldOver(store, r.client, subject,
        "the campaign and the budget agree again", r.at);
    if (!told) throw new Error(`nobody was told of ${subject}`);
  }
  if (lower) r.s.overBudget = true;
  else delete r.s.overBudget;
}
