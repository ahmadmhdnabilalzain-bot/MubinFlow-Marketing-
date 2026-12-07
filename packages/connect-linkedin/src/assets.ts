// Uploading to LinkedIn: an image and a document (initialise, then
// PUT with the token), a video (initialise, PUT each 4 MB part with
// no token, finalise with the ETags) with an optional thumbnail and
// captions. From the Images, Documents, Videos and vector asset
// pages (read 2026-12-07). Each upload is noted in the ledger.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, type Ans, type Json } from "./api";
import type { LiCtx } from "./ctx";
import type { Steps } from "./ledger";
import { bytesOf, multipart } from "./media";
import type { Session } from "./session";

export type Up = { ctx: LiCtx; client: string; s: Session;
  steps: Steps };
const IMG = /^urn:li:image:[A-Za-z0-9_-]{1,60}$/;
const DOCU = /^urn:li:document:[A-Za-z0-9_-]{1,60}$/;
const VID = /^urn:li:video:[A-Za-z0-9_-]{1,60}$/;
const PART = 4_194_304;
const unsafe = () => marketingRefuse("platform-error", "LinkedIn's answer "
  + "carried an identifier that is not safe to use");
const bad = (m: string) => marketingRefuse("invalid-input", m);

async function simple(u: Up, step: string, kind: "image" | "document",
  file: string, path: string, re: RegExp, key: string):
  Ans<{ urn: string }> {
  const have = u.steps.get(step);
  if (have) return marketingOk({ urn: have });
  const b = await bytesOf(u.ctx, u.client, kind, file);
  if (!b.ok) return b;
  const i = await send(u.ctx, u.client, u.s.token, { method: "POST",
    path: `${path}`, query: "action=initializeUpload", json:
    { initializeUploadRequest: { owner: u.s.org } } });
  if (!i.ok) return i;
  const v: Json = i.json.value ?? {};
  if (typeof v[key] !== "string" || !re.test(v[key])
    || typeof v.uploadUrl !== "string") return unsafe();
  const p = await send(u.ctx, u.client, u.s.token, { method: "PUT",
    url: v.uploadUrl, bytes: { data: b.bytes, type:
      "application/octet-stream" } });
  if (!p.ok) return p;
  await u.steps.set(step, v[key]);
  return marketingOk({ urn: v[key] });
}

/** An image: its URN, once uploaded. */
export const image = (u: Up, step: string, file: string) =>
  simple(u, step, "image", file, "images", IMG, "image");
/** A document (PDF, Word, PowerPoint): its URN, once uploaded. */
export const document = (u: Up, step: string, file: string) =>
  simple(u, step, "document", file, "documents", DOCU, "document");

type Opts = { cover?: string; captions?: string };

async function parts(u: Up, data: Uint8Array, ins: Json[]):
  Ans<{ ids: string[] }> {
  const ids: string[] = [];
  for (const p of ins) {
    const a = Number(p.firstByte), z = Number(p.lastByte);
    if (typeof p.uploadUrl !== "string" || !(a >= 0 && z >= a
      && z < data.length + PART)) return unsafe();
    const r = await send(u.ctx, u.client, "", { method: "PUT",
      token: false, url: p.uploadUrl, bytes: { data:
        data.slice(a, z + 1), type: "application/octet-stream" } });
    if (!r.ok) return r;
    const tag = r.headers.etag;
    if (!tag) return marketingRefuse("platform-error",
      "LinkedIn gave no ETag for a part");
    ids.push(tag);
  }
  return marketingOk({ ids });
}

/** A video: its URN once uploaded and finalised. A repeat of a call
 * that stopped part-way starts the upload again (a new asset). */
export async function video(u: Up, file: string, o: Opts):
  Ans<{ urn: string }> {
  const have = u.steps.get("video");
  if (have) return marketingOk({ urn: have });
  const b = await bytesOf(u.ctx, u.client, "video", file);
  if (!b.ok) return b;
  const cover = o.cover ? await bytesOf(u.ctx, u.client, "image",
    o.cover) : undefined;
  if (cover && !cover.ok) return cover;
  const caps = o.captions && u.ctx.o.files ? await u.ctx.o.files.read(
    u.client, o.captions) : undefined;
  if (o.captions && !caps?.ok) return bad(`the file ${o.captions} `
    + "could not be read");
  const i = await send(u.ctx, u.client, u.s.token, { method: "POST",
    path: "videos", query: "action=initializeUpload", json: {
      initializeUploadRequest: { owner: u.s.org, fileSizeBytes:
        b.bytes.length, uploadCaptions: !!caps, uploadThumbnail:
        !!cover } } });
  if (!i.ok) return i;
  const v: Json = i.json.value ?? {};
  if (typeof v.video !== "string" || !VID.test(v.video)
    || !Array.isArray(v.uploadInstructions)
    || typeof v.uploadToken !== "string") return unsafe();
  const up = await parts(u, b.bytes, v.uploadInstructions);
  if (!up.ok) return up;
  const f = await send(u.ctx, u.client, u.s.token, { method: "POST",
    path: "videos", query: "action=finalizeUpload", json: {
      finalizeUploadRequest: { video: v.video, uploadToken:
        v.uploadToken, uploadedPartIds: up.ids } } });
  if (!f.ok) return f;
  const x = await extras(u, v, cover?.ok ? cover.bytes : undefined,
    caps?.ok ? caps.bytes : undefined);
  if (!x.ok) return x;
  await u.steps.set("video", v.video);
  return marketingOk({ urn: v.video });
}

/** The thumbnail and captions, to the addresses LinkedIn gave. */
async function extras(u: Up, v: Json, cover?: Uint8Array,
  caps?: Uint8Array): Ans<object> {
  if (cover && typeof v.thumbnailUploadUrl === "string") {
    const t = await send(u.ctx, u.client, "", { method: "PUT",
      token: false, url: v.thumbnailUploadUrl, headers: {
        "media-type-family": "STILLIMAGE" }, bytes: { data: cover,
        type: "application/octet-stream" } });
    if (!t.ok) return t;
  }
  if (caps && typeof v.captionsUploadUrl === "string") {
    const body = multipart({ metadata: JSON.stringify({ format: "SRT",
      formattedForEasyReader: true, largeText: true, source:
      "USER_PROVIDED", locale: { variant: "AMERICAN", country: "US",
        language: "EN" }, transcriptType: "CLOSED_CAPTION" }) },
    { name: "file", filename: "captions.srt", data: caps,
      type: "text/plain" });
    const c = await send(u.ctx, u.client, "", { method: "POST",
      token: false, url: v.captionsUploadUrl, bytes: body });
    if (!c.ok) return c;
  }
  return marketingOk();
}
