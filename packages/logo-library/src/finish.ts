// The soft finish: each flat colour of a mark becomes a gentle
// gradient of itself, light from the top left, over the whole mark so
// that neighbouring shapes shade as one piece. The colour itself stays
// the middle stop, so a recolour is still the colour that was given.
import { softStops } from "./colour";

const SKIP = new Set(["#ffffff", "#000000"]);

export function marketingSoften(logoId: string, markup: string,
  w: number, h: number): string {
  const ids = new Map<string, string>();
  const out = markup.replace(/(fill|stroke)="(#[0-9a-fA-F]{6})"/g,
    (all, attr: string, hex: string) => {
      const key = hex.toLowerCase();
      if (SKIP.has(key)) return all;
      if (!ids.has(key)) ids.set(key, `${logoId}-s${key.slice(1)}`);
      return `${attr}="url(#${ids.get(key)})"`;
    });
  if (ids.size === 0) return markup;
  const defs = [...ids].map(([hex, id]) => {
    const [a, b, c] = softStops(hex);
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" `
      + `x1="0" y1="0" x2="${w}" y2="${h}"><stop offset="0" `
      + `stop-color="${a}"/><stop offset=".5" stop-color="${b}"/>`
      + `<stop offset="1" stop-color="${c}"/></linearGradient>`;
  }).join("");
  return `<defs>${defs}</defs>${out}`;
}
