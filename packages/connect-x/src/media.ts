// How a file reaches X, from the media pages (read 2026-12-07): what
// kind it is, whether it passes the checker (before any upload), a
// simple upload for a picture or a GIF, and the chunked flow for a
// film (initialise, append, finalise, then look at its processing).
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, isId, type Ans, type Who } from "./call";
import type { XCtx } from "./ctx";

export type FileKind = "image" | "gif" | "video";
const CATEGORY = { image: "tweet_image", gif: "tweet_gif",
  video: "tweet_video" } as const;
/** The page says a segment should stay at or below 5 MB. */
export const CHUNK = 5_000_000;
const bad = (m: string) => marketingRefuse("invalid-input", m);

/** The kind of a file from its reference's extension. */
export function kindOfFile(ref: string): FileKind | undefined {
  return /\.(jpe?g|png|webp)$/i.test(ref) ? "image"
    : /\.gif$/i.test(ref) ? "gif" : /\.mp4$/i.test(ref) ? "video"
      : undefined;
}
const typeOf = (f: string) => /\.png$/i.test(f) ? "image/png"
  : /\.webp$/i.test(f) ? "image/webp" : /\.gif$/i.test(f) ? "image/gif"
    : /\.mp4$/i.test(f) ? "video/mp4" : "image/jpeg";

/** The bytes of a file, after the checker has passed it. With no
 * checker the file is refused: nothing unchecked is sent. */
export async function bytesOf(ctx: XCtx, client: string, kind: FileKind,
  ref: string): Ans<{ bytes: Uint8Array }> {
  if (!ctx.o.files) return marketingRefuse("operation-not-offered",
    "no file store was given, so no file can be sent");
  if (!ctx.o.check) return marketingRefuse("operation-not-offered",
    "no file checker was given, so no file is sent unchecked");
  const f = await ctx.o.files.read(client, ref);
  if (!f.ok) return bad(`the file ${ref} could not be read: ${f.message}`);
  const c = await ctx.o.check({ client, platform: "x", kind, file: ref,
    bytes: f.bytes });
  return c.ok ? marketingOk({ bytes: f.bytes })
    : bad(`the file ${ref} fails its profile: ${c.differences.join("; ")}`);
}

/** A multipart/form-data body: text fields, then one file. */
function multipart(fields: Record<string, string>, file: {
  name: string; filename: string; data: Uint8Array; type: string;
}): { data: Uint8Array; type: string } {
  const edge = `----x${Math.random().toString(36).slice(2)}`
    + Date.now().toString(36);
  const te = new TextEncoder();
  const parts: Uint8Array[] = Object.entries(fields).map(([k, v]) =>
    te.encode(`--${edge}\r\nContent-Disposition: form-data; `
      + `name="${k}"\r\n\r\n${v}\r\n`));
  parts.push(te.encode(`--${edge}\r\nContent-Disposition: form-data; `
    + `name="${file.name}"; filename="${file.filename}"\r\n`
    + `Content-Type: ${file.type}\r\n\r\n`), file.data,
  te.encode(`\r\n--${edge}--\r\n`));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return { data: out, type: `multipart/form-data; boundary=${edge}` };
}

const idOf = (json: Record<string, any>): string | undefined => {
  const id = json.data?.id;
  return isId(id) ? id : undefined;
};
const unsafe = () => marketingRefuse("platform-error", "X's answer "
  + "carried an identifier that is not safe to use");

async function simple(ctx: XCtx, w: Who, token: string, kind: FileKind,
  ref: string, data: Uint8Array): Ans<{ id: string }> {
  const body = multipart({ media_category: CATEGORY[kind] }, { name:
    "media", filename: "file", data, type: typeOf(ref) });
  const r = await send(ctx, w, token, { method: "POST",
    path: "2/media/upload", bytes: body });
  if (!r.ok) return r;
  const id = idOf(r.json);
  return id ? marketingOk({ id }) : unsafe();
}

async function processed(ctx: XCtx, w: Who, token: string, id: string,
  first: Record<string, any> | undefined): Ans<object> {
  const sleep = ctx.o.sleep ?? ((ms) => new Promise((r) =>
    setTimeout(r, ms)));
  const { max, everyMs } = ctx.o.polls ?? { max: 6, everyMs: 5000 };
  let info = first;
  for (let n = 0; n < max; n++) {
    if (!info || info.state === "succeeded") return marketingOk();
    if (info.state === "failed") return marketingRefuse("platform-error",
      "X said: the film failed processing");
    await sleep(Math.max(Number(info.check_after_secs) * 1000 || 0,
      everyMs));
    const r = await send(ctx, w, token, { method: "GET",
      path: "2/media/upload", query: { command: "STATUS",
        media_id: id } });
    if (!r.ok) return r;
    info = r.json.data?.processing_info;
  }
  return marketingRefuse("platform-error", "the film was still "
    + "processing after the looks allowed; repeat with the key");
}

async function chunked(ctx: XCtx, w: Who, token: string, ref: string,
  data: Uint8Array): Ans<{ id: string }> {
  if (!/\.mp4$/i.test(ref)) return bad("a film goes up as MP4: the "
    + "page names no other container");
  const s = await send(ctx, w, token, { method: "POST",
    path: "2/media/upload/initialize", json: { media_type: "video/mp4",
      total_bytes: data.length, media_category: "tweet_video" } });
  if (!s.ok) return s;
  const id = idOf(s.json);
  if (!id) return unsafe();
  for (let i = 0, at = 0; at < data.length; i++, at += CHUNK) {
    const b = multipart({ segment_index: String(i) }, { name: "media",
      filename: "file", data: data.subarray(at, at + CHUNK),
      type: "application/octet-stream" });
    const a = await send(ctx, w, token, { method: "POST",
      path: `2/media/upload/${id}/append`, bytes: b });
    if (!a.ok) return a;
  }
  const f = await send(ctx, w, token, { method: "POST",
    path: `2/media/upload/${id}/finalize` });
  if (!f.ok) return f;
  const p = await processed(ctx, w, token, id, f.json.data
    ?.processing_info);
  return p.ok ? marketingOk({ id }) : p;
}

/** Uploads one checked file; returns X's media id. */
export async function upload(ctx: XCtx, client: string, token: string,
  kind: FileKind, ref: string): Ans<{ id: string }> {
  const b = await bytesOf(ctx, client, kind, ref);
  if (!b.ok) return b;
  const w = { client };
  return kind === "video" ? chunked(ctx, w, token, ref, b.bytes)
    : simple(ctx, w, token, kind, ref, b.bytes);
}
