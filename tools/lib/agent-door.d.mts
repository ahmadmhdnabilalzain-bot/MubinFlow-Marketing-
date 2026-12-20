// Types of the knowledge door's text helper, for the TypeScript
// scripts that call a model through it (LEDGER 4sk).
export function withKnowledge(system: string | undefined,
  k: { text: string }): string;
