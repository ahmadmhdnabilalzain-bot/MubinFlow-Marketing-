// What a Claude call is expected to cost, said before it goes (4ui: it
// stops nothing). The figure is worked at the gateway, the one place
// that sees what the door adds: the counted input, packs included, at
// the cold price (written to the cache, never assumed warm) plus the
// largest answer. A caller's own figure can raise it, never lower it.
// One figure is one request: the turns of a long session are not known
// before it, and the call after is flagged when they cost more.
import { estimateSeatTokens, PRICE } from './seat-cost.mjs';

/** The 99th percentile of the answers in spend/ (13,516 of 7,595
 * calls, read 2026-12-24). */
export const LARGEST_ANSWER_TOKENS = 13_500;

const priceOf = (model) => PRICE[Object.keys(PRICE)
  .find((a) => String(model).includes(a))] ?? PRICE.opus;

/** { tokens, usd } of one request carrying `texts` and `pictures`. */
export function coldCost(model, texts, pictures = 0) {
  const p = priceOf(model);
  const tokens = estimateSeatTokens(texts.filter(Boolean).join('\n'), '',
    pictures);
  return { tokens,
    usd: (tokens * p.write + LARGEST_ANSWER_TOKENS * p.out) / 1e6 };
}

/** What the gateway counts when a caller does not say what it sends:
 * everything the door packed, and the task. */
export const doorTexts = (k, query) => [k?.prefix, k?.guides,
  k?.barBlock, k?.passageBlock, k?.taskPassages, query];

const usd = (v) => (typeof v === 'number' ? v.toFixed(4) : 'unknown');

/** The line said for a usage line: before the call, and after it. */
export function costNote(l) {
  const at = `${l.job} ${l.step} ${l.model}`;
  if (l.outcome === 'pending') {
    const most = Math.max(l.estimateUsd ?? 0, l.atMostUsd ?? 0);
    return `paid call: ${at}: expected up to USD ${usd(most)}${
      l.expectedTokensIn ? ` (${l.expectedTokensIn} tokens in)` : ''}${
      l.basis === 'no-row' ? ' (NO PRICE ROW: a placeholder)' : ''}`;
  }
  return `paid call: ${at}: expected ${usd(l.estimateUsd)}, actual ${
    usd(l.costUsd)}${l.flag ? `, ABOVE: ${l.flag.reasons.join('; ')}` : ''}`;
}
