// The ads specialist sets the most a click may cost, for one order, and
// says why. It is asked through the host's model door; an answer that
// cannot be read is no cap, and the order waits.
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdsPorts } from "@payroll/marketing-worker-service";
import type { Ask } from "./search-doors";

const SYSTEM = "You are the ads specialist. For one paid campaign that "
  + "bids for clicks, set the most one click may cost, in UAE dirhams, "
  + "so that the daily budget buys useful visits. Answer with JSON only: "
<<<<<<< HEAD
  + "{\"cpcAed\": number, \"reason\": \"your reason\"}. The "
||||||| merged common ancestors
  + "{\"cpcAed\": number, \"reason\": \"one short sentence\"}. The "
=======
  + "{\"cpcAed\": number, \"reason\": \"said in full\"}. The "
>>>>>>> origin/claude/w-fourth-join
  + "figure is above 0 and no more than the daily budget.";

const NONE = "the ads specialist has not set the click cap";

export function bidderOf(ask: Ask | null,
  form: (order: string) => Promise<MarketingAdsForm | undefined>):
  NonNullable<AdsPorts["bid"]> {
<<<<<<< HEAD
  return async (client, order, line, note) => {
||||||| merged common ancestors
  return async (client, order, line) => {
=======
  return async (client, order, line, failed) => {
>>>>>>> origin/claude/w-fourth-join
    const f = await form(order);
    if (!ask || !f) throw new Error(NONE);
    const whole = failed ? "\nThe ads specialist was asked and gave none "
      + `that can be used:\n${failed.join("\n")}` : "";
    const text = await ask({ system: SYSTEM,
      role: failed ? "performance-lead" : "ppc-specialist",
      task: `Platform: ${line.platform}\nGoal: ${f.goal}\nPlaces: `
        + `${f.emirates.join(", ")}\nLanguages: ${f.languages.join(", ")}`
<<<<<<< HEAD
        + `\nDaily budget: AED ${line.dailyAed}\nDays: ${line.days}`
        + (note ? (line.bid ? `\nYour last cap: AED ${line.bid.aed}, `
          + `because: ${line.bid.why}` : "")
          + `\nSaid against your last cap: ${note}` : "") });
||||||| merged common ancestors
        + `\nDaily budget: AED ${line.dailyAed}\nDays: ${line.days}` });
=======
        + `\nDaily budget: AED ${line.dailyAed}\nDays: ${line.days}${whole}` });
>>>>>>> origin/claude/w-fourth-join
    try {
      const a = JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? "") as {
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
    try {
      const got = JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? "") as
        Record<string, unknown>;
      const yes = got[a.flag];
      return { ...(typeof yes === "boolean" ? { yes } : {}),
        words: typeof got.words === "string" ? got.words : "" };
    } catch { return { words: "" }; }
  };
}
