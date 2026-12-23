import { firstTouch, lastTouch, linear, timeDecay } from "./heuristic";
import { markov } from "./markov";
import {
  MAX_SHAPLEY_CHANNELS, shapley, SHAPLEY_SPLIT, SHAPLEY_SUMMED,
} from "./shapley";
import {
  NOT_CAUSE_NOTE,
  valueOf,
  type AttributionReport,
  type Journey,
} from "./types";

export function attribute(
  js: Journey[],
  opts: { halfLifeDays?: number } = {},
): AttributionReport {
  const won = js.filter((j) => j.converted);
  return {
    methods: {
      first: firstTouch(js),
      last: lastTouch(js),
      linear: linear(js),
      timeDecay: timeDecay(js, opts.halfLifeDays),
      markov: markov(js),
      shapley: shapley(js),
    },
    journeys: js.length,
    conversions: won.length,
    totalValue: won.reduce((s, j) => s + valueOf(j), 0),
    shapleyMethod: new Set(js.flatMap((j) => j.path)).size
      > MAX_SHAPLEY_CHANNELS ? SHAPLEY_SPLIT : SHAPLEY_SUMMED,
    note: NOT_CAUSE_NOTE,
  };
}
