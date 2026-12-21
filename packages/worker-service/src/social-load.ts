// The making load of the queue (LEDGER 4wm, 4wn): the work still to be
// made for other paid social months, in work units (static 1, carousel
// 1.5, motion 2, cinematic 6), and what the makers finish in an hour.
// The capacity check reads this before payment. `perHour` is a named
// input: until W-CAPACITY's measured throughput (tools/lib/capacity)
// is passed in, the default stands, and it says so.
import type { ServiceRecords } from "./records";
import type { SocialRecord } from "./social-order-types";
import type { Mix } from "./social-calendar";
import { WEIGHT, workOf, type Load } from "./social-window";

/** Work units the makers finish in an hour, all running in parallel
 * (a starting figure, not a measure). */
export const DEFAULT_PER_HOUR = 12;

const formOf = (p: SocialRecord["pieces"][number]) =>
  p.form ?? (p.kind === "carousel" ? "carousel" : p.kind === "post"
    ? "static" : p.film ? "cinematic" : "motion");

/** The work of an order's month not yet made. */
function remaining(rec: SocialRecord): number {
  if (rec.pieces.length === 0) {
    return rec.mix ? workOf(rec.mix) : rec.making?.total ?? 0;
  }
  return rec.pieces.filter((p) => p.check !== "passed")
    .reduce((n, p) => n + WEIGHT[formOf(p)], 0);
}

/** The load of the paid months still being made, except `except`
 * (`client/order`). A month is queued when its payment is seen, so
 * its record holds the making window. */
export async function queueLoad(r: ServiceRecords, except: string,
  perHour: number = DEFAULT_PER_HOUR): Promise<Load> {
  let ahead = 0;
  for (const x of await r.list<SocialRecord>("social-order")) {
    const rec = x.value;
    if (!rec.making || rec.making.shownAt || rec.closed
      || x.key === except) continue;
    ahead += remaining(rec);
  }
  return { ahead, perHour };
}

/** A month being made, as the capacity model replays it from payment. */
export type OpenMonth = { id: string; client: string; paidAtMs: number;
  mix: Partial<Mix> };

/** The months still being made, except `except` (`client/order`). */
export async function openMonths(r: ServiceRecords, except: string):
  Promise<OpenMonth[]> {
  const out: OpenMonth[] = [];
  for (const x of await r.list<SocialRecord>("social-order")) {
    const rec = x.value;
    if (!rec.making || rec.making.shownAt || rec.closed || !rec.mix
      || x.key === except) continue;
    out.push({ id: x.key, client: x.key.split("/")[0]!,
      paidAtMs: Date.parse(rec.making.paidAt), mix: rec.mix });
  }
  return out;
}
