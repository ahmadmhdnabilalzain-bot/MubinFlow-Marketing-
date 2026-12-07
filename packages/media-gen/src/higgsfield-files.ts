// Reference pictures for Higgsfield: its inputs are public HTTPS
// addresses, so each picture is uploaded first by a presigned address
// (https://docs.higgsfield.ai/docs/concepts/file-uploads.md, read on
// 2026-12-06). The Higgsfield key goes to api.higgsfield.ai only,
// never to the storage address; an upload is not a paid call.
import { errorWords, keyRefused, providerWords } from "./answer";
import type { CallContext, Failure } from "./types";

/** The kind of file the bytes are, by their first bytes. */
export function hfFileType(b: Uint8Array): string {
  const s = (i: number, t: string) =>
    t.split("").every((ch, k) => b[i + k] === ch.charCodeAt(0));
  if (b[0] === 0x89 && s(1, "PNG")) return "png";
  if (b[0] === 0xff && b[1] === 0xd8) return "jpg";
  if (s(0, "RIFF") && s(8, "WEBP")) return "webp";
  if (s(4, "ftyp")) return "mp4";
  return "bin";
}

const json = (b: Uint8Array): Record<string, any> | null => {
  try { return JSON.parse(new TextDecoder().decode(b)); } catch {
    return null;
  }
};

/** Uploads one reference; the public address, or a refusal. */
export async function hfUpload(c: CallContext, api: string,
  ref: { mime: string; data: string }, n: number):
Promise<string | Failure> {
  const word = `higgsfield: reference ${n + 1}`;
  let a;
  try {
    a = await c.http({ method: "POST", url: `${api}/files/generate-upload-url`,
      headers: { "content-type": "application/json",
        authorization: `Key ${c.key}` },
      body: JSON.stringify({ content_type: ref.mime }) });
  } catch { return providerWords(`${word} was not uploaded: no answer`); }
  if (a.status === 401) return keyRefused("higgsfield", "");
  const j = json(a.body);
  const ok = a.status === 200 && j?.upload_url && j.public_url;
  if (!ok || !String(j.upload_url).startsWith("https://")) {
    return providerWords(`${word}: ${errorWords(a, c.key)}`);
  }
  try {
    const put = await c.http({ method: "PUT", url: j.upload_url,
      headers: { ...(j.upload_headers ?? {}) },
      bytes: new Uint8Array(Buffer.from(ref.data, "base64")) });
    if (put.status < 200 || put.status > 299) return providerWords(
      `${word} was not stored: HTTP ${put.status}`);
  } catch { return providerWords(`${word} was not uploaded: no answer`); }
  return String(j.public_url);
}
