#!/usr/bin/env node
// Builds (or tops up) the embedding store for every knowledge section:
// lab/private/embeddings/ (generated, not committed), keyed by the sha of the
// text embedded, so only changed sections cost anything. Run it with the
// pool build; the production image runs it at build time (W-RETRIEVAL).
import fs from 'node:fs';
import { Embedder, STORE_DIR, buildStore } from './lib/dense.mjs';
import { embedText, loadCorpus } from './lib/retrieval-corpus.mjs';

const docs = loadCorpus();
const items = docs.map((d) => ({ esha: d.esha,
  text: embedText(d.headPath, d.text) }));
const t0 = Date.now();
const e = new Embedder();
const r = await buildStore(items, e, { log: (m) => console.log(m) });
e.stop();
const mb = (fs.statSync(`${STORE_DIR}/vectors.i8`).size / 1e6).toFixed(1);
console.log(`embeddings: ${r.total} unique texts of ${docs.length} `
  + `sections; ${r.added} embedded, ${r.kept} kept; ${mb} MB; `
  + `${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(0);
