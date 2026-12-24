// The finished card, read as a phone would read it: the page is drawn
// to pixels with poppler's `pdftoppm` and the QR is decoded with jsQR.
// A page that cannot be drawn is a failed check, never a pass.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import jsQR from "jsqr";
import type { Check } from "@payroll/marketing-brand-kit";
import { done } from "./checks";

const DPI = 600;

/** Page 1 of a PDF as grey pixels. */
function greyPage(pdf: Uint8Array, renderer: string) {
  const dir = mkdtempSync(join(tmpdir(), "qr-"));
  try {
    writeFileSync(join(dir, "a.pdf"), pdf);
    execFileSync(renderer, ["-gray", "-r", String(DPI), "-singlefile",
      join(dir, "a.pdf"), join(dir, "a")], { stdio: "pipe" });
    const b = readFileSync(join(dir, "a.pgm"));
    const head = /^P5\s+(\d+)\s+(\d+)\s+255\s/.exec(
      b.subarray(0, 32).toString("latin1"));
    if (!head) throw new Error("the drawn page is not a grey picture");
    const w = Number(head[1]), h = Number(head[2]);
    return { w, h, px: b.subarray(b.length - w * h) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function readQr(pdf: Uint8Array, renderer: string): string | null {
  const { w, h, px } = greyPage(pdf, renderer);
  const rgba = new Uint8ClampedArray(w * h * 4).fill(255);
  px.forEach((v, i) => rgba.fill(v, i * 4, i * 4 + 3));
  return jsQR(rgba, w, h, { inversionAttempts: "dontInvert" })?.data ?? null;
}

/** Reads the code from the finished page and compares it with the
 * address it has to carry. */
export async function qrPrintCheck(name: string, pdf: Uint8Array,
  expected: string, renderer = "pdftoppm"): Promise<Check> {
  const bad: string[] = [];
  try {
    const got = readQr(pdf, renderer);
    if (got === null) bad.push(`${name}: no QR can be read on the page`);
    else if (got !== expected) {
      bad.push(`${name}: the QR reads "${got}", not "${expected}"`);
    }
  } catch (e) {
    bad.push(`${name}: the page could not be drawn with ${renderer}: `
      + (e as Error).message.split("\n")[0]);
  }
  return done(`qr-print:${name}`, bad, ["read from the page"]);
}
