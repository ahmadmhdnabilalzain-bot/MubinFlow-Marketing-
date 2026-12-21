// How a file reaches the platform: what kind it is, whether it passes
// the checker (before any request), and its bytes. A film goes up as
// bytes in one resumable upload; a cover goes up as bytes too.
import {
  marketingLocalFile, marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { Ans } from "./call";
import type { YtCtx } from "./ctx";

export type FileKind = "video" | "image";
const IMAGE = /\.(jpe?g|png)$/i;
const VIDEO = /\.(mp4|mov)$/i;
const DEFAULT_MAX = 2_000_000_000;
/** thumbnails.set: 4 bytes to 50 MiB (the page). */
const THUMB = { min: 4, max: 50 * 1024 * 1024 };

/** The kind of a file from its reference's extension. */
export const kindOfFile = (ref: string): FileKind | undefined =>
  IMAGE.test(ref) ? "image" : VIDEO.test(ref) ? "video" : undefined;

/** The media type sent with a file. */
export const typeOf = (ref: string): string =>
  /\.png$/i.test(ref) ? "image/png" : /\.jpe?g$/i.test(ref)
    ? "image/jpeg" : /\.mov$/i.test(ref) ? "video/quicktime"
      : "video/mp4";

/** A film made a local file, within the size this connector sends and
 * passed by the checker (given the path): never held whole. The caller
 * calls `done` when it has sent it. */
export async function filmOf(ctx: YtCtx, client: string, profile: string,
  ref: string): Ans<{ path: string; size: number; done: () => void }> {
  if (!ctx.o.files) return marketingRefuse("operation-not-offered",
    "no file store was given, so no file can be sent");
  if (kindOfFile(ref) !== "video") return marketingRefuse("invalid-input",
    `${ref} is not a film (mp4 or mov)`);
  const f = await marketingLocalFile(ctx.o.files, client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const cap = ctx.o.maxUploadBytes ?? DEFAULT_MAX;
  const bad = f.size > cap || f.size < 1 ? `the file ${ref} is ${f.size} `
    + `bytes, outside what this connector sends (1 to ${cap})` : null;
  const c = bad || !ctx.o.check ? null : await ctx.o.check({ client,
    platform: "youtube", kind: "video", profile, file: ref, path: f.path });
  const why = bad ?? (c && !c.ok ? `the file ${ref} fails its profile: `
    + c.differences.join("; ") : null);
  if (why) {
    f.done();
    return marketingRefuse("invalid-input", why);
  }
  return marketingOk(f);
}

/** The bytes of a file, after the checker has passed it. */
export async function bytesOf(ctx: YtCtx, client: string, profile: string,
  kind: FileKind, ref: string): Ans<{ bytes: Uint8Array }> {
  if (!ctx.o.files) return marketingRefuse("operation-not-offered",
    "no file store was given, so no file can be sent");
  if (kindOfFile(ref) !== kind) return marketingRefuse("invalid-input",
    `${ref} is not a ${kind === "video" ? "film (mp4 or mov)"
      : "picture (jpg or png)"}`);
  const f = await ctx.o.files.read(client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const cap = kind === "video" ? ctx.o.maxUploadBytes ?? DEFAULT_MAX
    : THUMB.max;
  if (f.bytes.length > cap || (kind === "image"
    && f.bytes.length < THUMB.min)) return marketingRefuse(
    "invalid-input", `the file ${ref} is ${f.bytes.length} bytes, outside `
    + `what this connector sends (${kind === "image" ? THUMB.min
      : 1} to ${cap})`);
  if (ctx.o.check) {
    const c = await ctx.o.check({ client, platform: "youtube", kind,
      profile, file: ref, bytes: f.bytes });
    if (!c.ok) return marketingRefuse("invalid-input", `the file ${ref} `
      + `fails its profile: ${c.differences.join("; ")}`);
  }
  return marketingOk({ bytes: f.bytes });
}
