// A campaign already running keeps its cap when the client changes the
// budget. The account manager is told on one row a campaign, whose words
// follow the state as it now is; it closes when the two agree again. A
// raised budget may be declined with words. A lowered one is the client's
// money: it is told again by the clock until the campaign is at or under.
import { createHash } from "node:crypto";
import { marketingTalkWakeSlot } from "@payroll/engine/marketing";
import {
  marketingHeldAlarm, marketingHeldOver,
} from "@payroll/marketing/marketing";
import type { AdsRun } from "./ads-core";
import type { AdsPlan, AdsPlatformPlan } from "./ads-ports";

const hash = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 16);

/** What the row says of one campaign, or undefined where all agree. */
function state(r: AdsRun, was: AdsPlatformPlan,
  asked: AdsPlatformPlan | undefined) {
  const cap = r.s.built[was.platform]?.dailyAed ?? was.dailyAed;
  const want = asked?.dailyAed ?? 0;
  if (want < cap) {
    return { lowered: true, figures: `the campaign still spends up to AED ${
      cap} a day; the client asked for AED ${want}: lower or pause it `
      + `(order ${r.order}, ${was.platform})` };
  }
  if (asked && asked.dailyAed === was.dailyAed
    && asked.totalAed === was.totalAed) return undefined;
  return { lowered: false, figures: `order ${r.order}: the client changed `
    + `the budget, the running campaign still has the old one (${
      was.platform}: AED ${was.dailyAed} a day runs, AED ${want} asked)` };
}

/** A row that was answered is told again only where its figures moved,
 * or, for a lowered budget, when the clock comes to it. */
async function answeredStands(r: AdsRun, subject: string,
  s: { lowered: boolean; figures: string }) {
  const got = await r.e.host.ports.store.get(r.client, "alarm",
    `talk-held/${subject}`);
  const a = got.ok ? got.record : undefined;
  if (!a?.answer || a.figures !== s.figures) return false;
  return !s.lowered || r.at < marketingTalkWakeSlot(
    a.history?.[0]?.raisedAt ?? a.raisedAt, a.answer.at);
}

/** Brings each running campaign's row up to the plan `now` asks for. */
export async function budgetRows(r: AdsRun, old: AdsPlan, now: AdsPlan) {
  const store = r.e.host.ports.store;
  for (const was of old.platforms) {
    if (!r.s.launched[was.platform]) continue;
    const subject = `ads budget ${hash(`${r.order}/${was.platform}`)}`;
    const s = state(r, was,
      now.platforms.find((p) => p.platform === was.platform));
    if (s && await answeredStands(r, subject, s)) continue;
    const told = s
      ? await marketingHeldAlarm(store, r.client, subject, "your ad budget",
        s.figures, r.at, "ads")
      : await marketingHeldOver(store, r.client, subject,
        "the campaign and the budget agree again", r.at);
    if (!told) throw new Error(`nobody was told of ${subject}`);
  }
}
