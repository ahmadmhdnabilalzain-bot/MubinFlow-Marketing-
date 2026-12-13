// Check routing against a labelled set and say where it went wrong.
import type { Result, Route } from "./schema";

export type Labelled = { id: string; expected: { route: Route } };

export type RoutingCheck = {
  total: number;
  correct: number;
  accuracy: number;
  wrong: { id: string; expected: Route; got: Route }[];
  /** Comments sent to "unsure" instead of a wrong route. */
  unsure: number;
};

export function checkRouting(labels: Labelled[],
  results: Result[]): RoutingCheck {
  const got = new Map(results.map((r) => [r.id, r.dialect.route]));
  const wrong: RoutingCheck["wrong"] = [];
  for (const l of labels) {
    const route = got.get(l.id);
    if (route !== l.expected.route) {
      wrong.push({ id: l.id, expected: l.expected.route,
        got: route ?? "unsure" });
    }
  }
  const total = labels.length;
  const correct = total - wrong.length;
  return { total, correct, wrong,
    accuracy: total === 0 ? 0 : correct / total,
    unsure: wrong.filter((w) => w.got === "unsure").length };
}
