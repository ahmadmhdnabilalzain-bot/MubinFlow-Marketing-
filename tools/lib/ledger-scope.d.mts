// Types of the part of ledger-scope.mjs the TypeScript packages read.
export function cardsFor(root: string, service: string):
  { id: string; text: string }[] | null;
