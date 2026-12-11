// EPS from our own vector: flat filled paths, RGB, no text, no image,
// no transparency (EPS cannot hold it). PostScript operators used are
// Level 1 ones, valid under the Level 3 label. A text-level check
// reads the colours back from the file as written.
import { allowed, type Check } from "./checks";
import { mapPoints } from "./geometry";
import { hexToRgb, normHex } from "./colour";
import { pathOps } from "./pdf";
import type { Layer } from "./raster";
import type { Identity } from "./types";

const f = (v: number) => (Math.round(v * 1000) / 1000).toString();
const OPS: Record<string, string> = { m: "moveto", l: "lineto",
  c: "curveto", h: "closepath" };
export const EPS_WIDTH = 200;

export function lockupEps(title: string, layers: Layer[], w: number,
  h: number): Buffer {
  const k = EPS_WIDTH / w, H = h * k;
  const body = layers.map((l) => {
    const [r, g, b] = hexToRgb(l.hex).map((v) => v / 255);
    const cmds = mapPoints(l.cmds, (x, y) => [x * k, H - y * k]);
    const ops = pathOps(cmds).split("\n").map((ln) => {
      const t = ln.split(" ");
      return [...t.slice(0, -1), OPS[t[t.length - 1]!]].join(" ");
    });
    return `${f(r!)} ${f(g!)} ${f(b!)} setrgbcolor\nnewpath\n` +
      `${ops.join("\n")}\nfill`;
  });
  const W = EPS_WIDTH, hi = Math.ceil(H);
  return Buffer.from(["%!PS-Adobe-3.0 EPSF-3.0",
    `%%Title: ${title.replace(/[^\x20-\x7e]/g, "?")}`,
    "%%Creator: marketing brand-kit", "%%LanguageLevel: 3",
    `%%BoundingBox: 0 0 ${W} ${hi}`,
    `%%HiResBoundingBox: 0 0 ${f(W)} ${f(H)}`, "%%EndComments",
    "gsave", ...body, "grestore", "%%EOF", ""].join("\n"), "latin1");
}

export function epsCheck(id: Identity, file: string, eps: Buffer): Check {
  const t = eps.toString("latin1"), bad: string[] = [];
  const ok = allowed(id);
  if (!t.startsWith("%!PS-Adobe-3.0 EPSF-3.0\n")) bad.push("no EPS header");
  const bb = /%%BoundingBox: 0 0 (\d+) (\d+)\n/.exec(t);
  if (!bb) bad.push("no bounding box");
  if (!/%%EOF\n$/.test(t)) bad.push("no end marker");
  if (/\b(image|imagemask|colorimage|show|findfont|shfill|pattern|clip)\b/
    .test(t.replace(/%[^\n]*/g, ""))) {
    bad.push("text, bitmap, shading or clip operator");
  }
  if (/\b(setcmykcolor|setgray)\b/.test(t)) bad.push("not an RGB file");
  const cols = [...t.matchAll(/([\d.]+) ([\d.]+) ([\d.]+) setrgbcolor/g)];
  for (const m of cols) {
    const hex = normHex("#" + [m[1], m[2], m[3]].map((v) => Math.round(
      Number(v) * 255).toString(16).padStart(2, "0")).join(""));
    if (!ok.has(hex)) bad.push(`${hex} is outside the palette`);
  }
  if (!cols.length) bad.push("no colour set");
  if (bb) {
    for (const m of t.matchAll(/^([\d. -]+) (?:moveto|lineto|curveto)$/gm)) {
      for (const [i, v] of m[1]!.split(" ").entries()) {
        const lim = i % 2 === 0 ? Number(bb[1]) : Number(bb[2]);
        if (Number(v) < -0.01 || Number(v) > lim + 0.01) {
          bad.push(`a point (${v}) lies outside the bounding box`);
        }
      }
    }
  }
  return { name: "eps", ok: bad.length === 0,
    detail: bad.length ? bad.map((b) => `${file}: ${b}`) :
      [`${file}: RGB, flat, ${cols.length} fills in the palette`] };
}
