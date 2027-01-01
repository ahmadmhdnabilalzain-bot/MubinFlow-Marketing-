// A paid call whose run died after it was sent leaves its attempt
// pending, and the piece waits on it: told once, never in silence. A
// person's "settled" on that row gives the call up.
import type { MarketingStore } from "../ports";
import { marketingClientRow } from "./consent-row";

/** Longer than a call may take to answer. */
export const MARKETING_UNANSWERED_MS = 3_600_000;

export const MARKETING_UNANSWERED = "unanswered ";

/** Dollars and cents of a sum in millionths, in whole numbers only. */
function usd(micros: number) {
  const cents = Math.ceil(micros / 10_000);
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}

export async function marketingUnansweredTold(store: MarketingStore,
  client: string, at: string): Promise<void> {
  const l = await store.list(client, "media-attempt", (a) =>
    a.state === "pending"
    && Date.parse(at) - Date.parse(a.madeAt) >= MARKETING_UNANSWERED_MS);
  // unread: the walk's own row for a failing read tells it
  if (!l.ok) return;
  for (const { record: a } of l.records) {
    const subject = `${MARKETING_UNANSWERED}${a.piece}/${a.asset}/${
      a.attempt}`;
    const row = await store.get(client, "alarm", `talk-held/${subject}`);
    // only "settled" closes this row with an answer: words leave it open
    if (row.ok && row.record.answer && row.record.closedAt) {
      // counted as charged, so the redo rules and the cap go on
      const w = await store.get(client, "media-attempt",
        `${a.piece}/${a.asset}/${a.attempt}`);
      if (!w.ok || !(await store.replace(client, "media-attempt",
        { ...w.record, state: "failed-charged", cost: a.estimate,
          note: "never answered: given up" }, w.version)).ok) {
        throw new Error(`the call ${subject} could not be given up`);
      }
      continue;
    }
    if (!await marketingClientRow(store, client, subject, "A paid call "
      + `for "${a.asset}" (attempt ${a.attempt}, about USD ${
        usd(a.estimate)}, sent ${a.madeAt}) was never `
      + "answered, so nothing more is made for its piece. What the "
      + "provider made may be in the paid records; settled gives the call "
      + "up.", at)) {
      throw new Error(`nobody was told of the unanswered call ${subject}`);
    }
  }
}
