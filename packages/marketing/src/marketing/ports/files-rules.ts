// The rules every Files adapter shares: what a refusal says, which
// types a client's upload may be, how the type is told from the first
// bytes of the file, and the name a file has while it is on its way.
import { marketingFileLimit } from "./files";

/** The first bytes a type is told from. */
export const MARKETING_SNIFF_BYTES = 16;

/** The types a client may send as media: the name's ending, and what
 * the first bytes of the file must say. */
const KINDS: Readonly<Record<string, string>> = {
  mp4: "iso", m4v: "iso", mov: "iso", m4a: "iso", webm: "mkv", mkv: "mkv",
  avi: "avi", wav: "wav", mp3: "mp3", png: "png", jpg: "jpg", jpeg: "jpg",
  gif: "gif", webp: "webp",
};
const MODEL_KINDS: Readonly<Record<string, string>> = {
  glb: "glb", gltf: "json",
};

const at = (b: Uint8Array, i: number, s: string) =>
  [...s].every((c, k) => b[i + k] === c.charCodeAt(0));

/** What the first bytes say a file is, or null. */
export function marketingSniff(b: Uint8Array): string | null {
  if (at(b, 4, "ftyp")) return "iso";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) {
    return "mkv";
  }
  if (at(b, 0, "RIFF") && at(b, 8, "AVI ")) return "avi";
  if (at(b, 0, "RIFF") && at(b, 8, "WAVE")) return "wav";
  if (at(b, 0, "RIFF") && at(b, 8, "WEBP")) return "webp";
  if (at(b, 1, "PNG")) return "png";
  if (b[0] === 0xff && b[1] === 0xd8) return "jpg";
  if (at(b, 0, "GIF8")) return "gif";
  if (at(b, 0, "ID3") || (b[0] === 0xff && ((b[1] ?? 0) & 0xe0) === 0xe0)) {
    return "mp3";
  }
  if (at(b, 0, "glTF")) return "glb";
  return b[0] === 0x7b ? "json" : null;
}

/** A size in words: "512.0 MB", "1.5 GB". */
export function marketingSizeWords(n: number): string {
  const MB = 1024 * 1024;
  return n >= 1024 * MB ? `${(n / 1024 / MB).toFixed(1)} GB`
    : `${(n / MB).toFixed(1)} MB`;
}

/** Why a file of this size is too large, in words. */
export function marketingTooLarge(purpose: string, size: number): string {
  return `the file is ${marketingSizeWords(size)}; a ${purpose} file may `
    + `be at most ${marketingSizeWords(marketingFileLimit(purpose))}`;
}

/** The types a client's upload of this purpose may be. */
export function marketingUploadTypes(purpose: string):
Readonly<Record<string, string>> | null {
  return purpose === "media" ? KINDS : purpose === "model" ? MODEL_KINDS
    : null;
}

/** Why an upload's name is not taken, in words, or null. */
export function marketingNameWhy(purpose: string, name: string):
string | null {
  const types = marketingUploadTypes(purpose);
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (!types) return `a ${purpose} file is not sent this way`;
  return Object.hasOwn(types, ext) ? null
    : `"${ext}" is not a type we take for ${purpose}; send one of `
      + Object.keys(types).join(", ");
}

/** Why the bytes that arrived are not the type the name says, or null. */
export function marketingTypeWhy(purpose: string, ext: string,
  head: Uint8Array): string | null {
  const types = marketingUploadTypes(purpose);
  const want = types && Object.hasOwn(types, ext) ? types[ext] : undefined;
  if (!want) return `"${ext}" is not a type we take for ${purpose}`;
  const got = marketingSniff(head);
  return got === want ? null : `the file says it is ${ext} but its `
    + `contents are ${got ?? "not a type we know"}; send the original file`;
}

/** The name a file has while it is on its way to storage: nothing
 * reads it as a kept file until `finishUpload` has checked it. */
export function marketingPendingRef(client: string, purpose: string,
  ext: string, token: string): string {
  return `${client}/pending/${purpose}.${token}.${ext}`;
}

/** Takes a pending name apart, or null for any other name. */
export function marketingPendingParse(client: string, ref: string):
{ purpose: string; ext: string } | null {
  const m = /^([a-z0-9-]+)\/pending\/([a-z-]+)\.[0-9a-f]{24}\.([a-z0-9]{1,8})$/
    .exec(ref);
  return m && m[1] === client ? { purpose: m[2]!, ext: m[3]! } : null;
}

/** A stream of the pieces of one block of bytes, 1 MiB at most each. */
export async function* marketingPieces(b: Uint8Array, piece = 1 << 20) {
  for (let at = 0; at < b.length; at += piece) {
    yield b.subarray(at, Math.min(b.length, at + piece));
  }
}
