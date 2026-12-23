// The agent's search, made deterministic (W-RETRIEVAL round 4): the ask
// as given plus up to three rewrites made from our synonym map, the
// ask's own rarest words and the step's own words (its name, the
// brief's sector, its channel and asset kind), never from any answer.
// Each query is searched by words and meaning; the lists are fused by
// reciprocal rank; the best 50 are reranked against the ask as given.
// When the best section scores low the result says so, so the agent can
// ask again in other words (up to three times for one doubt).
import { terms, synonymsOf, words as wordsOf } from './knowledge-search.mjs';
import { fuse } from './dense.mjs';
import { KEEP, hybridCandidates } from './hybrid.mjs';
import { rerankHits } from './rerank-client.mjs';

export const MAX_SEARCHES = 3;
/** A top rerank score under this is "weak": on the 161 training asks it
 * flags 52% of wrong first hits and 13% of right ones (set from the
 * training asks only; see docs/verification/retrieval.txt). */
export const WEAK_BELOW = -1;

const GENERIC = new Set(['make', 'review', 'plan', 'study', 'step',
  'order', 'brief']);

/** Words of a step's own context: [artifact name, step, sector, service,
 * channel, asset kind] as text, content words only. */
export function stepWords(ctx = {}) {
  const raw = [ctx.artifact, ctx.name, ctx.step, ctx.sector, ctx.service,
    ctx.channel, ctx.asset].filter(Boolean).join(' ').replace(/-/g, ' ');
  return [...new Set(wordsOf(raw))].filter((w) => !GENERIC.has(w))
    .slice(0, 8);
}

/** Up to three rewrites of an ask, none using any answer. `bm` gives
 * how telling a word is; `ctx` the step's context. */
export function rewrites(ask, bm, ctx = {}) {
  const ws = [...new Set(wordsOf(ask))];
  const out = [];
  const step = stepWords(ctx);
  if (step.length) out.push(`${ask} ${step.join(' ')}`);
  const syn = [...new Set(ws.flatMap((w) => synonymsOf(w)))]
    .filter((t) => !terms(ask).includes(t)).slice(0, 14);
  if (syn.length) out.push(syn.join(' '));
  const rare = [...ws].sort((a, b) => bm.idf(b) - bm.idf(a)).slice(0, 5);
  if (rare.length >= 2) out.push(rare.join(' '));
  return out.filter((q) => q !== ask).slice(0, MAX_SEARCHES);
}

/** The reranker's order with the pool's order mixed in at half weight
 * (reciprocal rank, k = 3; chosen on the training asks, W-RECALL): a
 * section both lists like is not lost to one reranker score. */
export function blend(reranked, pool, { k = 3, w = 0.5 } = {}) {
  const key = (h) => h.doc.id ?? `${h.doc.path}:${h.doc.start}`;
  const at = new Map(pool.map((h, i) => [key(h), i]));
  const of = (h, i) => 1 / (k + i + 1) + w / (k + at.get(key(h)) + 1);
  return reranked.map((h, i) => [of(h, i), h]).sort((a, b) => b[0] - a[0])
    .map((x) => x[1]);
}

/** Searches like the agent does. o: { docs, bm, keep, kit, cache, ctx,
 * k }. Returns { hits (reranked, best first, each with `rank`), top,
 * weak, queries, dense, rerank }. */
export async function agenticSearch(ask, o) {
  const queries = [ask, ...rewrites(ask, o.bm, o.ctx)];
  const lists = [];
  let dense = { used: true };
  for (const q of queries) {
    const h = await hybridCandidates(q, { ...o, k: KEEP });
    lists.push(h.hits);
    if (!h.dense.used || (h.dense.warning && dense.used)) dense = h.dense;
  }
  const pool = fuse(lists).slice(0, KEEP);
  const r = await rerankHits(ask, pool, { cache: o.cache,
    reranker: o.reranker, why: o.why });
  const top = r.rerank.used ? r.hits[0]?.rank ?? null : null;
  const hits = r.rerank.used ? blend(r.hits, pool) : r.hits;
  return { hits, top, weak: top !== null && top < WEAK_BELOW,
    queries, dense, rerank: r.rerank };
}

/** The line added to a weak result. */
export const WEAK_LINE = '(weak match: the best section scored low. Ask '
  + 'again in other words, for example the name of the thing, its '
  + `purpose or the problem; you may search up to ${MAX_SEARCHES} times `
  + 'for one doubt.)';
