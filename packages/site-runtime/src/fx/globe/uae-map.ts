// The flat map: the still form of the globe. A plain SVG of the UAE
// outline, the seven emirates' lines, pins and arcs, with no script
// and no motion, so it serves reduced motion, data saver and every
// browser that cannot draw the globe. Geography is not mirrored for
// right to left; only the words are set in the reading direction.
import { bowed, cityOf, fitMercator, PLACES, type City, type Xy }
  from "./geo";
import { EMIRATE_LINES, UAE_OUTLINE } from "./dots";
import { parseArcs } from "./arcs";
import { placeLabels, type LabelOut } from "./labels";

export type Lang = "en" | "ar";

/** The seven emirates, each by its capital city's id. */
export const EMIRATE_PINS: readonly string[] = [
  "abu-dhabi", "dubai", "sharjah", "ajman", "umm-al-quwain",
  "ras-al-khaimah", "fujairah",
];

export interface FlatOptions {
  w: number; h: number; lang: Lang; pins: readonly string[];
  arcs: readonly string[]; labels: boolean;
}

const COPY: Record<Lang, { label: string }> = {
  en: { label: "Map of the UAE with pins and arcs between its emirates" },
  ar: { label: "خريطة الإمارات مع دبابيس وأقواس بين إماراتها" },
};
export const mapLabel = (lang: Lang): string => COPY[lang].label;

// Colours come from custom properties the page may set; these are the
// fall backs. Own rules, so the still draws the same with no stylesheet.
const STYLE = ".land{fill:var(--fx-globe-land,#16222f)}"
  + ".lines{fill:none;stroke:var(--fx-globe-ink,#8aa0b8);stroke-width:1}"
  + ".arc{fill:none;stroke:var(--fx-globe-accent,#f2b84b);"
  + "stroke-width:2.5}"
  + ".pin circle{fill:var(--fx-globe-pin,#fff)}"
  + ".lead{fill:none;stroke:var(--fx-globe-ink,#8aa0b8);stroke-width:1}"
  + ".pin text{fill:var(--fx-globe-pin,#fff);font:600 14px system-ui,"
  + "sans-serif}";

const corner = (lat: number, lon: number): City =>
  ({ id: "", en: "", ar: "", lat, lon });

const ring = (r: number[], at: (lat: number, lon: number) => Xy): string => {
  const pts: string[] = [];
  for (let i = 0; i < r.length; i += 2) {
    const p = at((r[i + 1] as number) / 1000, (r[i] as number) / 1000);
    pts.push(`${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
  }
  return `${pts.join("")}Z`;
};

const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;");

/** Type size in the map's own units, which are pixels: the map is
 * drawn at the size of its box, so the words stay readable on a phone. */
export const LABEL_PX = 14;
export const PIN_R = 6;

/** Where the map puts a latitude and longitude, in pixels of its box. */
function fitOf(o: FlatOptions): (lat: number, lon: number) => Xy {
  const b = PLACES.bounds;
  const fit = fitMercator([corner(b.lat[0], b.lon[0]),
    corner(b.lat[1], b.lon[1])], { x: 0, y: 0, w: o.w, h: o.h }, 0.04);
  return (lat, lon) => fit(corner(lat, lon));
}

const cityAt = (at: (la: number, lo: number) => Xy) => (id: string): Xy =>
  at(cityOf(id).lat, cityOf(id).lon);

/** The pins' names as placed on the flat map. */
export function flatLabels(o: FlatOptions): LabelOut[] {
  const pt = cityAt(fitOf(o));
  return o.labels ? placeLabels(o.pins.map((id) => ({ id, x: pt(id)[0],
    y: pt(id)[1], text: cityOf(id)[o.lang] })), { size: LABEL_PX, w: o.w,
  h: o.h, pinRadius: PIN_R }) : [];
}

/** The flat map as an SVG string, fitted into `w` by `h` pixels. */
export function flatMapSvg(o: FlatOptions): string {
  const at = fitOf(o);
  const pt = cityAt(at);
  const land = UAE_OUTLINE.map((r) => ring(r, at)).join("");
  const lines = EMIRATE_LINES.flatMap((e) => e.rings)
    .map((r) => ring(r, at)).join("");
  const arcs = parseArcs(o.arcs).map(([x, y]) =>
    `<path class="arc" d="${bowed(pt(x.id), pt(y.id), 0.22)}"/>`).join("");
  const names = flatLabels(o);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} `
    + `${o.h}" style="width:100%;height:100%;display:block" role="img" `
    + `aria-label="${esc(mapLabel(o.lang))}"><style>${STYLE}</style>`
    + `<path class="land" d="${land}"/><path class="lines" d="${lines}"/>`
    + `${arcs}${o.pins.map((id) => pinSvg(id, pt(id), names, o)).join("")}`
    + "</svg>";
}

function pinSvg(id: string, p: Xy, names: LabelOut[], o: FlatOptions):
  string {
  const n = names.find((q) => q.id === id);
  // In SVG, "start" and "end" follow the text direction: flip for Arabic.
  const flip = { start: "end", end: "start", middle: "middle" } as const;
  const anchor = n ? (o.lang === "ar" ? flip[n.anchor] : n.anchor) : "";
  const text = n ? `${n.leader ? `<path class="lead" d="M${p[0].toFixed(1)} `
    + `${p[1].toFixed(1)}L${n.x.toFixed(1)} ${(n.y - LABEL_PX * 0.3)
      .toFixed(1)}"/>` : ""}<text x="${n.x.toFixed(1)}" `
    + `y="${n.y.toFixed(1)}" text-anchor="${anchor}" `
    + `direction="${o.lang === "ar" ? "rtl" : "ltr"}">${esc(n.text)}</text>`
    : "";
  return `<g class="pin" data-city="${id}"><circle cx="${p[0].toFixed(1)}" `
    + `cy="${p[1].toFixed(1)}" r="${PIN_R}"/>${text}</g>`;
}
