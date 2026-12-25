// The ads specialist sets the most a click may cost, for one order, and
// says why. It is asked through the host's model door; an answer that
// cannot be read is no cap, and the order waits.
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdsPorts } from "@payroll/marketing-worker-service";
import type { Ask } from "./search-doors";

const SYSTEM = "You are the ads specialist. For one paid campaign that "
  + "bids for clicks, set the most one click may cost, in UAE dirhams, "
  + "so that the daily budget buys useful visits. Answer with JSON only: "
  + "{\"cpcAed\": number, \"reason\": \"one short sentence\"}. The "
  + "figure is above 0 and no more than the daily budget.";

const NONE = "the ads specialist has not set the click cap";

export function bidderOf(ask: Ask | null,
  form: (order: string) => Promise<MarketingAdsForm | undefined>):
  NonNullable<AdsPorts["bid"]> {
  return async (client, order, line, failed) => {
    const f = await form(order);
    if (!ask || !f) throw new Error(NONE);
    const whole = failed ? "\nThe ads specialist was asked and gave none "
      + `that can be used:\n${failed.join("\n")}` : "";
    const text = await ask({ system: SYSTEM,
      role: failed ? "performance-lead" : "ppc-specialist",
      task: `Platform: ${line.platform}\nGoal: ${f.goal}\nPlaces: `
        + `${f.emirates.join(", ")}\nLanguages: ${f.languages.join(", ")}`
        + `\nDaily budget: AED ${line.dailyAed}\nDays: ${line.days}${whole}` });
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
