// What the review of the cards is expected to cost (LEDGER 5br, 4ty):
// the rule reads (the sections are the cached system text), the writers'
// corrections and the second ranking, each counted once for the preflight.
import { SYSTEM } from './rule-reader.mjs';
import { batchesOf, sectionsOf } from './rule-sections.mjs';
import { estimateSeatCalls } from './seat-cost.mjs';

/** Characters of one card's text, a little over the filed rounds'. */
const CARD_CHARS = 1800;
/** Cards in the first read, after the adjustment, and in the last. */
const READS = [['rule read (all cards)', 12], ['rule read (changed)', 6],
  ['rule read (last, whole)', 5]];
const ADJUSTED = 6;

const aliasOf = (m) => (/opus/.test(m) ? 'opus' : 'sonnet');

function readCall([call, cards], model, batches) {
  const message = 'x'.repeat(cards * CARD_CHARS);
  const each = batches.map((b) => estimateSeatCalls(aliasOf(model),
    `${SYSTEM}\n\n${b.text}`, message));
  const sum = (k) => each.reduce((n, x) => n + x[k], 0);
  return { call, model, tokens: sum('tokens'), usd: sum('firstUsd'),
    cachedUsd: sum('cachedUsd') };
}

/** The review's calls, to add to one round's. */
export function reviewCalls(order, models, writers, rank) {
  const batches = batchesOf(sectionsOf('website'));
  const writer = writers[0];
  const fix = { call: 'corrections (writers)', model: writer.model,
    tokens: writer.tokens * ADJUSTED, usd: writer.usd * ADJUSTED,
    cachedUsd: writer.cachedUsd * ADJUSTED };
  return [...READS.map((r) => readCall(r, models.cd, batches)), fix,
    { ...rank, call: 'score again' }];
}
