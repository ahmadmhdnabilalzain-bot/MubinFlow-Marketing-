// A lockup, in a variant, as a plain SVG: paths only.
import { toD } from "./geometry";
import type { Lockup } from "./lockups";
import type { Identity, Variant } from "./types";

export const BLACK = "#000000", WHITE = "#FFFFFF";

/** A name as XML text, so "&" or "<" cannot break the file. */
export const xmlText = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function hexOf(id: Identity, colourId: string): string {
  const c = id.palette.find((p) => p.id === colourId);
  if (!c) throw new Error(`colour ${colourId} is not in the palette`);
  return c.hex.toUpperCase();
}

export function variantHex(id: Identity, colourId: string,
  v: Variant): string {
  if (v === "colour") return hexOf(id, colourId);
  if (v === "one-colour") return hexOf(id, id.ink);
  if (v === "reversed") return hexOf(id, id.paper);
  return BLACK;
}

// The ground a variant is shown on when a ground is asked for.
export function groundHex(id: Identity, v: Variant): string {
  if (v === "reversed") return hexOf(id, id.ink);
  if (v === "black") return WHITE;
  return hexOf(id, id.paper);
}

const n = (v: number) => String(Math.round(v * 100) / 100);

export function layers(id: Identity, lk: Lockup, v: Variant) {
  return lk.items.map((i) => ({ cmds: i.cmds,
    hex: variantHex(id, i.colour, v) }));
}

export function lockupSvg(id: Identity, lk: Lockup, v: Variant): string {
  const paths = lk.items.map((i) =>
    `<path fill="${variantHex(id, i.colour, v)}" d="${toD(i.cmds)}"/>`);
  const w = n(lk.width), h = n(lk.height);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ` +
    `width="${w}" height="${h}" role="img">` +
    `<title>${xmlText(id.name)} ${lk.name} (${v})</title>\n` +
    `${paths.join("\n")}\n` +
    `</svg>\n`;
}
