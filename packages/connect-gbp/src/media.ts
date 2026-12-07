// How a file reaches Google: whether it passes the checker (before any
// address is made), then a short-lived public address Google fetches
// itself. The pages read take a photo or a film for a post or the
// gallery by `sourceUrl`; bytes are not sent (see the README).
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans } from "./call";
import { PLATFORM, type GbpCtx } from "./ctx";

export type FileKind = "image" | "video";
const IMAGE = /\.(jpe?g|png)$/i;
const VIDEO = /\.mp4$/i;

/** The kind of a file from its reference's extension. */
export function kindOfFile(ref: string): FileKind | undefined {
  return IMAGE.test(ref) ? "image" : VIDEO.test(ref) ? "video"
    : undefined;
}

/** A public address for a file Google fetches itself; the file is
 * read and checked first, and a file that fails is refused. */
export async function addressOf(ctx: GbpCtx, client: string,
  kind: FileKind, ref: string): Ans<{ url: string }> {
  if (!ctx.o.files) return marketingRefuse("operation-not-offered", "no "
    + "file store was given, so no file can be sent");
  if (!ctx.o.check) return marketingRefuse("operation-not-offered", "no "
    + "file checker was given, so no file can be sent");
  const f = await ctx.o.files.read(client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const c = await ctx.o.check({ client, platform: PLATFORM, kind,
    file: ref, bytes: f.bytes });
  if (!c.ok) return marketingRefuse("invalid-input", `the file ${ref} `
    + `fails its profile: ${c.differences.join("; ")}`);
  const a = await ctx.o.files.publicAddress(client, ref,
    ctx.o.addressTtlSeconds ?? 3600);
  if (!a.ok) return marketingRefuse("invalid-input", "the host gave no "
    + `address for ${ref}: ${a.message}`);
  return marketingOk({ url: a.url });
}
