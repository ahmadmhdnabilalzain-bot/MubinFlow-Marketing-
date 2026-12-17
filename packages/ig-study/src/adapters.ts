// Two adapters for every outside service: a recorded one (tests, no
// network) and a live one that is off unless it is switched on.
import { copyFileSync, writeFileSync } from "node:fs";
import type { PieceDetail } from "@payroll/marketing-viewer-av";
import type {
  AudioReader, DetailContext, AudioReading, Describer, MediaFetcher, OcrReader,
  OcrReading, Post, PostSource, ShotSpan,
} from "./types";

export function recordedSource(all: Post[], pageSize = 12): PostSource {
  return { async page(_h, cursor) {
    const at = cursor === null ? 0 : Number(cursor);
    const posts = all.slice(at, at + pageSize);
    const next = at + pageSize < all.length ? String(at + pageSize) : null;
    return { posts, next };
  } };
}

/** `files` maps a media address to a fixture file on disk. */
export function recordedFetcher(files: Record<string, string>):
MediaFetcher {
  return { async fetch(url, dest) {
    const src = files[url];
    if (!src) throw new Error(`no recorded media for ${url}`);
    copyFileSync(src, dest);
  } };
}

const base = (f: string) => f.split("/").pop() ?? f;

/** `by` maps a file's base name to its recorded reading. */
export function recordedAudio(by: Record<string, AudioReading>,
  fallback: AudioReading): AudioReader {
  return { async read(file) { return by[base(file)] ?? fallback; } };
}

/** `by` maps the post folder name (the id) to the text it shows. */
export function recordedOcr(by: Record<string, OcrReading>): OcrReader {
  return { async read(frame) {
    const id = frame.split("/").slice(-3)[0] ?? "";
    return by[id] ?? { text: "", cutOff: false };
  } };
}

/** `calls` counts the paid detail calls, so a test can see them. */
export function recordedDescriber(text = "a shot",
  detail?: (ctx: DetailContext) => PieceDetail):
  Describer & { calls: string[] } {
  const calls: string[] = [];
  return { calls, async describe(_f, shots) {
    return shots.map((s) => `${text} ${s.index + 1}`);
  }, async describeDetail(file, ctx) {
    calls.push(file);
    return (detail ?? recordedDetail)(ctx);
  } };
}

/** A plain recorded detail: one entry per measured shot. */
export function recordedDetail(ctx: DetailContext): PieceDetail {
  const last = ctx.shots.length - 1;
  return { topic: "a nursery product", offer: "none", callToAction: null,
    hook: { what: "the first shot appears at once" },
    shots: ctx.shots.map((s, i) => ({ from: s.startS, to: s.endS,
      framing: "medium", cameraMove: "static", subject: "product",
      action: "shown", text: "", origin: "filmed" as const,
      transitionOut: i === last ? "none" : "hard cut" })),
    effects: [],
    sound: { music: { present: false, mood: "" },
      voice: { kind: "none", language: "", dialect: "", transcript: [] },
      effects: [] } };
}

/** Live media fetch: off unless `enabled` is true. */
export function liveFetcher(enabled: boolean): MediaFetcher {
  return { async fetch(url, dest) {
    if (!enabled) throw new Error("live media fetch is off");
    const r = await fetch(url);
    if (!r.ok) throw new Error(`media fetch failed: ${r.status}`);
    writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  } };
}

/** viewer-av's `askDetail` bound to its seam, over a local file. */
export type Detailer = (file: string) => Promise<
  { ok: true; detail: PieceDetail } | { ok: false; why: string }>;

/** What viewer-av's describe returns, as far as this needs. */
export interface FilmDescriber {
  describe(client: string, src: { file: string }): Promise<{
    ok: true; record: { structure: { from: number; to: number;
      what: string }[] } } | { ok: false }>;
}

/** Live describer: viewer-av's Claude route over a local file. The
 * model reads frames of the whole film; each shot gets the segments that
 * overlap it. Off unless the host built the viewer with a key. */
export function liveDescriber(av: FilmDescriber | null, client: string,
  refOf: (file: string) => string, detailer: Detailer | null = null):
  Describer {
  return { async describeDetail(file) {
    if (!detailer) throw new Error("live detail describer is off");
    const r = await detailer(file);
    if (!r.ok) throw new Error(`detail failed: ${r.why}`);
    return r.detail;
  }, async describe(file: string, shots: ShotSpan[]) {
    if (!av) throw new Error("live describer is off");
    const r = await av.describe(client, { file: refOf(file) });
    if (!r.ok) throw new Error("the film could not be described");
    return shots.map((s) => r.record.structure
      .filter((g) => g.from < s.endS * 1000 && g.to > s.startS * 1000)
      .map((g) => g.what).join("; "));
  } };
}
