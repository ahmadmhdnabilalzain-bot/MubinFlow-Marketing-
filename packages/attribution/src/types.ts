/** One customer journey: touches in time order, then the outcome. */
export interface Journey {
  /** Channel of each touch, oldest first. */
  path: string[];
  /** Day number of each touch (same length as path). Optional. */
  days?: number[];
  converted: boolean;
  /** Conversion value; counts as 1 when missing. */
  value?: number;
}

/** Credit per channel. Sums to the total conversion value. */
export type Credit = Record<string, number>;

export type Method =
  | "first"
  | "last"
  | "linear"
  | "timeDecay"
  | "markov"
  | "shapley";

export interface AttributionReport {
  methods: Record<Method, Credit>;
  journeys: number;
  conversions: number;
  totalValue: number;
  /** How the Shapley figures were worked out. */
  shapleyMethod: string;
  /** Always present: what this output does and does not show. */
  note: string;
}

export const NOT_CAUSE_NOTE =
  "Attribution shows how credit is shared between channels. It shows " +
  "contribution, not cause. To learn what a channel caused, run a lift " +
  "test (see packages/lift).";

export function valueOf(j: Journey): number {
  return j.value ?? 1;
}

export function addCredit(c: Credit, ch: string, v: number): void {
  c[ch] = (c[ch] ?? 0) + v;
}

export function scaleTo(c: Credit, total: number): Credit {
  const sum = Object.values(c).reduce((a, b) => a + b, 0);
  const out: Credit = {};
  for (const [k, v] of Object.entries(c)) {
    out[k] = sum === 0 ? 0 : (v / sum) * total;
  }
  return out;
}
