// An SVG is read two ways: its XML as text (colours, viewBox, title,
// text elements) and drawn to a PNG for the model that sees. One that
// carries a script, an event handler or a link out of the file is
// refused with its reason; nothing of it is ever drawn or run.
import type { Plan } from "./types";

const SIDE = 1600;
const CHECKS: [RegExp, string][] = [
  [/<script/i, "contains a script"],
  [/\son[a-z]+\s*=/i, "contains an event handler"],
  [/<!ENTITY/i, "declares an entity"],
  [/@import/i, "imports a style sheet"],
  [/url\(\s*["']?(?!#|data:image\/(?!svg))/i, "links outside the file"],
];
const HREF = /href\s*=\s*["']\s*([^"']*)/gi;
const inside = (v: string) => v.startsWith("#")
  || /^data:image\/(png|jpe?g|webp|gif)[;,]/i.test(v);

const decode = (b: Uint8Array): string | null => {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(b)
      .replace(/^﻿/, "");
  } catch { return null; }
};

/** Why an SVG must not be read, or null if it may be. */
export function svgRefusal(b: Uint8Array): string | null {
  const t = decode(b);
  if (t === null || !/<svg[\s>]/i.test(t)) return null;
  for (const [re, why] of CHECKS) if (re.test(t)) return `svg ${why}`;
  for (const m of t.matchAll(HREF)) {
    if (!inside(m[1] ?? "")) return "svg links outside the file";
  }
  return null;
}

/** The ground a drawing is shown on: dark if its first colour is
 * light, so a paper-white mark is not lost on white. */
function ground(t: string): string {
  const hex = /fill="#([0-9a-f]{6})"/i.exec(t)?.[1];
  if (!hex) return "#ffffff";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r! + 0.587 * g! + 0.114 * b! > 200 ? "#10151c"
    : "#ffffff";
}

/** The plan of an SVG: its XML taken, its drawing seen; null if it
 * is not an SVG or cannot be drawn. */
export async function svgPlan(b: Uint8Array): Promise<Plan | null> {
  const t = decode(b);
  if (t === null || !/<svg[\s>]/i.test(t) || svgRefusal(b)) return null;
  try {
    const { default: sharp } = await import("sharp");
    const png = await sharp(Buffer.from(b), { density: 144 })
      .resize({ width: SIDE, height: SIDE, fit: "inside" })
      .flatten({ background: ground(t) }).png().toBuffer();
    return { kind: "picture", leftOut: [], pages: [
      { n: 1, text: t.trim() },
      { n: 2, text: "", see: { mediaType: "image/png",
        data: new Uint8Array(png) } }] };
  } catch { return null; }
}
