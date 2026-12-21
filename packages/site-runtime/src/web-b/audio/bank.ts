// The sound bank: a manifest that lists every cue and bed, a decoder
// that never throws, and two small synthesisers so a page can ship
// cues with no audio files at all. Samples are made as plain numbers,
// so the maths is testable without a browser.
export type Wave = "sine" | "triangle" | "square" | "sawtooth";
export interface ToneSpec { freq: number; ms: number; wave: Wave;
  gain: number; slideTo?: number }
export interface PadSpec { freqs: number[]; seconds: number; gain: number }

export type Role = "cue" | "bed";
export interface ManifestItem {
  id: string; role: Role;
  url?: string; bytes?: number;      // a file the page serves
  tone?: ToneSpec; pad?: PadSpec;    // or a sound made in code
}
export interface FileEntry { url: string; bytes: number }

const ID = /^[a-z0-9][a-z0-9-]{0,40}$/;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const num = (n: unknown): n is number => typeof n === "number" &&
  Number.isFinite(n);

function okUrl(u: unknown): u is string {
  if (typeof u !== "string" || !u || u.length > 400) return false;
  return !SCHEME.test(u) || /^https?:\/\//i.test(u);
}
const okTone = (t: ToneSpec | undefined): boolean => !!t &&
  num(t.freq) && t.freq > 20 && t.freq < 12000 && num(t.ms) && t.ms > 0 &&
  t.ms <= 3000 && num(t.gain) && t.gain > 0 && t.gain <= 1;
const okPad = (p: PadSpec | undefined): boolean => !!p &&
  Array.isArray(p.freqs) && p.freqs.length > 0 && p.freqs.length <= 6 &&
  p.freqs.every((f) => num(f) && f >= 20 && f < 2000) &&
  Number.isInteger(p.seconds) && p.seconds >= 1 && p.seconds <= 16 &&
  num(p.gain) && p.gain > 0 && p.gain <= 1;

// Keeps what can be played, in order. An item needs a good id used
// once, one source, and (for a bed) a source that can loop.
export function cleanManifest(items: ManifestItem[]): ManifestItem[] {
  const seen = new Set<string>();
  const out: ManifestItem[] = [];
  for (const it of items) {
    if (!it || !ID.test(it.id) || seen.has(it.id)) continue;
    if (it.role !== "cue" && it.role !== "bed") continue;
    const sources = [it.url !== undefined, !!it.tone, !!it.pad]
      .filter(Boolean).length;
    if (sources !== 1) continue;
    if (it.url !== undefined && !okUrl(it.url)) continue;
    if (it.tone && (it.role === "bed" || !okTone(it.tone))) continue;
    if (it.pad && (it.role === "cue" || !okPad(it.pad))) continue;
    seen.add(it.id);
    out.push({ ...it, ...(it.url !== undefined ? { bytes:
      num(it.bytes) && it.bytes >= 0 ? it.bytes : 0 } : {}) });
  }
  return out;
}

// The files only, in the shape the intro loader's manifest uses, so a
// page can count them in its wait or leave them out.
export const manifestFiles = (items: ManifestItem[]): FileEntry[] =>
  cleanManifest(items).filter((i) => i.url !== undefined).map((i) =>
    ({ url: i.url!, bytes: i.bytes ?? 0 }));

const TAU = Math.PI * 2;
function wave(kind: Wave, phase: number): number {
  const x = phase - Math.floor(phase);       // 0..1
  if (kind === "sine") return Math.sin(TAU * x);
  if (kind === "square") return x < 0.5 ? 1 : -1;
  if (kind === "sawtooth") return 2 * x - 1;
  return 1 - 4 * Math.abs(x - 0.5);          // triangle, starts at 0
}

// One cue: a 10 ms rise (shorter for a very short cue) and a straight
// fall to silence, so it neither clicks in nor out.
export function renderTone(t: ToneSpec, sampleRate: number): Float32Array {
  const n = Math.max(1, Math.round(t.ms / 1000 * sampleRate));
  const out = new Float32Array(n);
  const rise = Math.max(1, Math.min(0.01 * sampleRate, n / 4));
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const f = t.freq + ((t.slideTo ?? t.freq) - t.freq) * (i / n);
    const env = Math.min(i / rise, 1) * (1 - i / n);
    out[i] = wave(t.wave, phase) * t.gain * env;
    phase += f / sampleRate;
  }
  return out;
}

// An ambient bed: each partial is snapped to a whole number of cycles
// in the loop, so the last sample runs straight into the first.
export function renderPad(p: PadSpec, sampleRate: number): Float32Array {
  const n = Math.round(p.seconds * sampleRate);
  const out = new Float32Array(n);
  const snap = p.freqs.map((f) => Math.max(1, Math.round(f * p.seconds)) /
    p.seconds);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (const f of snap) s += Math.sin(TAU * f * i / sampleRate);
    out[i] = s / snap.length * p.gain;
  }
  return out;
}

// The slice of a Web Audio context the bank needs.
export interface BufferLike { duration: number;
  copyToChannel(data: Float32Array, channel: number): void }
export interface BankCtx {
  sampleRate: number;
  createBuffer(ch: number, length: number, rate: number): BufferLike;
  decodeAudioData(data: ArrayBuffer): Promise<BufferLike>;
}
export interface Failure { id: string; why: string }
export interface Bank {
  load(): Promise<void>;
  get(id: string): BufferLike | null;
  failed(): Failure[];
  loaded(): string[];
}
export interface BankOptions {
  fetch: typeof fetch; files: boolean; timeoutMs?: number;
}

const make = (ctx: BankCtx, data: Float32Array): BufferLike => {
  const b = ctx.createBuffer(1, data.length, ctx.sampleRate);
  b.copyToChannel(data, 0);
  return b;
};

async function fetchDecode(ctx: BankCtx, url: string,
  o: BankOptions): Promise<BufferLike> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), o.timeoutMs ?? 8000);
  try {
    const res = await o.fetch(url, { signal: ac.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await ctx.decodeAudioData(await res.arrayBuffer());
  } finally { clearTimeout(timer); }
}

// Every failure (no network, a bad status, a file that will not decode,
// a slow server) is kept as a reason and the item stays silent. Nothing
// here throws, so a missing sound never breaks the page.
export function createBank(ctx: BankCtx, list: ManifestItem[],
  o: BankOptions): Bank {
  const items = cleanManifest(list);
  const ready = new Map<string, BufferLike>();
  const bad: Failure[] = [];
  const one = async (it: ManifestItem): Promise<void> => {
    try {
      if (it.tone) ready.set(it.id, make(ctx,
        renderTone(it.tone, ctx.sampleRate)));
      else if (it.pad) ready.set(it.id, make(ctx,
        renderPad(it.pad, ctx.sampleRate)));
      else if (!o.files) bad.push({ id: it.id, why: "files not loaded" });
      else ready.set(it.id, await fetchDecode(ctx, it.url!, o));
    } catch (e) {
      bad.push({ id: it.id, why: e instanceof Error ? e.name === "AbortError" ?
        "timed out" : e.message : "failed" });
    }
  };
  return {
    load: async () => { await Promise.all(items.map(one)); },
    get: (id) => ready.get(id) ?? null,
    failed: () => bad.slice(),
    loaded: () => [...ready.keys()],
  };
}
