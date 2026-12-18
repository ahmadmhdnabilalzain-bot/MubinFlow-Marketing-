// Reference media for a fal call, from local bytes (LEDGER 4pd): a
// picture, a sound, a film or a PDF becomes a data address inside the
// request. PROVEN with no charge on 2026-12-18 (lab/w-gen-models/
// upload-proof.md): the queue accepts a data address in a url field,
// and fal's storage upload (rest.alpha.fal.ai) is not reachable with
// the key this host holds. So the data address is the one path. The
// size caps are ours, not fal's: fal states none for a data address.
// Every upload is listed on the job record by label, type, size and
// hash; never by file name (a name can hold a client's).
import { createHash } from "node:crypto";
import { refuse } from "./answer";
import { FAL_ENDPOINTS } from "./fal-ops";
import type { Failure } from "./types";

export type UploadKind = "image" | "audio" | "video" | "pdf";
/** What the job record keeps of one upload. */
export type UploadRecord = { field: string; label: string; kind: UploadKind;
  mime: string; bytes: number; sha256: string };
export type Upload = UploadRecord & { uri: string };

/** Our caps, in bytes, per file and for one call. */
export const UPLOAD_CAPS = { image: 14e6, audio: 25e6, video: 100e6,
  pdf: 25e6, total: 120e6 } as const;

const at = (b: Uint8Array, i: number, s: string) => [...s].every(
  (c, k) => b[i + k] === c.charCodeAt(0));

/** The type of a file from its first bytes, or undefined. */
export function sniff(b: Uint8Array): { mime: string; kind: UploadKind }
| undefined {
  const is = (mime: string, kind: UploadKind) => ({ mime, kind });
  if (b[0] === 0x89 && at(b, 1, "PNG")) return is("image/png", "image");
  if (b[0] === 0xff && b[1] === 0xd8) return is("image/jpeg", "image");
  if (at(b, 0, "RIFF") && at(b, 8, "WEBP")) return is("image/webp", "image");
  if (at(b, 0, "GIF8")) return is("image/gif", "image");
  if (at(b, 0, "%PDF")) return is("application/pdf", "pdf");
  if (at(b, 0, "RIFF") && at(b, 8, "WAVE")) return is("audio/wav", "audio");
  if (at(b, 0, "ID3") || (b[0] === 0xff && ((b[1] ?? 0) & 0xe0) === 0xe0
    && ((b[1] ?? 0) & 0x06) !== 0)) return is("audio/mpeg", "audio");
  if (at(b, 0, "OggS")) return is("audio/ogg", "audio");
  if (at(b, 0, "fLaC")) return is("audio/flac", "audio");
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) {
    return is("video/webm", "video");
  }
  if (at(b, 4, "ftyp")) {
    if (at(b, 8, "M4A ")) return is("audio/mp4", "audio");
    return at(b, 8, "qt  ") ? is("video/quicktime", "video")
      : is("video/mp4", "video");
  }
  return undefined;
}

/** The kind a url field takes, from its name; undefined: any. */
const wants = (field: string): UploadKind | undefined =>
  /audio/.test(field) ? "audio" : /video/.test(field) ? "video"
    : /pdf/.test(field) ? "pdf" : /image|mask|frame/.test(field) ? "image"
      : undefined;

/** An upload of bytes for a field, or the reason it is refused. */
export function makeUpload(field: string, label: string,
  data: Uint8Array): Upload | Failure {
  const t = sniff(data);
  if (!t) return refuse(`${label}: the file is none of the types fal `
    + "takes (picture, sound, film, pdf)");
  const want = wants(field);
  if (want && want !== t.kind) return refuse(`${label}: ${field} takes `
    + `a ${want}, this file is a ${t.kind}`);
  if (data.length > UPLOAD_CAPS[t.kind]) return refuse(`${label}: a ${
    t.kind} is at most ${UPLOAD_CAPS[t.kind] / 1e6} MB, this one is ${
    (data.length / 1e6).toFixed(1)} MB`);
  if (field.includes("mask") && t.mime !== "image/png") return refuse(
    `${label}: a mask is a png with an alpha channel`);
  return { field, label, kind: t.kind, mime: t.mime, bytes: data.length,
    sha256: createHash("sha256").update(data).digest("hex"),
    uri: `data:${t.mime};base64,${Buffer.from(data).toString("base64")}` };
}

/** The input with the uploads put in: a list field gains the file, a
 * single field is set (twice into one is refused; an empty text is the
 * placeholder a typed input holds for it). Refuses a field the
 * endpoint lacks and calls that pass the total cap. */
export function applyUploads(endpoint: string, input: Record<string, unknown>,
  uploads: readonly Upload[]): Record<string, unknown> | Failure {
  const ep = FAL_ENDPOINTS[endpoint];
  if (!ep) return refuse(`"${endpoint}" is not an allowed endpoint`);
  const out: Record<string, unknown> = { ...input };
  let total = 0;
  for (const u of uploads) {
    const p = ep.params[u.field];
    if (!p) return refuse(`${endpoint} has no field ${u.field}`);
    total += u.bytes;
    if (p.t === "array") {
      out[u.field] = [...(Array.isArray(out[u.field]) ? out[u.field] as
        string[] : []), u.uri];
    } else if (out[u.field] !== undefined && out[u.field] !== "") {
      return refuse(`${u.field} takes `
        + "one file; it is set twice");
    } else out[u.field] = u.uri;
  }
  if (total > UPLOAD_CAPS.total) return refuse(`the files of one call are `
    + `at most ${UPLOAD_CAPS.total / 1e6} MB, these are ${
    (total / 1e6).toFixed(1)} MB`);
  return out;
}

/** What the job record keeps: no address, no name. */
export const uploadRecords = (u: readonly Upload[]): UploadRecord[] =>
  u.map(({ uri: _uri, ...rest }) => rest);
