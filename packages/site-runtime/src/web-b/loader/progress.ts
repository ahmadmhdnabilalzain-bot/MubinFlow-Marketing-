// Real progress for an intro wait: the share is bytes received over
// bytes in a manifest, never a clock. A clock only ends the wait (the
// hard cap); it never moves the bar. The share never goes backward.
export interface ManifestItem { url: string; bytes: number }
export interface Sample { t: number; loaded: number; total: number;
  share: number }
export type EndReason = "complete" | "capped" | "skipped";
export interface LoaderResult {
  reason: EndReason; share: number; loaded: number; total: number;
  elapsedMs: number; failed: string[]; samples: Sample[];
}
export interface Timer {
  set(fn: () => void, ms: number): unknown; clear(id: unknown): void;
}

// The wait is never longer than this; then the page is simply open.
export const CAP_MS = 6000;
const MAX_SAMPLES = 400;

export function cleanManifest(items: ManifestItem[]): ManifestItem[] {
  const seen = new Map<string, number>();
  for (const it of items) {
    if (!it.url || !Number.isFinite(it.bytes) || it.bytes <= 0) {
      throw new Error(`manifest item needs a url and bytes > 0: ${it.url}`);
    }
    seen.set(it.url, Math.max(seen.get(it.url) ?? 0, Math.round(it.bytes)));
  }
  return [...seen].map(([url, bytes]) => ({ url, bytes }));
}

export class ByteProgress {
  private got = new Map<string, number>();
  private size = new Map<string, number>();
  private peak = 0;
  constructor(items: ManifestItem[]) {
    for (const it of cleanManifest(items)) this.size.set(it.url, it.bytes);
  }
  get total(): number { return sum(this.size); }
  get loaded(): number {
    let n = 0;
    for (const [u, v] of this.got) n += Math.min(v, this.size.get(u) ?? v);
    return n;
  }
  // The server's own length replaces the declared one when it is known.
  setSize(url: string, bytes: number): void {
    if (this.size.has(url) && bytes > 0) this.size.set(url, bytes);
  }
  add(url: string, loaded: number): void {
    if (this.size.has(url)) this.got.set(url, Math.max(loaded,
      this.got.get(url) ?? 0));
  }
  finish(url: string): void {
    const s = this.size.get(url);
    if (s !== undefined) this.got.set(url, s);
  }
  get share(): number {
    const t = this.total;
    this.peak = Math.max(this.peak, t > 0 ? Math.min(1, this.loaded / t) : 0);
    return this.peak;
  }
}
const sum = (m: Map<string, number>): number =>
  [...m.values()].reduce((a, b) => a + b, 0);

type FetchLike = (url: string, init?: Record<string, unknown>) =>
  Promise<Response>;
export interface LoadHooks {
  fetch: FetchLike; signal: AbortSignal; concurrency?: number;
  onSize(url: string, bytes: number): void;
  onBytes(url: string, loaded: number): void;
  onItem(url: string, ok: boolean): void;
}

async function loadOne(url: string, h: LoadHooks): Promise<boolean> {
  try {
    const res = await h.fetch(url, { signal: h.signal, priority: "low" });
    if (!res.ok) return false;
    const len = Number(res.headers.get("content-length"));
    if (len > 0) h.onSize(url, len);
    if (!res.body) { await res.arrayBuffer(); return true; }
    const reader = res.body.getReader();
    let n = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return true;
      n += value.byteLength; h.onBytes(url, n);
    }
  } catch { return false; }
}

// Reads every file to the end through a small pool. The browser keeps
// the bytes in its cache, so the scene's own load finds them there.
export async function loadManifest(items: ManifestItem[],
  h: LoadHooks): Promise<string[]> {
  const queue = items.map((i) => i.url), failed: string[] = [];
  const worker = async () => {
    for (let u = queue.shift(); u !== undefined; u = queue.shift()) {
      const ok = await loadOne(u, h);
      if (!ok && !h.signal.aborted) failed.push(u);
      h.onItem(u, ok);
    }
  };
  await Promise.all(Array.from({ length: h.concurrency ?? 4 }, worker));
  return failed;
}

export interface RunOptions {
  fetch: FetchLike; timer: Timer; now: () => number; capMs?: number;
  ready?: Promise<void>; onSample?: (s: Sample) => void;
}
export interface Run {
  done: Promise<LoaderResult>; skip(): void; progress: ByteProgress;
}

export function runLoader(items: ManifestItem[], o: RunOptions): Run {
  const progress = new ByteProgress(items), ac = new AbortController();
  const t0 = o.now();
  let samples: Sample[] = [];
  let failed: string[] = [], over = false, settle!: (r: LoaderResult) => void;
  const done = new Promise<LoaderResult>((r) => { settle = r; });
  const sample = (): Sample => ({ t: Math.round(o.now() - t0),
    loaded: progress.loaded, total: progress.total, share: progress.share });
  // Past the limit every second sample is dropped, so a long load is
  // kept whole at a coarser step instead of cut off part way.
  const push = () => {
    const s = sample();
    if (samples.length >= MAX_SAMPLES) {
      samples = samples.filter((_, i) => i % 2 === 0);
    }
    samples.push(s);
    o.onSample?.(s);
  };
  const end = (reason: EndReason) => {
    if (over) return;
    over = true; o.timer.clear(id);
    if (reason !== "complete") ac.abort();
    push();
    const s = samples[samples.length - 1]!;
    settle({ reason, share: s.share, loaded: s.loaded, total: s.total,
      elapsedMs: s.t, failed, samples });
  };
  const id = o.timer.set(() => end("capped"),
    Math.min(o.capMs ?? CAP_MS, CAP_MS));
  void (o.ready ?? Promise.resolve()).then(() => over ? [] : loadManifest(
    cleanManifest(items), {
      fetch: o.fetch, signal: ac.signal,
      onSize: (u, b) => progress.setSize(u, b),
      onBytes: (u, n) => { progress.add(u, n); push(); },
      onItem: (u) => { progress.finish(u); push(); },
    })).then((f) => { failed = f; end("complete"); });
  return { done, skip: () => end("skipped"), progress };
}
