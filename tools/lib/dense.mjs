// Meaning-based search (W-RETRIEVAL): sections are embedded once by a
// small multilingual model (tools/embed.py), stored by the sha of the
// text embedded, and searched by dot product. Fusion with BM25 is by
// reciprocal rank. The store is built at pool build time
// (node tools/build-embeddings.mjs) into lab/private/embeddings/, which is
// generated and not committed; a section whose text is unchanged is
// never embedded again.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PyServer } from './rerank-client.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.join(HERE, '..', '..');
export const EMBED_SCRIPT = path.join(HERE, '..', 'embed.py');
export const DIM = 384;
export const MODEL = 'Xenova/multilingual-e5-small@761b726d (8-bit onnx)';
export const STORE_DIR = 'lab/private/embeddings';
/** The embedding models searched, the multilingual one first: each has
 * its own store. `key` is what tools/embed.py --model takes. */
export const SPECS = [{ key: 'e5', dir: STORE_DIR, model: MODEL },
  { key: 'bge', dir: `${STORE_DIR}/bge`,
    model: 'Xenova/bge-small-en-v1.5@ea104dac (8-bit onnx)' }];
const SCALE = 127;

/** The embedding model process. */
export class Embedder extends PyServer {
  constructor(key = 'e5') {
    super(EMBED_SCRIPT);
    this.args = ['--model', key];
  }

  /** Unit vectors (arrays of 384) for texts; kind is query or passage. */
  async embed(kind, texts) {
    return (await this.call({ kind, texts })).vectors;
  }
}

const dirOf = (root, spec) => path.join(root, spec.dir);

/** The stored vectors: { rows: Map sha -> row, mat: Int8Array } or null
 * when none are built; throws when what is built cannot be used. */
export function loadStore(root = REPO, spec = SPECS[0]) {
  const m = path.join(dirOf(root, spec), 'manifest.json');
  if (!fs.existsSync(m)) return null;
  const bad = (why) => new Error(`the embedding index is unusable (${why});`
    + ' rebuild it: node tools/build-embeddings.mjs');
  let man;
  try { man = JSON.parse(fs.readFileSync(m, 'utf8')); } catch {
    throw bad('manifest.json is not JSON');
  }
  if (man.model !== spec.model || man.dim !== DIM || !Array.isArray(man.shas)) {
    throw bad(`built for ${man.model} (${man.dim}), not ${spec.model} `
      + `(${DIM})`);
  }
  const v = path.join(dirOf(root, spec), 'vectors.i8');
  if (!fs.existsSync(v)) throw bad('vectors.i8 is missing');
  const buf = fs.readFileSync(v);
  if (buf.length !== man.shas.length * DIM) {
    throw bad(`vectors.i8 holds ${buf.length} bytes, not ${man.shas.length}`
      + ` x ${DIM}`);
  }
  const mat = new Int8Array(buf.buffer, buf.byteOffset, buf.length);
  return { man, mat, rows: new Map(man.shas.map((s, i) => [s, i])) };
}

/** Writes the store: shas (in row order) and their int8 rows. */
export function saveStore(root, shas, mat, spec = SPECS[0]) {
  const dir = dirOf(root, spec);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'vectors.i8'), Buffer.from(
    mat.buffer, mat.byteOffset, mat.length));
  fs.writeFileSync(path.join(dir, 'manifest.json'),
    JSON.stringify({ model: spec.model, dim: DIM, count: shas.length, shas }));
}

const quant = (v) => Int8Array.from(v, (x) => Math.round(x * SCALE));

/** Embeds what the store lacks and keeps the rest. `items` is
 * [{ esha, text }] (one per section); returns { added, kept, total }. */
export async function buildStore(items, embedder, { root = REPO, batch = 64,
  log = () => {}, spec = SPECS[0] } = {}) {
  const old = loadStore(root, spec);
  const want = new Map(items.map((i) => [i.esha, i.text]));
  const shas = [...want.keys()];
  const mat = new Int8Array(shas.length * DIM);
  const todo = [];
  shas.forEach((s, i) => {
    const r = old?.rows.get(s);
    if (r === undefined) todo.push(i);
    else mat.set(old.mat.subarray(r * DIM, (r + 1) * DIM), i * DIM);
  });
  for (let b = 0; b < todo.length; b += batch) {
    const ix = todo.slice(b, b + batch);
    const vecs = await embedder.embed('passage', ix.map((i) => want.get(
      shas[i])));
    ix.forEach((i, j) => mat.set(quant(vecs[j]), i * DIM));
    if ((b / batch) % 50 === 0) log(`${b + ix.length} of ${todo.length}`);
  }
  saveStore(root, shas, mat, spec);
  return { added: todo.length, kept: shas.length - todo.length,
    total: shas.length };
}

/** The best `k` of docs by meaning: [{ doc, score }]. `keep` is the
 * metadata filter; a section with no stored vector is left out. */
export function denseSearch(store, qvec, docs, keep, k = 100) {
  const q = Int8Array.from(qvec, (x) => Math.round(x * SCALE));
  const top = [];
  for (const doc of docs) {
    const r = store.rows.get(doc.esha);
    if (r === undefined || (keep && !keep(doc))) continue;
    let dot = 0;
    const o = r * DIM;
    for (let i = 0; i < DIM; i++) dot += q[i] * store.mat[o + i];
    top.push({ doc, score: dot / (SCALE * SCALE) });
  }
  return top.sort((a, b) => b.score - a.score).slice(0, k);
}

/** Reciprocal-rank fusion of ranked lists of { doc }: each document
 * scores the sum of 1 / (k + rank) over the lists it is in. */
export function fuse(lists, k = 60) {
  const score = new Map();
  const doc = new Map();
  for (const list of lists) {
    list.forEach((h, i) => {
      const key = h.doc.id ?? `${h.doc.path}:${h.doc.start}`;
      doc.set(key, h.doc);
      score.set(key, (score.get(key) ?? 0) + 1 / (k + i + 1));
    });
  }
  return [...score].sort((a, b) => b[1] - a[1])
    .map(([key, s]) => ({ doc: doc.get(key), score: s }));
}
