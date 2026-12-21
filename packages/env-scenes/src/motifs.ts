// The still-picture shapes of the four newer families, as SVG: sand
// ridges, towers on water, a vessel on a plinth, a row of arches.
import type { FamilyId } from "./types";

const f = (n: number): string => n.toFixed(1);
const rect = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" `
  + `fill="${fill}"/>`;
const poly = (pts: number[][], fill: string) =>
  `<polygon points="${pts.map((p) => p.map(f).join(",")).join(" ")}" `
  + `fill="${fill}"/>`;

function arch(x: number, w: number, h: number, fill: string): string {
  const top = h * 0.3, base = h * 0.78;
  return `<path d="M${f(x)} ${f(base)}V${f(top + w * 0.5)}Q${f(x)} `
    + `${f(top + w * 0.1)} ${f(x + w / 2)} ${f(top)}Q${f(x + w)} `
    + `${f(top + w * 0.1)} ${f(x + w)} ${f(top + w * 0.5)}V${f(base)}z" `
    + `fill="none" stroke="${fill}" stroke-width="${f(w * 0.12)}"/>`;
}

/** The motif of a newer family, or "" for the five first ones. */
export function extraMotif(family: FamilyId, w: number, h: number,
  c: string, sun: string): string {
  const y = h * 0.68;
  if (family === "dunes") return poly([[0, h], [0, y], [w * 0.35, h * 0.55],
    [w * 0.5, y * 1.04], [w * 0.8, h * 0.58], [w, y], [w, h]], "#d9a566")
    + poly([[w * 0.35, h * 0.55], [w * 0.5, y * 1.04], [w * 0.3, h]],
      "#b9824a");
  if (family === "skyline") return [0.18, 0.34, 0.5, 0.66].map((x, i) =>
    rect(w * x, h * (0.3 + i * 0.07), w * 0.1, h * (0.38 - i * 0.07),
      "#c9ced6")).join("") + rect(0, y, w, h - y, "#10182a");
  if (family === "studio") return rect(w * 0.25, y, w * 0.5, h * 0.05,
    "#d8d4cc") + poly([[w * 0.42, y], [w * 0.38, h * 0.5],
    [w * 0.46, h * 0.38], [w * 0.54, h * 0.38], [w * 0.62, h * 0.5],
    [w * 0.58, y]], c);
  if (family === "arcade") return [0.12, 0.38, 0.64].map((x) =>
    arch(w * x, w * 0.24, h, sun)).join("");
  return "";
}
