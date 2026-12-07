// How a file reaches Snapchat, from the Profile Asset Management page
// (read 2026-12-07): the file is checked, encrypted with a key made
// for it (AES-256-CBC, as the page's own openssl line), a media
// container is made (its key and iv sent base64), the file goes up in
// parts of at most 32 MiB, and the upload is finalised. A media
// container lives 24 hours. The key and iv are kept out of every
// message and are never stored.
import {
  createCipheriv, randomBytes,
} from "node:crypto";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import {
  biz, isUuid, send, type Ans, type Who,
} from "./api";
import { BUSINESS, type SnapCtx } from "./ctx";

export const PART_BYTES = 32 * 1024 * 1024;
/** Part numbers run from 1 to 35 (the page). */
export const MAX_PARTS = 35;
const PATH = new RegExp("^/[a-z]{2}/v1/public_profiles/([0-9a-f-]{36})"
  + "/media/([0-9a-f-]{36})/multipart-upload$");

/** The bytes of a file, after the checker has passed it. */
export async function bytesOf(ctx: SnapCtx, client: string, kind: string,
  ref: string): Ans<{ bytes: Uint8Array }> {
  if (!ctx.o.files || !ctx.o.check) {
    return marketingRefuse("operation-not-offered", "a file store and a "
      + "checker were not both given, so no file can be sent");
  }
  const f = await ctx.o.files.read(client, ref);
  if (!f.ok) return marketingRefuse("invalid-input",
    `the file ${ref} could not be read: ${f.message}`);
  const c = await ctx.o.check({ client, platform: "snapchat", kind,
    file: ref, bytes: f.bytes });
  if (!c.ok) return marketingRefuse("invalid-input", `the file ${ref} `
    + `fails its profile: ${c.differences.join("; ")}`);
  return marketingOk({ bytes: f.bytes });
}

/** AES-256-CBC with a fresh key and iv; both base64, as the page asks. */
export function encrypt(bytes: Uint8Array) {
  const key = randomBytes(32), iv = randomBytes(16);
  const c = createCipheriv("aes-256-cbc", key, iv);
  const data = Buffer.concat([c.update(bytes), c.final()]);
  return { data: new Uint8Array(data), key: key.toString("base64"),
    iv: iv.toString("base64") };
}

/** A multipart/form-data body: text fields, then a file if given. */
export function multipart(fields: Record<string, string>, file?: {
  name: string; filename: string; data: Uint8Array;
}): { data: Uint8Array; type: string } {
  const edge = `----snap${randomBytes(12).toString("hex")}`;
  const te = new TextEncoder();
  const parts: Uint8Array[] = Object.entries(fields).map(([k, v]) =>
    te.encode(`--${edge}\r\nContent-Disposition: form-data; `
      + `name="${k}"\r\n\r\n${v}\r\n`));
  if (file) {
    parts.push(te.encode(`--${edge}\r\nContent-Disposition: form-data; `
      + `name="${file.name}"; filename="${file.filename}"\r\n`
      + "Content-Type: application/octet-stream\r\n\r\n"), file.data,
    te.encode("\r\n"));
  }
  parts.push(te.encode(`--${edge}--\r\n`));
  return { data: Uint8Array.from(Buffer.concat(parts)),
    type: `multipart/form-data; boundary=${edge}` };
}

/** The upload address Snapchat gave, if it is the one for this media. */
function pathOf(v: unknown, profile: string, media: string) {
  const m = typeof v === "string" ? PATH.exec(v) : null;
  return m && m[1] === profile && m[2] === media
    ? `${BUSINESS}${v as string}` : undefined;
}

async function parts(ctx: SnapCtx, w: Who, token: string, url: string,
  data: Uint8Array, secrets: string[]): Ans<object> {
  const n = Math.ceil(data.length / PART_BYTES);
  if (n < 1 || n > MAX_PARTS) return marketingRefuse("invalid-input",
    `the file needs ${n} parts; Snapchat takes 1 to ${MAX_PARTS}`);
  for (let i = 0; i < n; i++) {
    const body = multipart({ action: "ADD", part_number: String(i + 1) },
      { name: "file", filename: `part${i + 1}`,
        data: data.subarray(i * PART_BYTES, (i + 1) * PART_BYTES) });
    const r = await send(ctx, w, token, { method: "POST", url,
      bytes: body }, secrets);
    if (!r.ok) return r;
  }
  return marketingOk();
}

/** Creates the container, uploads and finalises; gives the media id. */
export async function upload(ctx: SnapCtx, w: Who, token: string,
  profile: string, kind: "image" | "video", name: string,
  bytes: Uint8Array): Ans<{ mediaId: string }> {
  const e = encrypt(bytes);
  const secrets = [e.key, e.iv];
  const made = await send(ctx, w, token, { method: "POST",
    url: biz(["v1", "public_profiles", profile, "media"]),
    json: { type: kind.toUpperCase(), name, key: e.key, iv: e.iv } },
  secrets);
  if (!made.ok) return made;
  const id = made.json.media_id;
  const add = pathOf(made.json.add_path, profile, String(id));
  const fin = pathOf(made.json.finalize_path, profile, String(id));
  if (!isUuid(id) || !add || !fin) return marketingRefuse(
    "platform-error", "Snapchat gave no usable media id or upload path");
  const up = await parts(ctx, w, token, add, e.data, secrets);
  if (!up.ok) return up;
  const done = await send(ctx, w, token, { method: "POST", url: fin,
    bytes: multipart({ action: "FINALIZE" }) }, secrets);
  return done.ok ? marketingOk({ mediaId: id }) : done;
}
