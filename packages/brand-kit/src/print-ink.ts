// Print output, step 4: measure ink and CMYK values from the file.
// Ghostscript renders the page to a PAM file with four 8-bit channels
// (device pamcmyk32); every pixel's C+M+Y+K is then summed. Total area
// coverage (TAC) is that sum in percent, e.g. 300. Read 2026-12-10:
// https://netpbm.sourceforge.net/doc/pam.html (the PAM layout).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { withGs } from "./print-run";

export interface InkReport {
  maxTac: number;
  /** Share of the page, 0 to 1, whose ink is over the limit. */
  overShare: number;
  pixels: number;
}

/** Parse a P7 PAM with 4 channels into its size and data. */
export function readPam(b: Buffer): { w: number; h: number; d: Buffer } {
  const end = b.indexOf("ENDHDR\n");
  if (!b.toString("latin1", 0, 2).startsWith("P7") || end < 0) {
    throw new Error("not a PAM file");
  }
  const h = b.toString("latin1", 0, end);
  const num = (k: string) => Number(new RegExp(`${k} (\\d+)`).exec(h)![1]);
  if (num("DEPTH") !== 4) throw new Error("PAM is not four-channel");
  return { w: num("WIDTH"), h: num("HEIGHT"), d: b.subarray(end + 7) };
}

export function inkOf(pam: Buffer, limit: number): InkReport {
  const { w, h, d } = readPam(pam);
  let max = 0, over = 0;
  for (let i = 0; i + 3 < d.length; i += 4) {
    const t = ((d[i]! + d[i + 1]! + d[i + 2]! + d[i + 3]!) / 255) * 100;
    if (t > max) max = t;
    if (t > limit + 0.5) over++;
  }
  return { maxTac: Math.round(max * 10) / 10, overShare: over / (w * h),
    pixels: w * h };
}

function render(pdf: Buffer, dpi: number, box: string): Buffer {
  return withGs((dir, run) => {
    writeFileSync(join(dir, "in.pdf"), pdf);
    run(["-sDEVICE=pamcmyk32", `-r${dpi}`, `-dUse${box}Box`,
      "-sOutputFile=out.pam", "in.pdf"]);
    return readFileSync(join(dir, "out.pam"));
  });
}

/** Ink over the bleed area of page one of a PDF (marks left out). */
export function measureInk(pdf: Buffer, limit: number,
  dpi = 72): InkReport {
  return inkOf(render(pdf, dpi, "Bleed"), limit);
}

/** CMYK percent a PDF paints at its centre point, as Ghostscript sees it. */
export function centreCmyk(pdf: Buffer): [number, number, number, number] {
  const { w, h, d } = readPam(render(pdf, 20, "Trim"));
  const i = ((Math.floor(h / 2) * w) + Math.floor(w / 2)) * 4;
  return [0, 1, 2, 3].map((k) => Math.round(d[i + k]! / 2.55)) as
    [number, number, number, number];
}
