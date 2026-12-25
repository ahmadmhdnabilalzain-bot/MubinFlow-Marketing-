// Where a client's website order stands, for the build bar (LEDGER
// 4xm): the step the order job filed (its record keeps the step and
// the time it began), the minutes left from the measured table, and
// whether the order waits on the client. Read only.
import type { OrderRecord } from "./website-order";
import type { ServiceRecords } from "./records";
import { AUTO_STEPS, isClientStep } from "./order-steps";
import { isSlow, loadTable, minutesFor } from "./step-times";

export type OrderClock = {
  /** The bar's stage: concepts are designing, what follows the
   * client's approval of a concept is the build. */
  stage: "designing" | "building";
  /** The order waits for the client: no time is promised. */
  waiting: boolean;
  /** Minutes of our own work left, from the measured table. */
  left: number;
  /** The step has run past its expected time. */
  slower: boolean;
  /** Something on our side stops the step: the client is told we are
   * on it, never that we are working. */
  held?: true;
};

const AUTO = Object.keys(AUTO_STEPS);
const EARLY = ["pick", "payment", "intake", "brief-confirm",
  "logo-job"];
const FIRST_BUILD = AUTO.indexOf("website-visuals");

/** The automatic steps still ahead while the order waits on `step`. */
function afterClient(step: string): string[] {
  if (["payment", "intake", "brief-confirm", "logo-job"].includes(step)) {
    return AUTO.slice(AUTO.indexOf("council-record"));
  }
  if (step === "pick" || step === "pick-lock") {
    return AUTO.slice(FIRST_BUILD);
  }
  if (["website-motion-choice", "website-film-script"].includes(step)) {
    return AUTO.slice(AUTO.indexOf("website-motion"));
  }
  return [];
}

/** The clock of the client's latest open website order, or null. */
export async function orderClockOf(records: ServiceRecords, client: string,
  now: string): Promise<OrderClock | null> {
  const all = await records.list<OrderRecord>("website-order", `${client}/`);
  const open = all.map((x) => x.value).filter((r) => !r.done && !r.closed)
    .sort((a, b) => b.since.localeCompare(a.since))[0];
  if (!open) return null;
  const at = AUTO.indexOf(open.step);
  const waiting = isClientStep(open.step);
  const table = await loadTable(records);
  const from = Date.parse(open.began ?? open.since);
  const spent = Math.max(0, (Date.parse(now) - from) / 60_000);
  const rest = at >= 0 ? AUTO.slice(at) : afterClient(open.step);
  // the flow's own count of what follows: a static site has no film
  const ahead = open.ahead ? rest.filter((s) => s === open.step
    || open.ahead!.includes(s)) : rest;
  const built = at >= FIRST_BUILD || (at < 0 && !EARLY.includes(open.step));
  const cur = at >= 0 ? minutesFor([open.step], table) : 0;
  const held = !waiting && ["team", "owner"].includes(
    open.waiting?.who ?? "");
  return { stage: built ? "building" : "designing", waiting,
    left: Math.max(0, Math.round(minutesFor(ahead, table)
      - (waiting || held ? 0 : spent))),
    slower: !waiting && !held && at >= 0 && isSlow(spent, cur),
    ...(held ? { held: true as const } : {}) };
}
