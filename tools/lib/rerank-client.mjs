// The free local reranker, called from Node (W-RETRIEVAL round 2). It
// starts tools/rerank.py once (--serve) and sends it the top sections
// of a search; scores come back, are cached by (query, section sha),
// and the sections are put in the new order. On by default wherever
// the onnx runtime is present. Where it is not, or it fails, the
// caller keeps the filtered BM25 order and writes the reason on the
// step record: never a silent fallback.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashOf } from './knowledge-search.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SCRIPT = path.join(HERE, '..', 'rerank.py');
export const CANDIDATES = 30;
const FIRST_MS = 120_000;
const NEXT_MS = 60_000;

/** The venv that `npm run search:setup` makes. */
export const VENV_PYTHON = path.join(HERE, '..', '..', '.cache',
  'search-venv', 'bin', 'python');

/** The Python that has the runtime: RERANK_PYTHON (the production
 * image), else the setup's venv, else python3. */
export const python = () => process.env.RERANK_PYTHON
  || (fs.existsSync(VENV_PYTHON) ? VENV_PYTHON : 'python3');

let probed;
/** Whether the runtime is there: { ok } or { ok: false, why }. */
export function runtimeStatus() {
  if (process.env.RERANK === 'off') {
    return { ok: false, why: 'switched off (RERANK=off)' };
  }
  probed ??= (() => {
    const r = spawnSync(python(), ['-c', 'import onnxruntime, tokenizers, '
      + 'huggingface_hub'], { encoding: 'utf8', timeout: 20_000 });
    return r.status === 0 ? { ok: true } : { ok: false,
      why: `the onnx runtime is not installed (${(r.stderr || r.error?.message
        || 'python3 missing').trim().split('\n').at(-1).slice(0, 120)})` };
  })();
  return probed;
}

/** A python server of this folder, one JSON line in, one out. */
export class PyServer {
  constructor(script = SCRIPT, { firstMs = FIRST_MS,
    nextMs = NEXT_MS } = {}) {
    this.firstMs = firstMs; this.nextMs = nextMs;
    this.script = script; this.args = []; this.waiting = []; this.proc = null;
    this.warm = false; this.ready = null;
  }

  start() {
    if (this.proc) return;
    const p = spawn(python(), [this.script, '--serve', ...this.args], {
      stdio: ['pipe', 'pipe', 'inherit'] });
    this.proc = p;
    let buf = '';
    p.stdout.on('data', (d) => {
      if (this.proc !== p) return; // a stopped server's late words
      buf += d;
      let at;
      while ((at = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, at);
        buf = buf.slice(at + 1);
        let r;
        try { r = JSON.parse(line); } catch {
          r = { error: `the python server sent a line that is not JSON: ${
            line.slice(0, 80)}` };
        }
        this.waiting.shift()?.(r);
      }
    });
    const end = (why) => {
      if (this.proc === p) this.drop(why);
    };
    // a write to a server that has gone is answered by `end`, not thrown
    p.stdin.on('error', () => {});
    p.on('exit', () => end('the python server ended'));
    p.on('error', (e) => end(`the python server did not start: ${
      e.message}`));
    p.unref();
    p.stdout.unref();
    p.stdin.unref();
    process.once('exit', () => p.kill());
    // a server that ended first was never loaded: it leaves no note
    this.waiting.push((r) => {
      if (!r.error) { this.warm = true; this.ready = r; }
    });
  }

  /** One request, one answer; throws with the reason. */
  async call(req) {
    this.start();
    const ask = new Promise((resolve, reject) => {
      // replies are matched by order: a server that is late is stopped,
      // or its reply would be read as the next request's
      const t = setTimeout(() => {
        reject(new Error('the python server timed out'));
        this.stop();
      }, this.warm ? this.nextMs : this.firstMs);
      this.waiting.push((r) => {
        clearTimeout(t);
        if (r.error) reject(new Error(r.error)); else resolve(r);
      });
    });
    this.proc.stdin.write(`${JSON.stringify(req)}\n`);
    return ask;
  }

  stop() {
    const p = this.proc;
    this.drop('the python server was stopped');
    p?.kill();
  }

  /** Forgets the running server and answers what still waits on it. */
  drop(why) {
    this.proc = null;
    this.warm = false;
    for (const w of this.waiting.splice(0)) w({ error: why });
  }
}

/** The reranker: scores of texts against a query. */
export class Reranker extends PyServer {
  async scores(query, texts) {
    return (await this.call({ q: query, cands: texts.map((text, id) => ({
      id, text })) })).scores;
  }
}

