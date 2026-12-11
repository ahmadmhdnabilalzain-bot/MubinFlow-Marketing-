// The read-back port. The test does no OCR itself: the caller gives a
// reader (round 45 AR1 builds one) and the name must read back at each
// size. A fake stands in for tests.
import { renderPng } from "@payroll/marketing-vector-kit";
import { normalise } from "./normalise";
import type { Brief, Check } from "./types";

/** PNG bytes and a language in; the text read from them out. */
export type ReadBack = (png: Buffer, lang: string) => Promise<string>;

export const READ_SIZES = [16, 24, 32, 64, 256] as const;

export type Read = { size: number; read: string; ok: boolean;
  error?: string };

/** The name reads back when, folded, it is the whole read or inside it
 * (OCR often adds stray marks around a wordmark). */
export function reads(name: string, read: string): boolean {
  const want = normalise(name), got = normalise(read);
  return want.length > 0 && got.includes(want);
}

async function one(svg: string, size: number, b: Brief, rb: ReadBack):
  Promise<Read> {
  try {
    const png = (await renderPng(svg, size, "#ffffff")).png;
    const read = await rb(png, b.lang ?? "en");
    return { size, read, ok: reads(b.name, read) };
  } catch (e) {
    return { size, read: "", ok: false,
      error: e instanceof Error ? e.message : "the reader threw" };
  }
}

export async function readBackCheck(svg: string, b: Brief,
  rb: ReadBack | undefined,
  sizes: readonly number[] = READ_SIZES): Promise<Check> {
  const title = "Name read back";
  if (!rb) {
    return { id: "read-back", title, verdict: "unsure",
      summary: "no reader was given, so nothing was read back",
      evidence: { sizes } };
  }
  const got: Read[] = [];
  for (const s of sizes) got.push(await one(svg, s, b, rb));
  const bad = got.filter((g) => !g.ok);
  return { id: "read-back", title,
    verdict: bad.length ? "failed" : "passed",
    summary: bad.length
      ? `"${b.name}" does not read back at ${bad.map((g) => g.size)
        .join(", ")} px` : `"${b.name}" reads back at every size`,
    evidence: { name: b.name, reads: got } };
}
