// What the budget row of one running campaign says: the figure the
// client asks beside the figure set, and the spend beside both. Words
// only; nothing here reads or writes a store.
import { addDays, gulfDate, type AdsRun } from "./ads-core";
import type { AdsPlatform, AdsPlatformPlan } from "./ads-ports";
import type { RunState } from "./ads-run";
import { PLATFORM_NAMES } from "./platform-names";

export type BudgetSays = {
  /** The campaign spends, or is set, over what the client allows. */
  over: boolean; figures: string;
  /** The spend of two days running was not read: unknown, never 0. */
  unread?: true };

/** The daily figure the campaign is set to, as far as it is known. */
const capOf = (r: AdsRun, was: AdsPlatformPlan) =>
  r.s.setByHand?.[was.platform]?.aed
  ?? r.s.built[was.platform]?.dailyAed ?? was.dailyAed;

/** The first spend since any declared figure that is over `cap`: one day
 * above twice it, or two full days above 1.25 times it together. */
function overSpend(r: AdsRun, x: AdsPlatform, cap: number,
  days: RunState["days"]): string | undefined {
  const hand = r.s.setByHand?.[x], today = gulfDate(r.at);
  const all = Object.entries(days[x] ?? {}).sort()
    .filter(([d]) => !hand || d > gulfDate(hand.at));
  for (const [i, [d, v]] of all.entries()) {
    if (v > 2 * cap) return `AED ${v} on ${d}`;
    const next = all[i + 1];
    if (next && next[0] < today && v + next[1] > 2.5 * cap) {
      return `AED ${v} on ${d} and AED ${next[1]} on ${next[0]}`;
    }
  }
  return undefined;
}

/** The first two full days running whose spend was not read, since the
 * start or any declared figure. */
function unread(r: AdsRun, x: AdsPlatform, days: RunState["days"],
  part: readonly string[]) {
  const hand = r.s.setByHand?.[x], today = gulfDate(r.at);
  const from = hand ? addDays(gulfDate(hand.at), 1)
    : gulfDate(r.s.launched[x]!.at);
  const all = days[x] ?? {};
  const read = (d: string) => d in all && !part.includes(`${x} ${d}`);
  for (let d = from; addDays(d, 1) < today; d = addDays(d, 1)) {
    const next = addDays(d, 1);
    if (!read(d) && !read(next)) return `${d} and ${next}`;
  }
  return undefined;
}

const since = (r: AdsRun, x: AdsPlatform) =>
  r.s.agreed?.[x]?.at.slice(0, 16).replace("T", " ");

/** The client's raise since a stop, from the figure before it. */
export const raiseSays = (from: number, to: number, per: "day" | "month") =>
  `the client raised the budget from AED ${from} to AED ${to} a ${per}`;

/** A campaign that was stopped, when the client raises the budget. */
export const stoppedSays = (r: AdsRun, x: AdsPlatform, from: number,
  want: number, held: string) => `${raiseSays(from, want, "day")} after the `
  + `campaign was stopped on ${gulfDate(held)}; it does not run; to run it `
  + `again, open a new ads order for the client: it asks them for the money `
  + `(order ${r.order}, ${x})`;

/** A stop asked that the platform does not confirm. */
export const unpausedSays = (r: AdsRun, x: AdsPlatform) =>
  `${PLATFORM_NAMES[x].en} has not confirmed the pause asked: pause it on `
  + `${PLATFORM_NAMES[x].en} by hand now (order ${r.order})`;

/** The last day the plan runs a campaign, as the daily run counts it. */
export function plannedEnd(r: AdsRun, was: AdsPlatformPlan) {
  const began = gulfDate(r.s.launched[was.platform]!.at);
  const start = r.s.plan!.startDate;
  return addDays(began < start ? began : start, was.days - 1);
}

/** A raise while a crisis hold keeps every campaign still. */
export const waitsSays = (r: AdsRun, x: AdsPlatform, want: number) =>
  `the client's budget is now AED ${want} a day; the raise waits until the `
  + `crisis hold is lifted, and is asked again then (order ${r.order}, ${x}; `
  + `asked since ${since(r, x)})`;

/** A raise on an order that has closed. */
export const closedSays = (order: string, from: number, monthly: number) =>
  `the order is closed; ${raiseSays(from, monthly, "month")} after the `
  + `campaign stopped: a raise needs a new ads order (order ${order})`;

/** A campaign past its end and not known to have stopped. */
export const endedSays = (r: AdsRun, x: AdsPlatform, end: string) =>
  `planned end ${end}, the platform does not confirm it stopped: look `
  + `there (order ${r.order}, ${x})`;

/** What the row says of one campaign, or undefined where all agree. */
export function budgetSays(r: AdsRun, was: AdsPlatformPlan,
  asked: AdsPlatformPlan | undefined, days: RunState["days"],
  part: readonly string[] = []):
  BudgetSays | undefined {
  const x = was.platform, hand = r.s.setByHand?.[x];
  const cap = capOf(r, was), want = asked?.dailyAed ?? 0;
  const since = r.s.agreed?.[x]?.at.slice(0, 16).replace("T", " ");
  const tail = `(order ${r.order}, ${x}; asked since ${since})`;
  const spent = overSpend(r, x, cap, days);
  if (spent) {
    return { over: true, figures: `${hand ? "declared" : "set to"} AED ${
      cap} a day, still spending ${spent}; the client asked for AED ${
      want}: lower or pause it ${tail}` };
  }
  if (want < cap) {
    return { over: true, figures: `the campaign still spends up to AED ${
      cap} a day; the client asked for AED ${want}: lower or pause it ${
      tail}` };
  }
  // the plan as it was, and nothing set by hand: nothing to say
  if (want === cap || (!hand && asked && asked.dailyAed === was.dailyAed
    && asked.totalAed === was.totalAed)) {
    const gap = unread(r, x, days, part);
    return gap ? { over: false, unread: true, figures: `the spend was not `
      + `read on ${gap}, so what the campaign spends against AED ${cap} a `
      + `day is not known: look on the platform ${tail}` } : undefined;
  }
  return { over: false, figures: `agreed higher sum, not set yet: AED ${
    want} a day asked, the campaign is set to AED ${cap}: raise it on the `
    + `platform yourself, then answer done with the daily figure ${tail}` };
}
