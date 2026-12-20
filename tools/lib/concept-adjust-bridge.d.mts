// Types of tools/lib/concept-adjust-bridge.mjs.
export type AdjustmentRecord = { client: string; jobNumber: string;
  n: number; kind: "concept-adjust"; concept: string; change: string;
  said: string; by: { kind: "client"; id: string }; at: string };
export type TakenAdjustment = { n: number;
  status: "had" | "taken" | "refused" | "outside" };

export function adjustmentOn(order: unknown, a: AdjustmentRecord):
boolean;
export function takeAdjustments(file: string,
  list: readonly AdjustmentRecord[], locked?: string | null):
Promise<TakenAdjustment[]>;
