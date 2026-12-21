// The free local reranker, called from Node (W-RETRIEVAL round 2). It
// starts tools/rerank.py once (--serve) and sends it the top sections
// of a search; scores come back, are cached by (query, section sha),
// and the sections are put in the new order. On by default wherever
// the onnx runtime is present. Where it is not, or it fails, the
// caller keeps the filtered BM25 order and writes the reason on the
// step record: never a silent fallback.
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashOf } from './knowledge-search.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SCRIPT = path.join(HERE, '..', 'rerank.py');
export const CANDIDATES = 30;
const FIRST_MS = 120_000;
const NEXT_MS = 20_000;

let probed;
/** Whether the runtime is there: { ok } or { ok: false, why }. */
export function runtimeStatus() {
  if (process.env.RERANK === 'off') {
    return { ok: false, why: 'switched off (RERANK=off)' };
  }
  probed ??= (() => {
    const r = spawnSync('python3', ['-c', 'import onnxruntime, tokenizers, '
      + 'huggingface_hub'], { encoding: 'utf8', timeout: 20_000 });
    return r.status === 0 ? { ok: true } : { ok: false,
      why: `the onnx runtime is not installed (${(r.stderr || r.error?.message
        || 'python3 missing').trim().split('\n').at(-1).slice(0, 120)})` };
  })();
  return probed;
}

/** A running reranker process. */
export class Reranker {
  constructor() { this.waiting = []; this.proc = null; this.warm = false; }

  start() {
    if (this.proc) return;
    const p = spawn('python3', [SCRIPT, '--serve'], {
      stdio: ['pipe', 'pipe', 'inherit'] });
    this.proc = p;
    let buf = '';
    p.stdout.on('data', (d) => {
      buf += d;
      let at;
      while ((at = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, at);
        buf = buf.slice(at + 1);
        this.waiting.shift()?.(JSON.parse(line));
      }
    });
    const end = (why) => {
      this.proc = null;
      for (const w of this.waiting.splice(0)) w({ error: why });
    };
    p.on('exit', () => end('the reranker process ended'));
    p.on('error', (e) => end(`the reranker did not start: ${e.message}`));
    p.unref();
    p.stdout.unref();
    p.stdin.unref();
    process.once('exit', () => p.kill());
    this.waiting.push(() => { this.warm = true; });
  }

  /** Scores of each text for a query; throws with the reason. */
  async scores(query, texts) {
    this.start();
    const ask = new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('the reranker timed out')),
        this.warm ? NEXT_MS : FIRST_MS);
      this.waiting.push((r) => {
        clearTimeout(t);
        if (r.error) reject(new Error(r.error)); else resolve(r.scores);
      });
    });
    this.proc.stdin.write(`${JSON.stringify({ q: query, cands: texts.map((
      text, id) => ({ id, text })) })}\n`);
    return ask;
  }

  stop() { this.proc?.kill(); this.proc = null; }
}

let shared;
/** The process-wide reranker, or null with the reason it is absent. */
export function sharedReranker() {
  const st = runtimeStatus();
  if (!st.ok) return { reranker: null, why: st.why };
  shared ??= new Reranker();
  return { reranker: shared, why: '' };
}

/** The text a section is judged by: heading and the start of its body. */
export const textOf = (doc) => `${doc.heading}\n${doc.text}`.slice(0, 1500);

/** Puts `hits` ({ doc, score }) in reranked order. `cache` is a Map for
 * one order: (query, section sha) -> score, so a repeated question or
 * the reviewer's own search costs nothing. Returns { hits, rerank } where
 * rerank = { used: true } or { used: false, warning }. Never throws. */
export async function rerankHits(query, hits, { cache = new Map(),
  reranker, why = '' } = {}) {
  const src = reranker ? { reranker, why } : sharedReranker();
  if (!src.reranker) return fallback(hits, src.why);
  try {
    const keys = hits.map((h) => `${query}\0${hashOf(h.doc.text)}`);
    const todo = hits.map((_, i) => i).filter((i) => !cache.has(keys[i]));
    if (todo.length) {
      const sc = await src.reranker.scores(query, todo.map((i) => textOf(
        hits[i].doc)));
      todo.forEach((i, j) => cache.set(keys[i], sc[j]));
    }
    return { hits: hits.map((h, i) => ({ ...h, rank: cache.get(keys[i]) }))
      .sort((a, b) => b.rank - a.rank), rerank: { used: true } };
  } catch (e) {
    return fallback(hits, e instanceof Error ? e.message : String(e));
  }
}

function fallback(hits, why) {
  const warning = `rerank not used, filtered BM25 order kept: ${why}`;
  console.warn(`[retrieval] ${warning}`);
  return { hits, rerank: { used: false, warning } };
}
