// Joins the parts of one long speech into one file without clicks. No
// provider call: this is our own code, written from the formats'
// public layouts (RIFF/WAVE, MPEG audio frame headers, ID3v2).
// ElevenLabs' `pcm_*` is taken as 16-bit little-endian mono, the same
// layout its pages name for `pcm_s16le_16`; a part whose size is odd
// is refused. Joining is by format: pcm and wav get a short fade out
// and in at each seam (no sample is lost, no step in the wave, so no
// click); mp3 parts are cut at frame edges, the tag and the Xing or
// Info header of every part after the first removed, and run together
// (same rate and bit rate through one request, so frames agree).
// Opus, mu-law and a-law parts are not joined here: refused.
import { refuse } from "./answer";
import type { Chosen } from "./eleven-formats";
import type { Failure } from "./types";

const u32 = (b: Uint8Array, at: number) => b[at]! | b[at + 1]! << 8
  | b[at + 2]! << 16 | b[at + 3]! * 2 ** 24;
const tag = (b: Uint8Array, at: number) =>
  String.fromCharCode(b[at]!, b[at + 1]!, b[at + 2]!, b[at + 3]!);

/** The sample bytes of a wav file, or null if it is not 16-bit pcm. */
export function wavData(b: Uint8Array): Uint8Array | null {
  if (b.length < 12 || tag(b, 0) !== "RIFF" || tag(b, 8) !== "WAVE") {
    return null;
  }
  let at = 12;
  let ok = false;
  while (at + 8 <= b.length) {
    const size = u32(b, at + 4);
    if (tag(b, at) === "fmt ") ok = (b[at + 8]! | b[at + 9]! << 8) === 1
      && (b[at + 22]! | b[at + 23]! << 8) === 16;
    if (tag(b, at) === "data") return ok
      ? b.subarray(at + 8, Math.min(b.length, at + 8 + size)) : null;
    at += 8 + size + (size & 1);
  }
  return null;
}

/** A mono 16-bit wav file around the samples. */
export function wavWrap(pcm: Uint8Array, rate: number): Uint8Array {
  const out = new Uint8Array(44 + pcm.length);
  const v = new DataView(out.buffer);
  out.set(new TextEncoder().encode("RIFF"), 0);
  v.setUint32(4, 36 + pcm.length, true);
  out.set(new TextEncoder().encode("WAVEfmt "), 8);
  v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  out.set(new TextEncoder().encode("data"), 36);
  v.setUint32(40, pcm.length, true);
  out.set(pcm, 44);
  return out;
}

function fadePcm(parts: Uint8Array[], rate: number, ms: number):
Uint8Array {
  const n = Math.max(1, Math.round(rate * ms / 1000));
  const out = parts.map((p) => p.slice());
  out.forEach((p, i) => {
    const v = new DataView(p.buffer);
    const len = p.length >> 1;
    for (let k = 0; k < Math.min(n, len); k++) {
      if (i > 0) v.setInt16(k * 2, Math.round(v.getInt16(k * 2, true)
        * k / n), true);
      if (i < out.length - 1) v.setInt16((len - 1 - k) * 2, Math.round(
        v.getInt16((len - 1 - k) * 2, true) * k / n), true);
    }
  });
  const all = new Uint8Array(out.reduce((s, p) => s + p.length, 0));
  let at = 0;
  for (const p of out) { all.set(p, at); at += p.length; }
  return all;
}

const BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256,
  320];
const BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144,
  160];
const SR = [44100, 48000, 32000];

/** The mp3 frames of a file, without the ID3 tags; `skipInfo` drops a
 * leading Xing or Info frame. */
export function mp3Frames(b: Uint8Array, skipInfo: boolean): Uint8Array {
  let from = 0;
  if (tag(b, 0).startsWith("ID3")) from = 10 + (b[6]! << 21 | b[7]! << 14
    | b[8]! << 7 | b[9]!);
  let to = b.length;
  if (to - 128 >= from && tag(b, to - 128).startsWith("TAG")) to -= 128;
  if (!skipInfo || b[from] !== 0xff || ((b[from + 1] ?? 0) & 0xe0) !== 0xe0) {
    return b.subarray(from, to);
  }
  const h = b[from + 1]!;
  const v1 = (h & 0x18) === 0x18;
  const br = (v1 ? BR1 : BR2)[(b[from + 2]! >> 4) & 15] ?? 0;
  const sr = (SR[(b[from + 2]! >> 2) & 3] ?? 44100) / (v1 ? 1 : 2);
  const len = Math.floor((v1 ? 144 : 72) * br * 1000 / sr)
    + ((b[from + 2]! >> 1) & 1);
  const mono = (b[from + 3]! >> 6) === 3;
  const at = from + (v1 ? (mono ? 21 : 36) : (mono ? 13 : 21));
  const hit = tag(b, at) === "Xing" || tag(b, at) === "Info";
  return hit && len > 4 ? b.subarray(from + len, to) : b.subarray(from, to);
}

/** The parts as one file, or the refusal. */
export function joinAudio(parts: Uint8Array[], f: Chosen, fadeMs = 5):
{ ok: true; bytes: Uint8Array } | Failure {
  if (parts.length === 1) return { ok: true, bytes: parts[0]! };
  if (f.codec === "mp3") {
    const frames = parts.map((p, i) => mp3Frames(p, i > 0));
    const all = new Uint8Array(frames.reduce((s, p) => s + p.length, 0));
    let at = 0;
    for (const p of frames) { all.set(p, at); at += p.length; }
    return { ok: true, bytes: all };
  }
  if (f.codec !== "pcm" && f.codec !== "wav") return refuse(`parts in ${
    f.format} are not joined here: use mp3, pcm or wav`);
  const raw = parts.map((p) => f.codec === "wav" ? wavData(p) : p);
  if (raw.some((p) => !p || p.length % 2)) return refuse("a part was "
    + "not 16-bit mono audio, so the parts are not joined");
  const pcm = fadePcm(raw as Uint8Array[], f.rate, fadeMs);
  return { ok: true, bytes: f.codec === "wav" ? wavWrap(pcm, f.rate)
    : pcm };
}
