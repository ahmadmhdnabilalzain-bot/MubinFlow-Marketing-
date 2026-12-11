// Two adapters for every outside service: a recorded one (tests, no
// network) and a live one that is off unless it is switched on.
import { copyFileSync, writeFileSync } from "node:fs";
import type {
  AudioReader, AudioReading, Describer, MediaFetcher, OcrReader,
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

export function recordedDescriber(text = "a shot"): Describer {
  return { async describe(_f, shots) {
    return shots.map((s) => `${text} ${s.index + 1}`);
  } };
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

/** What viewer-av's describe returns, as far as this needs. */
export interface FilmDescriber {
  describe(client: string, src: { file: string }): Promise<{
    ok: true; record: { structure: { from: number; to: number;
      what: string }[] } } | { ok: false }>;
}

/** Live describer: viewer-av's Gemini route over a local file. The
 * model reads the whole film; each shot gets the segments that
 * overlap it. Off unless the host built the viewer with a key. */
export function liveDescriber(av: FilmDescriber | null, client: string,
  refOf: (file: string) => string): Describer {
  return { async describe(file: string, shots: ShotSpan[]) {
    if (!av) throw new Error("live describer is off");
    const r = await av.describe(client, { file: refOf(file) });
    if (!r.ok) throw new Error("the film could not be described");
    return shots.map((s) => r.record.structure
      .filter((g) => g.from < s.endS * 1000 && g.to > s.startS * 1000)
      .map((g) => g.what).join("; "));
  } };
}
