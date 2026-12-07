// Shared by the writing tests: a file store of made-up bytes, a
// scripted Google that takes uploads, and a post built by hand.
import {
  at, data, empty, json, link, rig, CLIENT, channels, START,
} from "./kit";
import type { Handler, Rig } from "./kit";
import type { HttpRequest, YtOptions } from "../src";

export const BYTES = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
export const store = (...refs: string[]) => new Map(refs.map((r) =>
  [r, BYTES]));
/** A Files stand-in: reads from a map. */
export const files = (m: Map<string, Uint8Array>) => ({
  read: async (_c: string, ref: string) => m.has(ref)
    ? { ok: true as const, bytes: m.get(ref)! }
    : { ok: false as const, code: "not-found" as const, message: "no" },
});

export const mkPost = (kind: string, media: string[],
  words: string | undefined, other: Record<string, string | number
  | boolean> = {}, fields: object = {}) => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
  platform: "youtube", kind, builtFrom: [{ artifact: "client-brief",
    version: 1 }], media, ...(words ? { words } : {}),
  dueAt: "2026-12-08T09:00:00.000Z", state: "ready",
  platformFields: { ...fields, other: { madeForKids: false, ...other } } });

export const UP = "www.googleapis.com";
export const SESSION = `https://${UP}/upload/youtube/v3/videos`
  + "?uploadType=resumable&upload_id=xa298sd_f&part=snippet,status";

/** A Google that takes uploads and covers; counts what it was sent. */
export function ytServer(o: { processing?: string[];
  puts?: Array<(r: HttpRequest) => ReturnType<Handler>> } = {}) {
  const seen = { starts: [] as HttpRequest[], puts: [] as HttpRequest[],
    covers: [] as URL[], looks: 0 };
  let n = 0;
  const handlers: Handler[] = [channels(),
    at("POST", UP, "/upload/youtube/v3/videos", (_u, r) => {
      seen.starts.push(r);
      return empty(200, { location: SESSION });
    }),
    at("PUT", UP, "/upload/youtube/v3/videos", (_u, r) => {
      seen.puts.push(r);
      const script = o.puts?.[n++];
      return script ? script(r) : json(201, { id: "vidDemo0001",
        status: { uploadStatus: "uploaded" } });
    }),
    at("POST", "youtube.googleapis.com",
      "/upload/youtube/v3/thumbnails/set", (u) => {
        seen.covers.push(u);
        return json(200, { items: [{}] });
      }),
    data("GET", "videos", () => {
      const s = (o.processing ?? ["succeeded"])[Math.min(seen.looks++,
        (o.processing ?? ["succeeded"]).length - 1)];
      return json(200, { items: [{ processingDetails: {
        processingStatus: s } }] });
    })];
  return { seen, handlers };
}

export type Build = Partial<YtOptions>;
/** A linked rig with files `refs`, ready to publish. */
export async function ready(handlers: Handler[], refs: string[],
  extra: Build = {}) {
  const r = await rig(handlers, (h) => ({ files: files(store(...refs)),
    ...extra, ...(h ? {} : {}) }));
  const l = await link(r);
  if (!l.ok) throw new Error(`link: ${l.message}`);
  return r;
}
export const publish = (r: Rig, post: unknown, key = "key-12345678") =>
  r.connector.publish(r.host.capabilities.worker, CLIENT,
    { idempotencyKey: key, post } as never);
export { at, data, empty, json, link, rig, CLIENT, START };
