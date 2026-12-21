// How a file reaches TikTok: whether it passes the checker (before
// any request), its bytes, or a short-lived public address for a file
// TikTok pulls itself (the address must lie under a domain or prefix
// the app has verified: an owner's step), and the chunks of an upload.
import {
  marketingLocalFile, marketingOk, marketingReadRange, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { TtCtx } from "./ctx";

export type Kind = "video" | "image";
const PROFILE = { video: "tiktok.short-film", image: "tiktok.photo" };

/** A film made a local file and passed by the checker (which is given
 * the path): it is never held whole. The caller calls `done` after. */
export async function filmOf(ctx: TtCtx, client: string, ref: string):
  Ans<{ path: string; size: number; done: () => void }> {
  if (!ctx.o.files || !ctx.o.check) {
    return marketingRefuse("operation-not-offered", "no file store or "
      + "checker was given, so no file can be sent");
  }
  const f = await marketingLocalFile(ctx.o.files, client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const c = await ctx.o.check({ client, platform: "tiktok", kind: "video",
    profile: PROFILE.video, file: ref, path: f.path });
  if (!c.ok) {
    f.done();
    return marketingRefuse("invalid-input", `the file ${ref} `
      + `fails its profile: ${c.differences.join("; ")}`);
  }
  return marketingOk(f);
}

/** The bytes of a file, after the checker has passed it. */
export async function bytesOf(ctx: TtCtx, client: string, kind: Kind,
  ref: string): Ans<{ bytes: Uint8Array }> {
  if (!ctx.o.files) {
    return marketingRefuse("operation-not-offered", "no file store was "
      + "given, so no file can be sent");
  }
  if (!ctx.o.check) {
    return marketingRefuse("operation-not-offered", "no file checker "
      + "was given, so no file can be sent");
  }
  const f = await ctx.o.files.read(client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const c = await ctx.o.check({ client, platform: "tiktok", kind,
    profile: PROFILE[kind], file: ref, bytes: f.bytes });
  if (!c.ok) return marketingRefuse("invalid-input", `the file ${ref} `
    + `fails its profile: ${c.differences.join("; ")}`);
  return marketingOk({ bytes: f.bytes });
}

/** A short-lived public address for a file TikTok pulls; the file is
 * checked first. The page needs https, no redirect and a verified
 * domain: the address is refused if it is not https. */
export async function addressOf(ctx: TtCtx, client: string, kind: Kind,
  ref: string): Ans<{ url: string }> {
  const b = await bytesOf(ctx, client, kind, ref);
  if (!b.ok) return b;
  const a = await ctx.o.files!.publicAddress(client, ref,
    ctx.o.addressTtlSeconds ?? 3600);
  if (!a.ok) return marketingRefuse("invalid-input", "the host gave no "
    + `address for ${ref}: ${a.message}`);
  if (!/^https:\/\/[^\s]{1,1000}$/.test(a.url)) {
    return marketingRefuse("invalid-input", "TikTok pulls only from an "
      + "https address");
  }
  return marketingOk({ url: a.url });
}

/** Chunk plan from the media page: a file up to 64 MB goes whole
 * (under 5 MB it must); a larger one goes in chunks of `chunk` bytes
 * (5 to 64 MB), the last taking the rest (up to 128 MB), at most 1000
 * chunks. `count` is the file's size divided by the chunk, rounded
 * down. */
export function chunkPlan(size: number, chunk: number):
  { chunk: number; count: number } | string {
  if (size <= 64_000_000) return { chunk: size, count: 1 };
  if (chunk < 5_000_000 || chunk > 64_000_000) return "chunk size";
  const count = Math.floor(size / chunk);
  const last = size - chunk * (count - 1);
  if (count > 1000 || last > 128_000_000) return "file too large for "
    + "TikTok's chunk rules";
  return { chunk, count };
}

/** The bytes of chunk `i` and its range header, read from the file on
 * disk: one chunk is held at a time, never the film. */
export async function chunkOf(film: { path: string; size: number },
  p: { chunk: number; count: number }, i: number) {
  const from = i * p.chunk;
  const to = i === p.count - 1 ? film.size : from + p.chunk;
  return { data: await marketingReadRange(film.path, from, to), range:
    `bytes ${from}-${to - 1}/${film.size}` };
}

export const mimeOf = (ref: string) => /\.mov$/i.test(ref)
  ? "video/quicktime" : /\.webm$/i.test(ref) ? "video/webm"
    : "video/mp4";
