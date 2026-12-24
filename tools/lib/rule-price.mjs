// What the rule read of a round costs, for a preflight (5br): one call a
// batch for all the drafts, the sections cached system text. `before` is
// the way it was first built: a call a draft and a batch, the sections in
// the message, so never read from the cache.
import { estimateSeatCalls, estimateSeatTokens, estimateSeatUsd }
  from "./seat-cost.mjs";
import { messageOf, SYSTEM } from "./rule-reader.mjs";
import { batchesOf, sectionsOf } from "./rule-sections.mjs";
import { withStable } from "./stable-mark.mjs";

/** `drafts`: [{ id, text, notes? }]. Returns { batches, before, after }
 * where each side is { calls, tokens, usd }; `after.usd` is the first
 * read (cache written) and `after.warmUsd` a later read of the same
 * sections (the final read, a next round inside the cache's hour). */
export function priceRound({ services, drafts, role, root, sections,
  batchChars, alias = "opus" }) {
  const all = drafts.map((d) => ({ ...d, notes: d.notes ?? [] }));
  const batches = batchesOf(sections ?? sectionsOf(services,
    { role, root }), batchChars);
  const before = { calls: 0, tokens: 0, usd: 0 };
  const after = { calls: 0, tokens: 0, usd: 0, warmUsd: 0 };
  for (const b of batches) {
    for (const d of all) {
      const task = `${b.text}\n\n${messageOf([d])}`;
      before.calls += 1;
      before.tokens += estimateSeatTokens(SYSTEM, task);
      before.usd += estimateSeatUsd(alias, SYSTEM, task);
    }
    const sys = withStable(SYSTEM, [b.text]);
    const c = estimateSeatCalls(alias, sys, messageOf(all));
    after.calls += 1;
    after.tokens += c.tokens;
    after.usd += c.firstUsd;
    after.warmUsd += c.cachedUsd;
  }
  return { batches: batches.length, before, after };
}

/** The one line a preflight prints: the rule read of `count` drafts of
 * about `chars` characters, first read (cache written) and last. */
export function readCost(services, count, chars = 1800) {
  const drafts = Array.from({ length: count }, (_, i) =>
    ({ id: `d${i}`, text: 'x'.repeat(chars) }));
  const p = priceRound({ services, drafts });
  const usd = p.after.usd + p.after.warmUsd;
  return { usd, line: `rule read (${count} drafts, ${p.batches} batches of `
    + `sections, then one last read): about USD ${usd.toFixed(2)}` };
}
