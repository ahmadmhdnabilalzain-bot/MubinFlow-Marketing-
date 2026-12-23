#!/usr/bin/env node
// Builds (or tops up) the embedding stores for every knowledge section:
// lab/private/embeddings/, one store a model (generated, not committed),
// keyed by the sha of the text embedded, so only changed sections cost
// anything. Run it with the pool build; the production image runs it at
// build time (W-RETRIEVAL, W-RECALL).
import fs from 'node:fs';
import { Embedder, SPECS, buildStore } from './lib/dense.mjs';
import { embedText, loadCorpus } from './lib/retrieval-corpus.mjs';

const docs = loadCorpus();
const items = docs.map((d) => ({ esha: d.esha,
  text: embedText(d) }));
// --only=bge builds one model's store
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
for (const spec of SPECS.filter((x) => !only || x.key === only)) {
  const t0 = Date.now();
  const e = new Embedder(spec.key);
  const r = await buildStore(items, e, { spec, log: (m) => console.log(m) });
  e.stop();
  const mb = (fs.statSync(`${spec.dir}/vectors.i8`).size / 1e6).toFixed(1);
  console.log(`embeddings (${spec.key}): ${r.total} unique texts of `
    + `${docs.length} sections; ${r.added} embedded, ${r.kept} kept; `
    + `${mb} MB; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
process.exit(0);
