// What the file is: its kind from its first bytes, and its length
// from FFprobe. The provider is never asked either.
import { execFile } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

/** The media type from the first bytes: mp4, quicktime or webm. */
export function sniff(b: Uint8Array): string | null {
  const ascii = (i: number, n: number) =>
    String.fromCharCode(...b.slice(i, i + n));
  if (b.length > 12 && ascii(4, 4) === "ftyp") {
    return ascii(8, 4) === "qt  " ? "video/quicktime" : "video/mp4";
  }
  if (b.length > 4 && b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf
    && b[3] === 0xa3) return "video/webm";
  return null;
}

/** Length in milliseconds, and whether there is a sound track. Null
 * when the file cannot be read as a film with a length. */
export async function probe(bytes: Uint8Array, bin = "ffprobe"):
Promise<{ lengthMs: number; hasSound: boolean } | null> {
  const dir = mkdtempSync(path.join(tmpdir(), "viewer-av-"));
  const src = path.join(dir, "source");
  try {
    writeFileSync(src, bytes);
    const { stdout } = await run(bin, ["-v", "error", "-show_entries",
      "format=duration:stream=codec_type", "-of", "json", src]);
    const j = JSON.parse(String(stdout)) as {
      format?: { duration?: string };
      streams?: { codec_type?: string }[] };
    const s = Number(j.format?.duration);
    if (!Number.isFinite(s) || s <= 0) return null;
    return { lengthMs: Math.round(s * 1000), hasSound:
      (j.streams ?? []).some((x) => x.codec_type === "audio") };
  } catch { return null; } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
