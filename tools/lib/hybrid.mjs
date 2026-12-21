// Hybrid candidates (W-RETRIEVAL): the best sections by words (BM25,
// with the metadata filter) and by meaning (the embedding store) fused
// by reciprocal rank, to be reranked. Without the store or the model the
// words-only list stands and the result says why: never silent.
import { Embedder, denseSearch, fuse, loadStore } from './dense.mjs';
import { runtimeStatus } from './rerank-client.mjs';

export const POOL = 100;   // each list is cut here before fusion
export const KEEP = 30;    // the fused list handed to the reranker
let sharedEmbedder;
let storeCache;

/** What the meaning search needs: { store, embedder } or { why }. */
export function denseKit(root) {
  const st = runtimeStatus();
  if (!st.ok) return { why: st.why };
  storeCache ??= new Map();
  if (!storeCache.has(root)) storeCache.set(root, loadStore(root));
  const store = storeCache.get(root);
  if (!store) return { why: 'no embedding index built (run node '
    + 'tools/build-embeddings.mjs)' };
  sharedEmbedder ??= new Embedder();
  return { store, embedder: sharedEmbedder };
}

/** Candidates for a query. `bm` is the BM25 index of `docs`; `keep` the
 * filter; `kit` from denseKit (or a fake); `cache` the order's cache of
 * query vectors. Returns { hits, dense: { used, warning? } }. */
export async function hybridCandidates(query, { docs, bm, keep, kit,
  cache = new Map(), n = POOL, k = KEEP }) {
  const words = bm.search(query, n, keep);
  if (!kit?.store) {
    const warning = `meaning search not used, BM25 only: ${kit?.why
      ?? 'no kit'}`;
    console.warn(`[retrieval] ${warning}`);
    return { hits: words.slice(0, k), dense: { used: false, warning } };
  }
  try {
    const key = `q\0${query}`;
    if (!cache.has(key)) {
      cache.set(key, (await kit.embedder.embed('query', [query]))[0]);
    }
    const meaning = denseSearch(kit.store, cache.get(key), docs, keep, n);
    return { hits: fuse([words, meaning]).slice(0, k),
      dense: { used: true } };
  } catch (e) {
    const warning = `meaning search failed, BM25 only: ${
      e instanceof Error ? e.message : e}`;
    console.warn(`[retrieval] ${warning}`);
    return { hits: words.slice(0, k), dense: { used: false, warning } };
  }
}

let told = false;
/** Start-up line for the meaning search, once per process: ready, or
 * why searches use words only. Returns the line it logged. */
export function denseStartupCheck({ log = console, root = process.cwd(),
  kit = denseKit(root) } = {}) {
  if (told) return '';
  told = true;
  const line = kit.store ? `[retrieval] meaning search ready (${
    kit.store.man.count} sections embedded)` : '[retrieval] meaning search '
    + `UNAVAILABLE, searches use words only: ${kit.why}`;
  (kit.store ? log.info : log.warn)(line);
  return line;
}

/** For tests: lets the start-up check run again. */
export const resetDenseStartup = () => { told = false; };
