// Types of the picture plan check (tools/check-picture-plan.mjs) for
// the packages.
export type PlanFinding = { line: number; why: string };
export type RatioTable = Record<string, string[]>;
export function adapterRatios(): RatioTable;
export function checkAsset(a: { model: string; size: string | undefined;
  prompt: string }, table: RatioTable): PlanFinding[];
