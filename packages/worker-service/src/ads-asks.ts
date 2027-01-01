// A call of the ads order that our side owes (the link, the plan, the
// creative maker, a campaign writer) and that brings nothing (LEDGER
// 4un, 5dg): made at most `MARKETING_TALK_ASKS` times in all, then one
// stored row for the account manager with the order's id. Only the answer
// goOn buys one more try; stop or settled buys none. A call is counted
// before it is made, so one a dead process never heard of still counts.
import { TEAM_QUEUE } from "@payroll/contract";
import { quietDue, quieted, unanswered, type Quiet, refused }
  from "./search-quiet";
import { createHash } from "node:crypto";
import { MARKETING_TALK_ASKS } from "@payroll/contract";
import {
  marketingHeldAlarm, marketingHeldOver, type MarketingStore,
} from "@payroll/marketing/marketing";
import { COLL, type AdsRun } from "./ads-core";
import { AdsSilent } from "./ads-ports";
import type { JobEnv } from "./jobs";
import { clearMatter } from "./team-matter";

/** `place` is `link`, `plan`, `make` or `build-<platform>`. */
export type AdsAsk = { n: number; go: number; row?: true;
  /** A call begun and not heard of: the process may have died in it. */
  open?: true;
  /** A seat that gives no answer, on its clock (search-quiet.ts). */
  quiet?: Quiet;
  /** The row stands and tries of its own are left after a silence. */
  spare?: boolean;
  /** The days the row asks a person to set by hand. */
  dates?: { startDate: string; endDate: string } };

const START = "ads-ask ";

export function adsAskSubject(order: string, place: string): string {
  const whole = `${START}${place} ${order}`;
  return whole.length <= 80 ? whole : `${START}${place} ${createHash(
    "sha256").update(order).digest("hex").slice(0, 24)}`;
}

export const keepAsks = (r: AdsRun) =>
  r.e.records.put(COLL, `${r.client}/${r.order}`, r.s);

export const askOf = (r: AdsRun, place: string): AdsAsk =>
  (r.s.asks ??= {})[place] ??= { n: 0, go: 0 };

async function rowOf(r: AdsRun, place: string) {
  const got = await r.e.host.ports.store.get(r.client, "alarm",
    `talk-held/${adsAskSubject(r.order, place)}`);
  if (got.ok) return got.record;
  if (got.code === "not-found") return undefined;
  throw new Error(`the ${place} row could not be read`);
}

/** Counts one call as begun; kept before anything is sent. */
export async function begin(r: AdsRun, place: string): Promise<void> {
  const a = askOf(r, place);
  a.n += 1;
  a.open = true;
  await keepAsks(r);
}

const CUT = "a try was cut off before its end was known";

/** `goOn`: a person bought this one try. `held`: nothing is asked. A try
 * left open was cut off (the job's lease is ours, so no one else is on
 * it): where it may not be made again by itself (`again`), or was the
 * last, or was a person's, the row is raised again. */
export async function mayAsk(r: AdsRun, place: string, again = true,
  why = CUT): Promise<"go" | "goOn" | "held"> {
  const a = r.s.asks?.[place];
  if (a?.open) {
    delete a.open;
    if (!again || a.row || a.n >= MARKETING_TALK_ASKS) {
      await noAnswer(r, place, why, true);
      await keepAsks(r);
      return "held";
    }
  }
  if (!a?.row) return "go";
  const row = await rowOf(r, place);
  if (!row) {
    delete a.row;
    return "go";
  }
  if (row.closedAt) return await checked(r, place, row, again);
  if (row.answer?.reply?.do === "stop") return "held";
  const goOns = row.goOns ?? 0;
  if (goOns <= a.go) return "held";
  // kept by `begin`, in the one write that marks the try as started
  a.go = goOns;
  return "goOn";
}

/** A person marked the row settled: that buys one real check, and the
 * same row opens again if the thing still fails. Where a call could make
 * a thing twice (`again` false) nothing is called and it opens at once. */
