// A paid call whose run died after it was sent leaves its attempt
// pending, and the piece waits on it: told once, never in silence.
import type { MarketingStore } from "../ports";
import { marketingClientRow } from "./consent-row";

/** Longer than a call may take to answer. */
export const MARKETING_UNANSWERED_MS = 3_600_000;

export const MARKETING_UNANSWERED = "unanswered ";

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
    if (!await marketingClientRow(store, client, subject, "A paid call "
      + `for "${a.asset}" (attempt ${a.attempt}, about USD ${
        (a.estimate / 1e6).toFixed(2)}, sent ${a.madeAt}) was never `
      + "answered, so nothing more is made for its piece. What the "
      + "provider made may be collected in the paid records", at)) {
      throw new Error(`nobody was told of the unanswered call ${subject}`);
    }
  }
}
