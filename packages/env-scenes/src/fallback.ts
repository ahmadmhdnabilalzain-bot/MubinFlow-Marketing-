// The still fallback: a picture that needs no WebGL. The same hour's
// sky colours as an SVG, with one shape that says what family it is.
// Used while the scene loads, when WebGL is missing, or under reduced
// motion and data-saving.
import { extraMotif } from "./motifs";
import { lightingFor } from "./rigs";
import type { EnvOptions, FamilyId } from "./types";

const f = (n: number): string => n.toFixed(1);
const circle = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" `
  + `fill="${fill}"/>`;
const poly = (pts: number[][], fill: string) =>
  `<polygon points="${pts.map((p) => p.map(f).join(",")).join(" ")}" `
  + `fill="${fill}"/>`;

function motif(family: FamilyId, w: number, h: number, c: string,
  sun: string): string {
  const y = h * 0.68;
  const more = extraMotif(family, w, h, c, sun);
  if (more) return more;
  if (family === "sky") return circle(w * 0.7, h * 0.3, h * 0.07, sun)
    + `<ellipse cx="${f(w * 0.3)}" cy="${f(h * 0.5)}" rx="${f(w * 0.2)}" `
    + `ry="${f(h * 0.05)}" fill="#fff" opacity=".5"/>`;
  if (family === "coast") return circle(w * 0.5, y - h * 0.05, h * 0.06,
    sun) + rect(0, y, w, h - y, "#0b5d8f");
  if (family === "terrain") return poly([[0, h], [0, y], [w * 0.3, h * 0.5],
    [w * 0.55, y], [w, h * 0.62], [w, h]], "#d9a566");
  if (family === "interior") return rect(w * 0.12, h * 0.62, w * 0.76,
    h * 0.38, "#8b6a4a") + poly([[w * 0.42, h * 0.62], [w * 0.42, h * 0.35],
    [w * 0.5, h * 0.16], [w * 0.58, h * 0.35], [w * 0.58, h * 0.62]], c);
  if (family === "city") return [0.12, 0.3, 0.48, 0.66, 0.82].map((x, i) =>
    rect(w * x, h * (0.45 + (i % 3) * 0.06), w * 0.12, h, c)).join("");
  if (family === "oasis") return poly([[0, h], [0, y], [w * 0.3, h * 0.55],
    [w * 0.6, y], [w, h * 0.6], [w, h]], "#e0bd86")
    + `<ellipse cx="${f(w * 0.5)}" cy="${f(y + h * 0.1)}" rx="${f(w * 0.2)}" `
    + `ry="${f(h * 0.04)}" fill="#1d7f8c"/>`;
  if (family === "arcade") return [0.2, 0.5, 0.8].map((x) =>
    poly([[w * (x - 0.1), h], [w * (x - 0.1), h * 0.45], [w * x, h * 0.3],
      [w * (x + 0.1), h * 0.45], [w * (x + 0.1), h]], c)).join("");
  if (family === "ribbons") return [0.35, 0.5, 0.65].map((y2, i) =>
    `<path d="M0 ${f(h * y2)}C${f(w * 0.3)} ${f(h * (y2 - 0.1))} `
    + `${f(w * 0.6)} ${f(h * (y2 + 0.1))} ${f(w)} ${f(h * y2)}" `
    + `fill="none" stroke="${c}" stroke-width="${3 + i}"/>`).join("");
  return [0.25, 0.5, 0.72].map((x, i) => {
    const t = h * (0.3 + i * 0.1), r = h * 0.08;
    return poly([[w * x, t], [w * x + r, t + h * 0.1], [w * x, t + h * 0.2],
      [w * x - r, t + h * 0.1]], c);
  }).join("");
}

export function stillFallbackSvg(family: FamilyId, options: EnvOptions = {},
  width = 390, height = 844): string {
  const l = lightingFor(options);
  const accent = options.accent ?? "#2b3fff";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" `
    + `height="${height}" viewBox="0 0 ${width} ${height}" role="img" `
    + `aria-label="${family} scene, ${l.hour} hours">`
    + `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">`
    + `<stop offset="0" stop-color="${l.zenith}"/>`
    + `<stop offset="1" stop-color="${l.horizon}"/></linearGradient></defs>`
    + `<rect width="${width}" height="${height}" fill="url(#g)"/>`
    + motif(family, width, height, accent, l.sunColour) + `</svg>`;
}
