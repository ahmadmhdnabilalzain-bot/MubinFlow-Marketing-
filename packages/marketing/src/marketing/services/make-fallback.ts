// The fallback of a route (LEDGER 4jk): used only when the first
// route's adapter is not connected, found before anything is sent or
// spent. Never after a paid call failed, never on a quality refusal.
// The plan rule runs again for the fallback model; a refusal names
// both models; the answer says in words that it was the fallback.
import type { MakeRoute } from "./make-routes";
import {
  marketingToolNo, type MarketingToolAnswer,
} from "./toolhost-types";

/** The route a fallback stands in for: the row with its fallback's
 * provider and model, and no fallback of its own. */
export function fallbackRoute(r: MakeRoute): MakeRoute | null {
  if (!r.fallback) return null;
  const { fallback: _gone, ...rest } = r;
  return { ...rest, provider: r.fallback.provider,
    model: r.fallback.model };
}

/** The route for a piece of work, and the route it stands in for when
 * it is the fallback. */
export type Chosen = { route: MakeRoute; from?: MakeRoute };

/** The fallback, when the adapter refused as not connected. */
export function swapped(c: Chosen, code: string): Chosen | null {
  if (code !== "not-connected" || c.from) return null;
  const route = fallbackRoute(c.route);
  return route ? { route, from: c.route } : null;
}

/** Can the plan's refusal be a plan written for the fallback model?
 * Then the first route's adapter is asked about before it stands. */
export function planNamesFallback(c: Chosen, modelOfAsset: string):
  boolean {
  return !c.from && c.route.fallback?.model === modelOfAsset;
}

/** A refusal of the plan rule, in words naming both models when the
 * fallback is the route. */
export function bothModels(c: Chosen, got: MarketingToolAnswer):
  MarketingToolAnswer {
  if (!c.from || got.ok) return got;
  return marketingToolNo("plan-refused", `${got.message.replace(
    /^plan-refused: /, "")} The first route (${c.from.provider}, `
    + `${c.from.model}) is not connected, and the plan does not allow `
    + `the fallback (${c.route.provider}, ${c.route.model}); amend the `
    + "plan to list the fallback model, or connect the first adapter.");
}

/** Words for an answer made on the fallback. */
export function fallbackWords(c: Chosen): string | null {
  return c.from ? `Made on the fallback, ${c.route.provider} `
    + `(${c.route.model}), because ${c.from.provider} (${c.from.model}) `
    + "was not connected." : null;
}

/** The answer, saying so when it was made on the fallback. */
export function noted(c: Chosen, got: MarketingToolAnswer):
  MarketingToolAnswer {
  const words = fallbackWords(c);
  if (!words || !got.ok) return got;
  const out = got.output as Record<string, unknown>;
  return { ...got, output: { ...out, fallback: words } };
}
