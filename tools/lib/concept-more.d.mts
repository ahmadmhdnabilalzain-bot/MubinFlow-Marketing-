// Types of the parts of tools/lib/concept-more.mjs the TypeScript uses.
export const ADJUST_KIND: "concept-adjust";
/** The concept ids the client asked to adjust, oldest first. */
export function adjustedIds(order: unknown): string[];
/** Revision rounds the amendments used (an adjustment is never one). */
export function roundsUsed(order: unknown): number;
