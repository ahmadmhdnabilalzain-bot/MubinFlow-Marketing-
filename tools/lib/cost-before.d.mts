/** { tokens, usd } of one request carrying these texts. */
export function coldCost(model: string,
  texts: (string | undefined)[], pictures?: number):
  { tokens: number; usd: number };
