// Whether this machine can search the way the score was measured: the
// onnx runtime, every pinned model, and an index that covers every
// section. The host puts the answer in its health report, so a
// words-only search is never silent on a server (W-RECALL).
import { spawnSync } from 'node:child_process';
import { denseKit } from './hybrid.mjs';
import { EMBED_SCRIPT } from './dense.mjs';
import { SCRIPT as RERANK_SCRIPT, runtimeStatus } from './rerank-client.mjs';
import { loadCorpus } from './retrieval-corpus.mjs';

const REBUILD = 'run node tools/build-embeddings.mjs';

/** Loads the models once: "" or why one of them does not load. A file
 * whose hash is not the pinned one is refused here. */
export function checkModels() {
  const python = process.env.RERANK_PYTHON || 'python3';
  for (const script of [EMBED_SCRIPT, RERANK_SCRIPT]) {
    const r = spawnSync(python, [script, '--check'], { encoding: 'utf8',
      timeout: 180_000 });
    if (r.status !== 0) {
      return `a model did not load: ${(r.stderr || r.error?.message || '')
        .trim().split('\n').at(-1)?.slice(0, 150)}`;
    }
    if (script === RERANK_SCRIPT && r.stdout.includes('not loaded')) {
      return `the first reranker is missing: ${r.stdout.trim()
        .slice(0, 150)}`;
    }
  }
  return '';
}

const stale = (kit, docs) => {
  const parts = [kit, ...(kit.more ?? [])];
  return docs.filter((d) => parts.some((p) => !p.store.rows.has(d.esha)))
    .length;
};

/** { ok, note }. The seams (status, kit, docs, models) are for tests. */
export function searchHealth(root, { status = runtimeStatus(),
  kit = denseKit(root, status), docs, models = checkModels } = {}) {
  const bad = (why) => ({ ok: false,
    note: `knowledge search is degraded: ${why}`.slice(0, 300) });
  if (!status.ok) return bad(`words only, ${status.why}`);
  if (!kit.store) return bad(`words only, ${kit.why}`);
  if (kit.lacks) return bad(`${kit.lacks}; ${REBUILD}`);
  const lack = stale(kit, docs ?? loadCorpus(root));
  if (lack) return bad(`${lack} sections have no vector; ${REBUILD}`);
  const why = models();
  if (why) return bad(why);
  return { ok: true, note: `words, ${1 + (kit.more?.length ?? 0)} meaning `
    + `models and the reranker; ${kit.store.man.count} sections indexed` };
}
