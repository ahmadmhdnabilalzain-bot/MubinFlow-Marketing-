// Types of the read-back test helpers, for the TypeScript tests.
export function confirmedReadBack(file: string, typed?: string):
  Record<string, unknown>;
export function pageOf(facts: Record<string, unknown>):
  { en: string; ar: string };
