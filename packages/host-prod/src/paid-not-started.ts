// A paid order that is not started: the account manager's one row, said
// again each day while it stands, closed when the order starts.
import {
  marketingHeldOver, marketingKeyedId, marketingShown, marketingStandingRow,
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

/** Raises or keeps the row under `subject`. An answer rests it one day:
 * the order still not started, it opens again with the answer quoted. */
export async function tellNotStarted(h: ProdHost, client: string,
  order: string, subject: string, words: string): Promise<void> {
  const named = await namedOrder(h, client, order);
  const at = h.time.iso();
  const stood = await marketingStandingRow(h.ports.store, client, {
    subject, what: named, head: `${named} is PAID and not started:`,
    why: words, order }, at);
  if (stood === "failed") throw new Error(`no row for ${named}`);
  if (stood === "rests") return;
  await h.ports.notify.put(client, { to: { kind: "operator" },
    kind: "to-read", refersTo: ["order-not-opened", order.toLowerCase()],
    idempotencyKey: marketingKeyedId("order-file", client, order,
      at.slice(0, 10)) });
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
  unopened(order), `${marketingShown(why, 90)}. ${WAY[code]}`);

/** The order has started: both its rows close. */
export async function openedAtLast(h: ProdHost, client: string,
  order: string): Promise<void> {
  for (const subject of [unopened(order), `order-file ${order}`]) {
    if (!await marketingHeldOver(h.ports.store, client, subject,
      "the order was opened", h.time.iso())) {
      throw new Error(`the row of order ${order} could not be closed`);
    }
  }
}
