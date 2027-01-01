// A client without their records: paid and not set up yet, or set up and
// a record gone. One row says which, and closes by itself.
import { HELD_TO } from "../../../tools/lib/held-to.mjs";
import {
  marketingHeldAlarm, marketingHeldOver, marketingHeldToldUp,
  type MarketingStore,
  type MarketingView,
} from "@payroll/marketing/marketing";

/** Told of a row past its answer time, once for each `id`. No agent run
 * may go before the set-up, so it goes straight to the team. */
export type Overdue = (client: string, id: string, message: string) =>
  Promise<void>;

export async function setupRow(store: MarketingStore, client: string,
  view: MarketingView, at: string, overdue?: Overdue,
  setUp?: (client: string) => Promise<void>): Promise<void> {
  const rows = [[`setup ${client}`, "The set-up is missing: this client has "
    + "paid, and no month is planned until it is done.",
  !view.setupLost && !!view.setupMissing && view.orders.some((o) => o.paid)],
  [`lost ${client}`, "Records of this client are gone: nothing is planned "
    + "until they are restored.", !!view.setupLost]] as const;
  for (const [subject, text, holds] of rows) {
    if (!holds) {
      await marketingHeldOver(store, client, subject, "resolved", at);
      continue;
    }
    await marketingHeldAlarm(store, client, subject, "your set-up", text,
      at, "run", HELD_TO);
    const got = await store.get(client, "alarm", `talk-held/${subject}`);
    const row = got.ok ? got.record : undefined;
    // words on it are a note: only the set-up itself ends it
    if (!row || row.closedAt
      || Date.parse(at) < Date.parse(row.answerBy)) continue;
    await marketingHeldToldUp(store, client, subject, 1, at);
    await overdue?.(client, `work-stopped:${subject}:${row.raisedAt}`,
      `${client}: ${text} Nobody has answered since ${row.raisedAt}.`);
  }
  if (rows.every(([, , holds]) => !holds)) await setUp?.(client);
}