async function checked(r: AdsRun, place: string,
  row: { closedWhy?: string | undefined }, again: boolean):
  Promise<"go" | "held"> {
  const a = askOf(r, place);
  if (row.closedWhy === undefined && !again) {
    await noAnswer(r, place, "marked settled, and still not done", true);
    await keepAsks(r);
    return "held";
  }
  delete a.row;
  return "go";
}

/** Reads and sums that cost nothing are never held back. */
const FREE = ["link", "plan"];

const WHAT: Record<string, string> = {
  link: "the ad accounts step is not done",
  plan: "the plan is not made", make: "the ads are not made" };
const what = (place: string) => WHAT[place]
  ?? (place.startsWith("dates-")
    ? `the ${place.slice("dates-".length)} campaign's days are not moved`
    : `the ${place.slice("build-".length)} campaign is not confirmed built`);

/** A begun call brought nothing. After the last one, or at once where
 * calling again could make a thing twice (`now`), the one row. */
export async function noAnswer(r: AdsRun, place: string, why: string,
  now = false): Promise<void> {
  const a = askOf(r, place);
  delete a.open;
  if (!now && !a.row && a.n < MARKETING_TALK_ASKS) return;
  const all = a.n + (a.quiet?.tries ?? 0);
  const tail = `Asked ${all} time${all === 1 ? "" : "s"}. `
    + (a.quiet ? "It is asked again by the clock and goes on by itself once "
      + "it answers." : FREE.includes(place) ? "It is tried at every pass; "
      + "this row closes when it works." : "Nothing is asked again by "
      + "itself: answer goOn for one more try, or stop.");
  const head = `order ${r.order}: ${what(place)}: `;
  const whole = `${head}${why}. ${tail}`;
  const subject = adsAskSubject(r.order, place);
  if (!await marketingHeldAlarm(r.e.host.ports.store, r.client, subject,
    "your ads", whole.length <= 400 ? whole
      : `${head}the whole reason is on this row. ${tail}`, r.at, "run",
    "account-manager", undefined, undefined, undefined, r.order)) {
    throw new Error(`no row could be raised on order ${r.order}`);
  }
  await rowWords(r.e.host.ports.store, r.client, subject, why);
  a.row = true;
  a.go = (await rowOf(r, place))?.goOns ?? 0;
}

/** The whole text stands on the row, whatever its short line holds. */
export async function rowWords(store: MarketingStore, client: string,
  subject: string, words: string): Promise<void> {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok) throw new Error(`the row ${subject} could not be read`);
  if (got.record.words === words) return;
  const w = await store.replace(client, "alarm",
    { ...got.record, words }, got.version);
  if (!w.ok) throw new Error(`the row ${subject} could not be written`);
}

/** An answer came: the count starts over and the row closes. */
export async function heard(r: AdsRun, place: string): Promise<void> {
  const a = r.s.asks?.[place];
  if (!a) return;
  if (a.row && !await marketingHeldOver(r.e.host.ports.store, r.client,
    adsAskSubject(r.order, place), "the step ran past it", r.at)) {
    throw new Error(`the ${place} row could not be closed`);
  }
  delete r.s.asks![place];
}

/** A talk of this order already waits for a person: it has its row. */
async function talkStands(r: AdsRun): Promise<boolean> {
  const rows = await r.e.host.ports.store.list(r.client, "alarm", (x) =>
    !x.closedAt && x.subject.startsWith(`talk ${r.order}/`));
  return rows.ok && rows.records.length > 0;
}

/** Nothing is asked now. A silent seat waits only for its clock: a
 * person's goOn asks at once, their stop asks no more. A seat that
 * answers again after a silence keeps the rest of its own three tries. */
