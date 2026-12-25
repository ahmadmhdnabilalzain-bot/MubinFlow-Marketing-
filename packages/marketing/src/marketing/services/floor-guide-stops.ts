// What ends a floor study that keeps failing its gates: not a count. After
// the writer's fixes the managing director writes and the writer confirms
// that draft. Its seats are Claude, which no money cap holds (LEDGER
// 4nd): a run that will not end is caught by the alarm and its cost.
import type { MarketingFloorDraft } from "@payroll/contract";

const money = new Intl.NumberFormat("en", {
  minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const floorAlarmWords = (round: number, usd: number): string =>
  `ALARM: round ${round} is written by the managing director after the `
  + `writer's fixes; USD ${money.format(usd)} spent in this run so far`;

const CONFIRM = "Confirm the draft the managing director wrote. Answer "
  + '{"confirm": true or false, "words": what you take from it, or what '
  + "is wrong}.\nDRAFT:\n";

export type FloorConfirm = <T>(prompt: string, shape: string,
  read: (t: string) => T) => Promise<T>;

/** The writer's confirmation of a draft it did not write, asked twice at
 * most; the reason the order waits, or null. */
export async function floorWriterConfirms(ask: FloorConfirm,
  draft: MarketingFloorDraft): Promise<string | null> {
  let no = "";
  for (let n = 0; n < 2; n += 1) {
    const got = await ask(`${CONFIRM}${JSON.stringify(draft)}${no}`,
      "confirm", (t) => {
        const o = JSON.parse(t) as { confirm?: unknown; words?: unknown };
        if (typeof o.confirm !== "boolean") {
          throw new Error("no confirm true or false");
        }
        return { ok: o.confirm, words: String(o.words ?? "") };
      });
    if (got.ok) return null;
    no = `\nAsked again. You said: ${got.words}`;
  }
  return "the draft is not confirmed by the writer, asked twice";
}
