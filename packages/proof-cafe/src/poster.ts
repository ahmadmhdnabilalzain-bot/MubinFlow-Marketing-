// The poster: the bag painted as SVG from the same numbers as the 3D
// model. It is in the HTML, so the first paint is the bag and every
// fallback (no WebGL, data saver, reduced data) shows it.
import { BAG, halfWidth } from "./bag-model";
import { COPY, type Lang } from "./content";
import { C } from "./palette";

const S = 100; // pixels per model unit
const PAD = 40;
export const POSTER = { w: BAG.width * S + PAD * 2,
  h: BAG.height * S + PAD * 2 };

function outline(): string {
  const pts: string[] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const v = i / n;
    pts.push(`${PAD + BAG.width * S / 2 + halfWidth(v) * S},` +
      `${PAD + (1 - v) * BAG.height * S}`);
  }
  for (let i = n; i >= 0; i--) {
    const v = i / n;
    pts.push(`${PAD + BAG.width * S / 2 - halfWidth(v) * S},` +
      `${PAD + (1 - v) * BAG.height * S}`);
  }
  return pts.join(" ");
}

export function posterSvg(lang: Lang): string {
  const t = COPY[lang];
  const cx = POSTER.w / 2;
  const top = PAD + (1 - 0.74) * BAG.height * S;
  const h = (0.74 - 0.2) * BAG.height * S;
  const font = lang === "ar" ? "Noto Kufi Arabic" : "Fraunces";
  return `<svg xmlns="http://www.w3.org/2000/svg" ` +
    `viewBox="0 0 ${POSTER.w} ${POSTER.h}" width="${POSTER.w}" ` +
    `height="${POSTER.h}" role="img" aria-label="${t.home.posterAlt}">` +
    `<defs><radialGradient id="g" cx="35%" cy="30%" r="80%">` +
    `<stop offset="0" stop-color="#d9b383"/>` +
    `<stop offset="1" stop-color="${C.kraft}"/></radialGradient>` +
    `<radialGradient id="s"><stop offset="0" stop-opacity=".5"/>` +
    `<stop offset="1" stop-opacity="0"/></radialGradient></defs>` +
    `<ellipse cx="${cx}" cy="${POSTER.h - PAD + 6}" rx="${BAG.width * 55}" ` +
    `ry="12" fill="url(#s)"/>` +
    `<polygon points="${outline()}" fill="url(#g)"/>` +
    `<rect x="${PAD + 6}" y="${PAD + 3}" width="${BAG.width * S - 12}" ` +
    `height="9" fill="#000" opacity=".12"/>` +
    `<rect x="${cx - 0.64 * halfWidth(0.5) * S}" y="${top}" ` +
    `width="${1.28 * halfWidth(0.5) * S}" height="${h}" fill="${C.cream}"/>` +
    `<rect x="${cx - 0.64 * halfWidth(0.5) * S}" y="${top}" ` +
    `width="${1.28 * halfWidth(0.5) * S}" height="14" fill="${C.ember}"/>` +
    `<text x="${cx}" y="${top + h / 2 + 8}" text-anchor="middle" ` +
    `font-family="${font}, serif" font-size="30" font-weight="700" ` +
    `fill="${C.ink}">${t.brand}</text>` +
    `<circle cx="${cx + 0.55 * halfWidth(0.8) * S}" ` +
    `cy="${PAD + (1 - 0.8) * BAG.height * S}" r="5.5" fill="${C.roast}"/>` +
    `</svg>`;
}
