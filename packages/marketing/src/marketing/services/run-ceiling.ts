// A period's ceiling of runs stops work, never silently: one row to the
// account manager, who may allow one run more at a time.
import { marketingClientRow } from "./consent-row";
import type { MarketingStore } from "../ports";

/** True where no further run of the period may start. */
export async function marketingCeilingStops(store: MarketingStore,
  client: string, period: string, used: number, ceiling: number,
  artifact: string, at: string): Promise<boolean> {
  if (used < ceiling) return false;
  const subject = `ceiling ${period}`;
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  const more = got.ok ? got.record.goOns ?? 0 : 0;
  if (used < ceiling + more) return false;
  if (!got.ok) {
    if (!await marketingClientRow(store, client, subject,
      `Work is stopped: the ceiling of ${ceiling} runs for period `
      + `${period} is reached, at the ${artifact} task. goOn runs one `
      + "more; settled closes this.", at)) {
      throw new Error("the account manager could not be told");
    }
  } else if (got.record.answer?.words && more > 0
    && !got.record.closedAt) {
    // the run allowed has been used: it is asked again
    const { answer: _used, ...row } = got.record;
    await store.replace(client, "alarm", row, got.version);
  }
  return true;
}
