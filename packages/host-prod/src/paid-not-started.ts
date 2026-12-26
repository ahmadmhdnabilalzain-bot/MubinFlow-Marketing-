// A paid order that is not started: the account manager's one row, said
// again each day until it is answered, closed when the order starts.
import {
  marketingHeldAlarm, marketingHeldOver, marketingKeyedId,
} from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";

/** The order as the team knows it: its id and, where filed, its job. */
export async function namedOrder(h: ProdHost, client: string,
  order: string): Promise<string> {
  const jobs = await h.ports.store.list(client, "job",
    (j) => j.order === order);
  const job = jobs.ok ? jobs.records[0]?.record.number : undefined;
  return job === undefined ? `order ${order}` : `order ${order} (${job})`;
}

/** Raises or keeps the row under `subject`. False once somebody has
 * acted: nothing more is said. */
export async function tellNotStarted(h: ProdHost, client: string,
  order: string, subject: string, words: string): Promise<boolean> {
  const named = await namedOrder(h, client, order);
  if (!await marketingHeldAlarm(h.ports.store, client, subject, named,
    `${named} is PAID and not started: ${words}`.slice(0, 400),
    h.time.iso(), "run")) {
    throw new Error(`no row could be raised for ${named}`);
  }
  const got = await h.ports.store.get(client, "alarm",
    `talk-held/${subject}`);
  if (got.ok && got.record.answer) return false;
  await h.ports.notify.put(client, { to: { kind: "operator" },
    kind: "to-read", refersTo: ["order-not-opened", order.toLowerCase()],
    idempotencyKey: marketingKeyedId("order-file", client, order,
      h.time.iso().slice(0, 10)) });
  return true;
}

const unopened = (order: string) => `order-open ${order}`;

const WAY = {
  "no-intake": "The account manager has the client's signed intake handed "
    + "over; it then starts on the next try.",
  refused: "The account manager puts right what is named; it is tried "
    + "again on its own.",
  "no-tools": "The operator loads the order tools on this host; it is "
    + "tried again on its own.",
} as const;

/** The row of an order whose file could not be opened. */
export const tellUnopened = (h: ProdHost, client: string, order: string,
  code: keyof typeof WAY, why: string) => tellNotStarted(h, client, order,
  unopened(order), `${why.slice(0, 150)}. ${WAY[code]}`);

export async function openedAtLast(h: ProdHost, client: string,
  order: string): Promise<void> {
  if (!await marketingHeldOver(h.ports.store, client, unopened(order),
    "the order was opened", h.time.iso())) {
    throw new Error(`the row of order ${order} could not be closed`);
  }
}
