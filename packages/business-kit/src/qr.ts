// QR codes: encode with qrcode-generator (MIT, Kazuhiko Arase), write
// SVG as one path of module rows, and decode our own SVG back with
// jsQR (Apache-2.0) before it is handed on. A code that does not read
// back the payload is never delivered.
import qrcode from "qrcode-generator";
import jsQR from "jsqr";
import { type Cmd, contrast } from "@payroll/marketing-brand-kit";
import { KitRefused } from "./types";

export type Ecc = "M" | "Q" | "H";
export type Qr = { modules: boolean[][]; size: number; version: number;
  ecc: Ecc; text: string };

export const QUIET = 4;          // modules of clear space on every side
export const MIN_MODULE_MM = 0.4;  // working floor for print [judgment]

/** Encode text as UTF-8 bytes. Level L is refused: M is the floor. */
export function encode(text: string, ecc: Ecc = "M"): Qr {
  if (!text) throw new KitRefused(["a QR code needs text to carry"]);
  if (!["M", "Q", "H"].includes(ecc)) {
    throw new KitRefused(["QR error correction must be M or higher"]);
  }
  qrcode.stringToBytes = (s: string) => [...Buffer.from(s, "utf8")];
  const q = qrcode(0, ecc);
  q.addData(text, "Byte");
  q.make();
  const n = q.getModuleCount();
  const modules = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => q.isDark(r, c)));
  return { modules, size: n, version: (n - 17) / 4, ecc, text };
}

/** Rows of dark modules as runs: [row, col, length]. */
export function runsOf(q: Qr): [number, number, number][] {
  const out: [number, number, number][] = [];
  q.modules.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      if (!row[c]) { c++; continue; }
      let e = c;
      while (e < row.length && row[e]) e++;
      out.push([r, c, e - c]);
      c = e;
    }
  });
  return out;
}

/** One path in module units, quiet zone included in the box. */
export function qrPathD(q: Qr): string {
  return runsOf(q).map(([r, c, n]) =>
    `M${c + QUIET} ${r + QUIET}h${n}v1h-${n}z`).join("");
}

/** The dark modules as rectangles, scaled to `side`, at (x, y). */
export function qrCmds(q: Qr, x: number, y: number, side: number): Cmd[] {
  const k = side / (q.size + 2 * QUIET);
  const out: Cmd[] = [];
  for (const [r, c, n] of runsOf(q)) {
    const x0 = x + (c + QUIET) * k, y0 = y + (r + QUIET) * k;
    out.push({ t: "M", x: x0, y: y0 }, { t: "L", x: x0 + n * k, y: y0 },
      { t: "L", x: x0 + n * k, y: y0 + k }, { t: "L", x: x0, y: y0 + k },
      { t: "Z" });
  }
  return out;
}

export function qrSvg(q: Qr, fg = "#000000", bg = "#FFFFFF"): string {
  const t = q.size + 2 * QUIET;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" ` +
    `width="${t}" height="${t}" shape-rendering="crispEdges" role="img">` +
    `<title>QR code</title><rect width="${t}" height="${t}" fill="${bg}"/>` +
    `<path fill="${fg}" d="${qrPathD(q)}"/></svg>\n`;
}

/** Colours: dark on light, at least 7:1, or it is refused. */
export function qrColours(fg: string, bg: string): string[] {
  const r = contrast(fg, bg);
  return r >= 7 ? [] : [`QR contrast is ${r.toFixed(2)}:1, under 7:1`];
}

/** Smallest printed side, in mm, for a module floor. */
export const minSideMm = (q: Qr): number =>
  (q.size + 2 * QUIET) * MIN_MODULE_MM;

export type Scan = { ok: boolean; got: string | null };

/** Decode our own SVG back: parse the path, paint, read with jsQR. */
export function scanBack(svg: string, expected: string): Scan {
  const vb = /viewBox="0 0 (\d+) \d+"/.exec(svg);
  const d = /<path[^>]* d="([^"]+)"/.exec(svg);
  if (!vb || !d) return { ok: false, got: null };
  const t = Number(vb[1]), px = 8, w = t * px;
  const data = new Uint8ClampedArray(w * w * 4).fill(255);
  for (const m of d[1]!.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    const [c, r, n] = [Number(m[1]), Number(m[2]), Number(m[3])];
    for (let y = r * px; y < (r + 1) * px; y++) {
      for (let x = c * px; x < (c + n) * px; x++) {
        const i = (y * w + x) * 4;
        data[i] = data[i + 1] = data[i + 2] = 0;
      }
    }
  }
  const got = jsQR(data, w, w, { inversionAttempts: "dontInvert" });
  return { ok: got?.data === expected, got: got?.data ?? null };
}
