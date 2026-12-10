// How a file reaches Pinterest, from the guide and the media pages
// (read 2026-12-10): a picture travels inside the create-Pin call as
// base64; a video is registered (`POST /v5/media`), sent to the bucket
// Pinterest names (no Authorization, 204 on success), then looked at
// (`GET /v5/media/{id}`) until its status says it succeeded.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { send, isId, type Ans, type Who } from "./call";
import type { PinCtx } from "./ctx";

const bad = (m: string) => marketingRefuse("invalid-input", m);
const unsafe = (what: string) => marketingRefuse("platform-error",
  `Pinterest's answer carried ${what} that is not safe to use`);

/** The bytes of a file, after the checker has passed it. With no
 * checker the file is refused: nothing unchecked is sent. */
export async function bytesOf(ctx: PinCtx, client: string,
  kind: "image" | "video", ref: string): Ans<{ bytes: Uint8Array }> {
  if (!ctx.o.files) return marketingRefuse("operation-not-offered",
    "no file store was given, so no file can be sent");
  if (!ctx.o.check) return marketingRefuse("operation-not-offered",
    "no file checker was given, so no file is sent unchecked");
  const f = await ctx.o.files.read(client, ref);
  if (!f.ok) return bad(`the file ${ref} could not be read: ${f.message}`);
  const c = await ctx.o.check({ client, platform: "pinterest", kind,
    file: ref, bytes: f.bytes });
  return c.ok ? marketingOk({ bytes: f.bytes })
    : bad(`the file ${ref} fails its profile: ${c.differences.join("; ")}`);
}

/** A multipart/form-data body: text fields, then one file. */
function multipart(fields: Record<string, string>, data: Uint8Array):
  { data: Uint8Array; type: string } {
  const edge = `----p${Math.random().toString(36).slice(2)}`
    + Date.now().toString(36);
  const te = new TextEncoder();
  const parts: Uint8Array[] = Object.entries(fields).map(([k, v]) =>
    te.encode(`--${edge}\r\nContent-Disposition: form-data; `
      + `name="${k}"\r\n\r\n${v}\r\n`));
  parts.push(te.encode(`--${edge}\r\nContent-Disposition: form-data; `
    + `name="file"; filename="file"\r\n`
    + "Content-Type: application/octet-stream\r\n\r\n"), data,
  te.encode(`\r\n--${edge}--\r\n`));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return { data: out, type: `multipart/form-data; boundary=${edge}` };
}

/** The bucket address is Pinterest's answer: it is used only if it is
 * https on an amazonaws.com host, and its fields are plain pairs. */
function target(j: Record<string, any>): { url: string;
  fields: Record<string, string> } | undefined {
  try {
    const u = new URL(String(j.upload_url));
    const f = j.upload_parameters as Record<string, unknown>;
    const ok = u.protocol === "https:" && u.hostname.endsWith(
      ".amazonaws.com") && f && Object.entries(f).every(([k, v]) =>
      /^[A-Za-z0-9._-]{1,64}$/.test(k) && typeof v === "string"
      && v.length <= 4000);
    return ok ? { url: u.href, fields: f as Record<string, string> }
      : undefined;
  } catch { return undefined; }
}

async function looked(ctx: PinCtx, w: Who, token: string, id: string):
  Ans<object> {
  const sleep = ctx.o.sleep ?? ((ms) => new Promise((r) =>
    setTimeout(r, ms)));
  const { max, everyMs } = ctx.o.polls ?? { max: 6, everyMs: 5000 };
  for (let n = 0; n < max; n++) {
    const r = await send(ctx, w, token, { method: "GET",
      path: `media/${id}` });
    if (!r.ok) return r;
    if (r.json.status === "succeeded") return marketingOk();
    if (r.json.status === "failed") return marketingRefuse(
      "platform-error", "Pinterest said: the video failed processing");
    await sleep(everyMs);
  }
  return marketingRefuse("platform-error", "the video was still "
    + "processing after the looks allowed; repeat with the key");
}

/** Registers, sends and waits for a checked video; returns its id.
 * `steps` lets a repeat skip what was done. */
export async function uploadVideo(ctx: PinCtx, w: Who, token: string,
  data: Uint8Array, steps: { get(n: string): string | undefined;
    set(n: string, v: string): Promise<void> }): Ans<{ id: string }> {
  let id = steps.get("media");
  if (!id) {
    const s = await send(ctx, w, token, { method: "POST", path: "media",
      json: { media_type: "video" } });
    if (!s.ok) return s;
    if (!isId(s.json.media_id)) return unsafe("an identifier");
    const t = target(s.json);
    if (!t) return unsafe("an upload address");
    const up = await send(ctx, w, "", { method: "POST", path: "",
      url: t.url, bytes: multipart(t.fields, data) });
    if (!up.ok) return up;
    id = s.json.media_id;
    await steps.set("media", id);
  }
  const done = await looked(ctx, w, token, id);
  return done.ok ? marketingOk({ id }) : done;
}
