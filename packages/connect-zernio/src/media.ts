// The route a file takes to a post (skills/zernio media-and-uploads):
// presign, one PUT of the bytes with no Authorization, then the public
// address in `mediaItems`. The limits are Zernio's per-platform table,
// checked before anything is sent. Pure: the requests and the reading of
// the answers; `client.ts` sends them.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { auth, ZERNIO_API, type Req } from "./rules";

const MB = 1024 * 1024;
type Limit = { image: readonly string[]; imageMb: number;
  video: readonly string[]; videoMb: number };
const IMG = (...t: string[]) => t.map((x) => `image/${x}`);
const VID = (...t: string[]) => t.map((x) => `video/${x}`);

/** Limits by platform (our names); a platform not listed takes no media
 * from this connector. Instagram's story video cap is not applied. */
export const MEDIA_LIMITS: Readonly<Record<string, Limit>> = {
  instagram: { image: IMG("jpeg", "png"), imageMb: 8,
    video: VID("mp4", "quicktime"), videoMb: 300 },
  facebook: { image: IMG("jpeg", "png", "gif"), imageMb: 4,
    video: VID("mp4", "quicktime"), videoMb: 4096 },
  // developers.facebook.com/documentation/threads/posts: 8 MB, 1 GB
  threads: { image: IMG("jpeg", "png"), imageMb: 8,
    video: VID("mp4", "quicktime"), videoMb: 1000 },
  tiktok: { image: IMG("jpeg", "png", "webp"), imageMb: 20,
    video: VID("mp4", "quicktime", "webm"), videoMb: 4096 },
  linkedin: { image: IMG("jpeg", "png", "gif"), imageMb: 8,
    video: VID("mp4", "quicktime", "x-msvideo"), videoMb: 5120 },
  youtube: { image: [], imageMb: 0, video: VID("mp4", "quicktime", "webm",
    "x-msvideo"), videoMb: 5120 },
  pinterest: { image: IMG("jpeg", "png", "webp", "gif"), imageMb: 32,
    video: VID("mp4", "quicktime"), videoMb: 2048 },
};
/** What a post to a platform must carry (the platform's own rule). */
export const NEEDS_MEDIA: Readonly<Record<string, "image" | "video"
  | "any">> = { instagram: "any", tiktok: "any", youtube: "video",
  pinterest: "any" };

/** A file held in memory (a picture, a small film). */
export type ByteFile = { name: string; contentType: string;
  bytes: Uint8Array };
/** A file left on disk, with its size and hash taken in pieces: a film
 * is never held whole (4wj). */
export type DiskFile = { name: string; contentType: string; path: string;
  size: number; sha256: string };
export type MediaFile = ByteFile | DiskFile;

export const sha256 = (b: Uint8Array) => createHash("sha256").update(b)
  .digest("hex");
/** The size of a file in bytes. */
export const sizeOf = (f: MediaFile) => "path" in f ? f.size
  : f.bytes.length;
/** The SHA-256 of a file's bytes. */
export const shaOf = (f: MediaFile) => "path" in f ? f.sha256
  : sha256(f.bytes);

/** The fingerprint of what the client saw: the caption and every file's
 * bytes, in order (never the names alone). */
export function contentFingerprint(caption: string,
  files: readonly MediaFile[]): string {
  const h = createHash("sha256").update(caption);
  for (const f of files) h.update("\0").update(f.contentType).update("\0")
    .update(shaOf(f));
  return h.digest("hex").slice(0, 32);
}

/** Why a file may not go to a platform, or null. */
export function mediaFault(platform: string, f: MediaFile): string | null {
  const l = MEDIA_LIMITS[platform];
  if (!l) return `${platform} takes no media from here`;
  const video = f.contentType.startsWith("video/");
  const ok = video ? l.video : l.image;
  if (!ok.includes(f.contentType)) {
    return `${f.name}: ${f.contentType} is not taken by ${platform}`;
  }
  if (sizeOf(f) === 0) return `${f.name} is empty`;
  const cap = (video ? l.videoMb : l.imageMb) * MB;
  return sizeOf(f) > cap ? `${f.name} is over the ${platform} limit`
    : null;
}

/** Why a post's files do not meet the platform's own need, or null. */
export function mediaNeedFault(platform: string, files:
  readonly MediaFile[]): string | null {
  const need = NEEDS_MEDIA[platform];
  if (!need) return null;
  if (files.length === 0) return `${platform} needs a picture or a video`;
  const video = files.some((f) => f.contentType.startsWith("video/"));
  const image = files.some((f) => f.contentType.startsWith("image/"));
  if (need === "video" && !video) return `${platform} needs a video`;
  return video && image ? "pictures and videos cannot be mixed" : null;
}

/** Why a post's media does not meet its platforms' needs, or null. */
export function postMediaFault(i: { platforms: readonly { platform:
  string }[]; mediaItems?: readonly { type: "image" | "video" }[] }):
  string | null {
  const files = (i.mediaItems ?? []).map((m) => ({ name: m.type,
    contentType: `${m.type}/*`, bytes: new Uint8Array(1) }));
  for (const p of i.platforms) {
    const f = mediaNeedFault(p.platform, files);
    if (f) return f;
  }
  return null;
}

/** A file on disk, its size and hash taken in pieces. */
export async function diskFile(path: string, name: string,
  contentType: string): Promise<DiskFile> {
  const h = createHash("sha256");
  let size = 0;
  for await (const p of createReadStream(path)) {
    h.update(p);
    size += p.length;
  }
  return { name, contentType, path, size, sha256: h.digest("hex") };
}

/** The upload address of one file. Docs: https://docs.zernio.com/v2
 * (`POST /v2/media/uploads`, openapi-v2.yaml `createMediaUpload`, read
 * 2026-12-21): body `{ filename, contentType, size }`; the answer is
 * `201 { id, uploadUrl, url, expiresIn }`: PUT the bytes to
 * `uploadUrl`, use `url` in `mediaItems`. (v1's `/media/presign` is
 * gone.) */
export const presignRequest = (key: string, f: MediaFile): Req =>
  ({ method: "POST", url: `${ZERNIO_API}/media/uploads`, headers: {
    ...auth(key), "content-type": "application/json" },
  body: JSON.stringify({ filename: f.name, contentType: f.contentType,
    size: sizeOf(f) }) });

export type Presigned = { uploadUrl: string; publicUrl: string;
  key: string };

export function readPresign(body: unknown): Presigned | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const s = (v: unknown) => typeof v === "string" && v ? v : null;
  const [uploadUrl, publicUrl, k] = [s(b.uploadUrl), s(b.url), s(b.id)];
  return uploadUrl && publicUrl && k ? { uploadUrl, publicUrl, key: k }
    : null;
}

/** The PUT of the bytes: the same content type, no Authorization. */
export const uploadRequest = (uploadUrl: string, f: MediaFile): Req =>
  ({ method: "PUT", url: uploadUrl, headers: { "content-type":
    f.contentType }, ...("path" in f ? { file: { path: f.path,
    size: f.size } } : { bytes: f.bytes }) });

/** One `mediaItems` entry for an uploaded file. */
export const mediaItem = (publicUrl: string, f: MediaFile, altText?: string) =>
  ({ type: f.contentType.startsWith("video/") ? "video" as const
    : "image" as const, url: publicUrl, ...(altText ? { altText } : {}) });