async function held(r: AdsRun, place: string): Promise<boolean> {
  const a = r.s.asks?.[place];
  // a try left open was cut off: a hung seat, which is silence too
  if (a?.open) {
    delete a.open;
    await silence(r, place, CUT);
    await keepAsks(r);
  }
  const q = a?.quiet, spare = a?.spare && a.n < MARKETING_TALK_ASKS;
  if (!a || (!q && !spare)) return await mayAsk(r, place) === "held";
  const row = a.row ? await rowOf(r, place) : undefined;
  if (row?.answer?.reply?.do === "stop") return true;
  if (row?.closedAt) delete a.row;
  if ((row?.goOns ?? 0) > a.go) {
    a.go = row!.goOns!;
    return false;
  }
  return !!q && !quietDue(q, r.at, false);
}

/** One asking that brought no answer is no try on the work. One row by
 * the third, or `now` for a refused key; a row already there is made to
 * say it goes on by itself. */
async function silence(r: AdsRun, place: string, why: string,
  now = false) {
  const a = askOf(r, place);
  a.quiet = quieted(a.quiet, place, r.at);
  a.n -= 1;
  // a talk that told the team already holds the one row of this silence
  if (!a.row && !now && await talkStands(r)) return;
  if (a.row ? a.quiet.tries === 1
    : now || a.quiet.tries >= MARKETING_TALK_ASKS) {
    await noAnswer(r, place, why, true);
  }
}

/** The seat answered, and wrongly: a try on the work. */
async function failed(r: AdsRun, place: string, why: string) {
  const a = askOf(r, place);
  const spare = !!a.quiet || !!a.spare;
  delete a.quiet;
  delete a.spare;
  if (spare && a.n < MARKETING_TALK_ASKS) a.spare = true;
  else await noAnswer(r, place, why);
}

/** One counted call of ours; null where nothing is asked now. An error
 * that is the client's to mend (`theirs`), or that a talk already holds,
 * raises no row of this kind. */
export async function asked<T>(r: AdsRun, place: string,
  call: () => Promise<T>, theirs: (x: unknown) => boolean = () => false):
  Promise<T | null> {
  if (await held(r, place)) return null;
  await begin(r, place);
  try {
    const got = await call();
    await heard(r, place);
    return got;
  } catch (x) {
    const a = askOf(r, place);
    delete a.open;
    if (x instanceof AdsSilent || unanswered(x) || refused(x)) {
      await silence(r, place, (x as Error).message, refused(x));
    }
    else if (!theirs(x) && !await talkStands(r)) {
      await failed(r, place, String((x as Error).message));
    } else if (!a.row) delete r.s.asks![place];
    throw x;
  }
}

/** The link and the plan: tried at every pass, and after the last
 * failure one row stands until they work. An error that is the client's
 * to mend or has its own row (`theirs`) raises none. */
export async function watched<T>(r: AdsRun, place: "link" | "plan",
  call: () => Promise<T>, theirs: (x: unknown) => boolean): Promise<T> {
  try {
    const got = await call();
    await heard(r, place);
    return got;
  } catch (x) {
    if (theirs(x) || await talkStands(r)) await heard(r, place);
    else {
      const a = askOf(r, place);
      a.n += 1;
      // a row a person settled is no row: the check has just failed
      if (a.row && (await rowOf(r, place))?.closedAt) delete a.row;
      // a refused key is the team's at once
      if (!a.row && (refused(x) || a.n >= MARKETING_TALK_ASKS)) {
        await noAnswer(r, place, String((x as Error).message), true);
      }
    }
    throw x;
  }
}

/** A closed order asks nothing: its rows close. */
export async function closeAsks(e: JobEnv, client: string, order: string,
  at: string): Promise<void> {
  // no ad of a closed order is waited for
  for (const m of await e.records.list(TEAM_QUEUE,
    `${client}/${order}/ad-waits/`)) await clearMatter(e, m.key);
  const rows = await e.host.ports.store.list(client, "alarm", (x) =>
    !x.closedAt && x.order === order && x.subject.startsWith(START));
  if (!rows.ok) return;
  for (const { record } of rows.records) {
    await marketingHeldOver(e.host.ports.store, client, record.subject,
      "the order is closed", at);
  }
}
