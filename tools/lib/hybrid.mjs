// Hybrid candidates (W-RETRIEVAL): the best sections by words (BM25,
// with the metadata filter) and by meaning (the embedding store) fused
// by reciprocal rank, to be reranked. Without the store or the model the
// words-only list stands and the result says why: never silent.
import fs from 'node:fs';
import path from 'node:path';
import { Embedder, SPECS, denseSearch, fuse, loadStore }
  from './dense.mjs';
import { runtimeStatus } from './rerank-client.mjs';

export const POOL = 100;   // each list is cut here before fusion
export const KEEP = 50;    // the fused list handed to the reranker
const embedders = new Map();
const storeCache = new Map();

// the store is read again when a rebuild has changed its files
const stamp = (root, spec) => ['manifest.json', 'vectors.i8'].map((f) => {
  try { return fs.statSync(path.join(root, spec.dir, f)).mtimeMs; } catch {
    return 0;
  }
}).join(':');

/** One model's { store, embedder } or { why }. A store that cannot be
 * used gives its reason, never an error. */
function partOf(root, spec) {
  const id = path.join(root, spec.dir);
  const at = stamp(root, spec);
  if (storeCache.get(id)?.at !== at) {
    let store = null;
    let why = 'no embedding index built (run node '
      + 'tools/build-embeddings.mjs)';
    try { store = loadStore(root, spec); } catch (e) {
      why = e instanceof Error ? e.message : String(e);
    }
    storeCache.set(id, { at, store, why });
  }
  const { store, why } = storeCache.get(id);
  if (!store) return { why };
  if (!embedders.has(spec.key)) {
    embedders.set(spec.key, new Embedder(spec.key));
  }
  return { key: spec.key, store, embedder: embedders.get(spec.key) };
}

/** What the meaning search needs: { store, embedder, more, lacks } or
 * { why }. `more` holds the further models; `lacks` says why one of
 * them is not searched. */
export function denseKit(root, st = runtimeStatus()) {
  if (!st.ok) return { why: st.why };
  const [first, ...rest] = SPECS.map((s) => partOf(root, s));
  if (!first.store) return { why: first.why };
  const lacks = SPECS.slice(1).flatMap((s, i) => (rest[i].store ? []
    : [`${s.key}: ${rest[i].why}`]));
  return { ...first, more: rest.filter((p) => p.store),
    lacks: lacks.join('; ') };
}

const told_ = new Set();
const tell = (warning) => {
  if (!told_.has(warning)) { told_.add(warning); console.warn(
    `[retrieval] ${warning}`); }
};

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
    const lists = [];
    for (const part of [kit, ...(kit.more ?? [])]) {
      const key = `q\0${part.key ?? ''}\0${query}`;
      if (!cache.has(key)) {
        cache.set(key, (await part.embedder.embed('query', [query]))[0]);
      }
      lists.push(denseSearch(part.store, cache.get(key), docs, keep, n));
    }
    const warning = warningOf(kit, docs, keep);
    if (warning) tell(warning);
    return { hits: fuse([words, ...lists]).slice(0, k),
      dense: { used: true, ...(warning ? { warning } : {}) } };
  } catch (e) {
    const warning = `meaning search failed, BM25 only: ${
      e instanceof Error ? e.message : e}`;
    console.warn(`[retrieval] ${warning}`);
    return { hits: words.slice(0, k), dense: { used: false, warning } };
  }
}

// a model not searched, or a section an index lacks, is said
function warningOf(kit, docs, keep) {
  // the agent's own role file is never indexed: found by words, by design
  const kept = docs.filter((d) => (!keep || keep(d))
    && !d.path?.startsWith('my-role/'));
  const lack = kept.filter((d) => [kit, ...(kit.more ?? [])]
    .some((p) => !p.store.rows.has(d.esha))).length;
  return [kit.lacks && `a meaning model is not searched (${kit.lacks})`,
    lack && `${lack} of ${kept.length} sections have no stored vector (the `
      + 'embedding index is out of date; run node tools/build-embeddings.mjs'
      + '), they are found by words only'].filter(Boolean).join('; ');
}

let told = false;
/** Start-up line for the meaning search, once per process: ready, or
 * why searches use words only. Returns the line it logged. */
export function denseStartupCheck({ log = console, root = process.cwd(),
  kit = denseKit(root) } = {}) {
  if (told) return '';
  told = true;
  const line = !kit.store ? '[retrieval] meaning search UNAVAILABLE, '
    + `searches use words only: ${kit.why}` : kit.lacks
    ? `[retrieval] meaning search PARTIAL, a model is missing: ${kit.lacks}`
    : `[retrieval] meaning search ready (${kit.store.man.count} sections, ${
      1 + (kit.more?.length ?? 0)} models)`;
  (kit.store && !kit.lacks ? log.info : log.warn)(line);
  return line;
}

/** For tests: lets the start-up check run again. */
export const resetDenseStartup = () => { told = false; };
