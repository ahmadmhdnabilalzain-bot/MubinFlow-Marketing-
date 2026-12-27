// A silent creative maker or campaign writer (LEDGER 4un, 5dg): asked at
// most `MARKETING_TALK_ASKS` times in all, then one stored row for the
// account manager with the order's id. Only the answer goOn buys one
// more try; stop or settled buys none.
import { createHash } from "node:crypto";
import { MARKETING_TALK_ASKS } from "@payroll/contract";
import {
  marketingHeldAlarm, marketingHeldOver,
} from "@payroll/marketing/marketing";
import { COLL, type AdsRun } from "./ads-core";
import type { JobEnv } from "./jobs";

/** `place` is `make`, or `build-<platform>`. */
export type AdsAsk = { n: number; go: number; row?: true;
  /** A build left with no answer: it may or may not have been made. */
  sent?: true };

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

/** `goOn`: a person bought this one try. `held`: nothing is asked. */
export async function mayAsk(r: AdsRun, place: string):
  Promise<"go" | "goOn" | "held"> {
  const a = r.s.asks?.[place];
  if (!a?.row) return "go";
  const row = await rowOf(r, place);
  if (!row) {
    delete a.row;
    return "go";
  }
  if (row.closedAt || row.answer?.reply?.do === "stop") return "held";
  const goOns = row.goOns ?? 0;
  if (goOns <= a.go) return "held";
  a.go = goOns;
  await keepAsks(r);
  return "goOn";
}

const WHAT = (place: string) => place === "make" ? "the ads are not made"
  : `the ${place.slice("build-".length)} campaign is not confirmed built`;

/** One asking that brought nothing. After the last one, or at once where
 * asking again could make a thing twice (`now`), the one row. */
export async function noAnswer(r: AdsRun, place: string, why: string,
  now = false): Promise<void> {
  const a = askOf(r, place);
  a.n += 1;
  if (!now && !a.row && a.n < MARKETING_TALK_ASKS) return;
  const tail = `Asked ${a.n} time${a.n === 1 ? "" : "s"}. Nothing is `
    + "asked again by itself: answer goOn for one more try, or stop.";
  const head = `order ${r.order}: ${WHAT(place)}: `;
  const room = 400 - head.length - tail.length - 2;
  if (!await marketingHeldAlarm(r.e.host.ports.store, r.client,
    adsAskSubject(r.order, place), "your ads",
    `${head}${why.slice(0, room)}. ${tail}`, r.at, "run",
    "account-manager", undefined, undefined, undefined, r.order)) {
    throw new Error(`no row could be raised on order ${r.order}`);
  }
  a.row = true;
  a.go = (await rowOf(r, place))?.goOns ?? 0;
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

/** A call of the creative maker; null where nothing is asked now. */
export async function ofMaker<T>(r: AdsRun, call: () => Promise<T>):
  Promise<T | null> {
  if (await mayAsk(r, "make") === "held") return null;
  try {
    const got = await call();
    await heard(r, "make");
    return got;
  } catch (x) {
    if (!await talkStands(r)) {
      await noAnswer(r, "make", String((x as Error).message));
    }
    throw x;
  }
}

/** A closed order asks nothing: its rows close. */
export async function closeAsks(e: JobEnv, client: string, order: string,
  at: string): Promise<void> {
  const rows = await e.host.ports.store.list(client, "alarm", (x) =>
    !x.closedAt && x.order === order && x.subject.startsWith(START));
  if (!rows.ok) return;
  for (const { record } of rows.records) {
    await marketingHeldOver(e.host.ports.store, client, record.subject,
      "the order is closed", at);
  }
}
