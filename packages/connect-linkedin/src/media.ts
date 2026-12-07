// How a file reaches LinkedIn: what kind it is, whether it passes the
// checker (before any upload) and its bytes.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { LiCtx } from "./ctx";

export type FileKind = "image" | "video" | "document";
const IMAGE = /\.(jpe?g|png|gif)$/i;
const VIDEO = /\.mp4$/i;
const DOC = /\.(pdf|pptx?|docx?)$/i;

/** The kind of a file from its reference's extension. */
export function kindOfFile(ref: string): FileKind | undefined {
  return IMAGE.test(ref) ? "image" : VIDEO.test(ref) ? "video"
    : DOC.test(ref) ? "document" : undefined;
}

/** The bytes of a file, after the checker has passed it. With no
 * checker or no file store, nothing is sent. */
export async function bytesOf(ctx: LiCtx, client: string, kind: FileKind,
  ref: string): Ans<{ bytes: Uint8Array }> {
  if (!ctx.o.files || !ctx.o.check) {
    return marketingRefuse("operation-not-offered", "no file store or "
      + "checker was given, so no file can be sent");
  }
  const f = await ctx.o.files.read(client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const c = await ctx.o.check({ client, platform: "linkedin", kind,
    file: ref, bytes: f.bytes });
  if (!c.ok) return marketingRefuse("invalid-input", `the file ${ref} `
    + `fails its profile: ${c.differences.join("; ")}`);
  return marketingOk({ bytes: f.bytes });
}

/** A multipart/form-data body: text fields, then one file. */
export function multipart(fields: Record<string, string>, file: {
  name: string; filename: string; data: Uint8Array; type: string;
}): { data: Uint8Array; type: string } {
  const edge = `----li${Math.random().toString(36).slice(2)}`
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
