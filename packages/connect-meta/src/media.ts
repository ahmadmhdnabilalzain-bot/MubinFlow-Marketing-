// How a file reaches the platform: what kind it is, whether it passes
// the checker (before any upload), its bytes, or a short-lived public
// address where the platform takes only an address.
import {
  marketingLocalFile, marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import type { Ans } from "./graph";

export type FileKind = "image" | "video";
const IMAGE = /\.(jpe?g|png|gif|bmp|tiff?)$/i;
const VIDEO = /\.(mp4|mov)$/i;

/** The kind of a file from its reference's extension. */
export function kindOfFile(ref: string): FileKind | undefined {
  return IMAGE.test(ref) ? "image" : VIDEO.test(ref) ? "video" : undefined;
}

/** Instagram takes JPEG pictures only (the media page). */
export const isJpeg = (ref: string) => /\.jpe?g$/i.test(ref);

/** The most bytes of a file by platform and kind, from the platforms'
 * own pages and the delivery profiles (an Instagram picture 8 MB, an
 * Instagram film 300 MB, a Page picture 10 MB); a Page film has no
 * stated limit, so a wide one is kept. */
const LIMITS = {
  instagram: { image: 8_000_000, video: 300_000_000 },
  facebook: { image: 10_000_000, video: 1_000_000_000 },
} as const;

/** The limit of a kind on a platform, an option over the default. */
export function limitOf(ctx: MetaCtx, platform: "instagram" | "facebook",
  kind: string): number {
  const k = kind === "video" ? "video" : "image";
  return ctx.o.fileLimits?.[platform]?.[k] ?? LIMITS[platform][k];
}

/** A film made a local file, within the platform's limit, and passed by
 * the checker (given the path): never held whole. The caller calls
 * `done` after sending it. */
export async function filmOf(ctx: MetaCtx, client: string,
  platform: "instagram" | "facebook", ref: string):
  Ans<{ path: string; size: number; done: () => void }> {
  if (!ctx.o.files) {
    return marketingRefuse("operation-not-offered", "no file store was "
      + "given, so no file can be sent");
  }
  if (!ctx.o.check) {
    return marketingRefuse("operation-not-offered", "no file checker was "
      + "given, so no file can be sent");
  }
  const f = await marketingLocalFile(ctx.o.files, client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const max = limitOf(ctx, platform, "video");
  const c = f.size > max ? null : await ctx.o.check({ client, platform,
    kind: "video", file: ref, path: f.path });
  const why = f.size > max ? `the file ${ref} is ${f.size} bytes; `
    + `${platform} takes at most ${max} for this kind`
    : c && !c.ok ? `the file ${ref} fails its profile: `
      + c.differences.join("; ") : null;
  if (why) {
    f.done();
    return marketingRefuse("invalid-input", why);
  }
  return marketingOk(f);
}

/** The bytes of a file, after the checker has passed it. */
export async function bytesOf(ctx: MetaCtx, client: string,
  platform: "instagram" | "facebook", kind: string, ref: string):
  Ans<{ bytes: Uint8Array }> {
  if (!ctx.o.files) {
    return marketingRefuse("operation-not-offered", "no file store was "
      + "given, so no file can be sent");
  }
  if (!ctx.o.check) {
    return marketingRefuse("operation-not-offered", "no file checker was "
      + "given, so no file can be sent");
  }
  const f = await ctx.o.files.read(client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const max = limitOf(ctx, platform, kind);
  if (f.bytes.length > max) return marketingRefuse("invalid-input",
    `the file ${ref} is ${f.bytes.length} bytes; ${platform} takes at `
    + `most ${max} for this kind`);
  const c = await ctx.o.check({ client, platform, kind, file: ref,
    bytes: f.bytes });
  if (!c.ok) return marketingRefuse("invalid-input", `the file ${ref} `
    + `fails its profile: ${c.differences.join("; ")}`);
  return marketingOk({ bytes: f.bytes });
}

/** A short-lived public address for a file the platform fetches
 * itself; the file is checked first. */
export async function addressOf(ctx: MetaCtx, client: string,
  platform: "instagram" | "facebook", kind: string, ref: string):
  Ans<{ url: string }> {
  const b = await bytesOf(ctx, client, platform, kind, ref);
  if (!b.ok) return b;
  const a = await ctx.o.files!.publicAddress(client, ref,
    ctx.o.addressTtlSeconds ?? 3600);
  if (!a.ok) return marketingRefuse("invalid-input", "the host gave no "
    + `address for ${ref}: ${a.message}`);
  return marketingOk({ url: a.url });
}

/** A multipart/form-data body: text fields, then one file. */
export function multipart(fields: Record<string, string>, file: {
  name: string; filename: string; data: Uint8Array; type: string;
}): { data: Uint8Array; type: string } {
  const edge = `----meta${Math.random().toString(36).slice(2)}`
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

/** The time limit of an upload. */
export const upTime = (ctx: MetaCtx) => ctx.o.uploadTimeoutMs ?? 600_000;