let shared;
/** The process-wide reranker, or null with the reason it is absent. */
export function sharedReranker() {
  const st = runtimeStatus();
  if (!st.ok) return { reranker: null, why: st.why };
  shared ??= new Reranker();
  return { reranker: shared, why: '' };
}

/** Stops the shared reranker: the next search loads the models again. */
export const restartReranker = () => shared?.stop();

/** The text a section is judged by: heading and the start of its body. */
export const textOf = (doc) => (doc.ctx ? `${doc.ctx}
${doc.text}`
  : `${doc.id?.split('#')[1] ?? doc.heading}
${doc.text}`).slice(0, 1500);

/** Puts `hits` ({ doc, score }) in reranked order. `cache` is a Map for
 * one order: (query, section sha) -> score, so a repeated question or
 * the reviewer's own search costs nothing. Returns { hits, rerank } where
 * rerank = { used: true } or { used: false, warning }. Never throws. */
export async function rerankHits(query, hits, { cache = new Map(),
  reranker, why = '' } = {}) {
  const src = reranker ? { reranker, why } : sharedReranker();
  if (!src.reranker) return fallback(hits, src.why);
  try {
    // the text judged includes its context, so the key does too
    const keys = hits.map((h) => `${query}\0${hashOf(textOf(h.doc))}`);
    const todo = hits.map((_, i) => i).filter((i) => !cache.has(keys[i]));
    if (todo.length) {
      const sc = await src.reranker.scores(query, todo.map((i) => textOf(
        hits[i].doc)));
      if (!Array.isArray(sc) || sc.length !== todo.length
        || !sc.every(Number.isFinite)) {
        throw new Error(`the reranker gave ${Array.isArray(sc) ? sc.length
          : 'no'} usable scores for ${todo.length} texts`);
      }
      todo.forEach((i, j) => cache.set(keys[i], sc[j]));
    }
    const ready = src.reranker.ready;
    const warning = ready?.fallback ? `reranker fell back to ${ready.model}`
      + `: ${ready.fallback}` : undefined;
    if (warning && !warned.has(warning)) {
      warned.add(warning);
      console.warn(`[retrieval] ${warning}`);
    }
    return { hits: hits.map((h, i) => ({ ...h, rank: cache.get(keys[i]) }))
      .sort((a, b) => b.rank - a.rank), rerank: { used: true,
        ...(ready?.model ? { model: ready.model } : {}),
        ...(warning ? { warning } : {}) } };
  } catch (e) {
    return fallback(hits, e instanceof Error ? e.message : String(e));
  }
}

const warned = new Set();

function fallback(hits, why) {
  const warning = `rerank not used, filtered BM25 order kept: ${why}`;
  console.warn(`[retrieval] ${warning}`);
  return { hits, rerank: { used: false, warning } };
}

let announced = false;
/** Start-up check, run once by each long-lived process (app, worker,
 * runner): logs one line saying the reranker is ready, or one warning
 * saying why every search will keep the filtered BM25 order. `probe`
 * loads the model (default: `rerank.py --check`); it is a seam for the
 * test. Returns the line it logged. */
export async function startupCheck({ log = console, probe } = {}) {
  if (announced) return '';
  announced = true;
  const st = runtimeStatus();
  let why = st.ok ? '' : st.why;
  if (st.ok) {
    try { await (probe ?? loadCheck)(); } catch (e) {
      why = e instanceof Error ? e.message : String(e);
    }
  }
  const line = why ? `[retrieval] reranker UNAVAILABLE, searches keep the `
    + `filtered BM25 order: ${why}` : '[retrieval] reranker ready';
  (why ? log.warn : log.info)(line);
  return line;
}

/** For tests: lets the start-up check run again. */
export const resetStartupCheck = () => { announced = false; };

function loadCheck() {
  return new Promise((resolve, reject) => {
    const p = spawn(python(), [SCRIPT, '--check'], { stdio: ['ignore',
      'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    const t = setTimeout(() => { p.kill(); reject(new Error(
      'the model did not load in 120 s')); }, FIRST_MS);
    p.on('exit', (c) => {
      clearTimeout(t);
      if (c === 0) resolve(); else reject(new Error(`the model did not `
        + `load: ${err.trim().split('\n').at(-1)?.slice(0, 150)}`));
    });
    p.on('error', (e) => { clearTimeout(t); reject(e); });
  });
}
