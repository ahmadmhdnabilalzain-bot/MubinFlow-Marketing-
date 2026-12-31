// The ads specialist sets the most a click may cost, for one order, and
// says why. It is asked through the host's model door; an answer that
// cannot be read is no cap, and the order waits.
import { marketingPointsIn } from "@payroll/contract/holding";
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdsPorts } from "@payroll/marketing-worker-service";
import type { Ask } from "./search-doors";
import { aloneOf, madeOf }
  from "../../../tools/lib/strict-answer.mjs";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";

const SYSTEM = "You are the ads specialist. For one paid campaign that "
  + "bids for clicks, set the most one click may cost, in UAE dirhams, "
  + "so that the daily budget buys useful visits. Answer with JSON only: "
  + "{\"cpcAed\": number, \"reason\": \"your reason\"}. The "
  + "figure is above 0 and no more than the daily budget.";

const NONE = "the ads specialist has not set the click cap";

export function bidderOf(ask: Ask | null,
  form: (order: string) => Promise<MarketingAdsForm | undefined>):
  NonNullable<AdsPorts["bid"]> {
  return async (client, order, line, note) => {
    const f = await form(order);
    // with no door no answer can come: a silence, not a try on the work
    if (!ask) throw noAnswer(NONE);
    if (!f) throw new Error(NONE);
    const text = await ask({ system: SYSTEM,
      role: "ppc-specialist",
      task: `Platform: ${line.platform}\nGoal: ${f.goal}\nPlaces: `
        + `${f.emirates.join(", ")}\nLanguages: ${f.languages.join(", ")}`
      + `\nDaily budget: AED ${line.dailyAed}\nDays: ${line.days}`
        + (note ? (line.bid ? `\nYour last cap: AED ${line.bid.aed}, `
          + `because: ${line.bid.why}` : "")
          + `\nSaid against your last cap: ${note}` : "") });
    try {
      const a = (madeOf(text) ?? {}) as {
        cpcAed?: unknown; reason?: unknown };
      if (typeof a.cpcAed === "number" && typeof a.reason === "string") {
        return { aed: a.cpcAed, why: a.reason };
      }
    } catch { /* not the answer asked for */ }
    throw new Error(NONE);
  };
}

/** A seat's answer on a click cap (`click-cap` of the talk list): a
 * plain yes or no under the word asked for, with its own words. */
export function capSeatOf(ask: Ask): NonNullable<AdsPorts["capSeat"]> {
  return async (_client, _order, a) => {
    const text = await ask({ role: a.role, system: "You answer a "
      + `colleague. Answer with one JSON object only: {"${a.flag}": true `
      + 'or false, "words": "your own words"}.',
    task: `${a.question}\n${a.material}` });
    const got = aloneOf(text);
    if (!got) return { words: "" };
    const yes = got[a.flag];
    return { ...(typeof yes === "boolean" ? { yes } : {}),
      words: typeof got.words === "string" ? got.words : "",
      points: marketingPointsIn(text) };
  };
}
