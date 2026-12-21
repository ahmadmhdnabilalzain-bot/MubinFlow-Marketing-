// Packaging flats: a product label and a carton sleeve, drawn as vector
// dielines from the kit's own lockups (Arabic included where the
// identity has it). Sizes are in millimetres and are the stated ones:
// the carton is width x depth x height, the sleeve flat is the glue
// flap, front, side, back, side. Bleed is 3 mm. The cut line is solid,
// fold lines are dashed, both in a spot named Dieline in the PDF. The
// bleed and cut are stated in the file; no printer has accepted it.
import { type Check, allowed } from "./checks";
import { normHex } from "./colour";
import { type Box, type Cmd, parsePath, place, toD } from "./geometry";
import type { Lockup } from "./lockups";
import { layout, lockupNames } from "./lockups";
import { hexOf } from "./svg";
import type { Identity, LockupName } from "./types";

export type Carton = { w: number; d: number; h: number };
export type LabelSize = { w: number; h: number };
export type PackSpec = { carton: Carton; label: LabelSize };
export const DEFAULT_SPEC: PackSpec = {
  carton: { w: 70, d: 55, h: 110 }, label: { w: 90, h: 60 } };
export const BLEED = 3, FLAP = 12, SAFE = 4, SLUG = 6, FILL = 0.9;
export const CUT_HEX = "#EC008C", FOLD_HEX = "#00A0DC";
export const DASH = "2 1";

export type Side = "paper" | "ink";
export type Item = { cmds: Cmd[]; colour: string };
export type Panel = { name: string; box: Box; side: Side;
  lockup: LockupName; items: Item[]; art: Box; widthMm: number };
export type Seg = { x0: number; y0: number; x1: number; y1: number };
export type Flat = { id: "label" | "carton-sleeve"; title: string;
  trimW: number; trimH: number; cut: string; folds: Seg[];
  panels: Panel[] };

/** Margin from the trim edge to the media edge. */
export const slug = () => BLEED + SLUG;

function fit(id: Identity, lk: Lockup, box: Box): Omit<Panel, "name" |
  "box" | "side" | "lockup"> {
  const { x0, y0, x1, y1 } = lk.content, c = lk.clear;
  const aw = box.x1 - box.x0 - 2 * SAFE, ah = box.y1 - box.y0 - 2 * SAFE;
  const k = FILL * Math.min(aw / (x1 - x0 + 2 * c), ah / (y1 - y0 + 2 * c));
  const tx = (box.x0 + box.x1) / 2 - ((x0 + x1) / 2) * k;
  const ty = (box.y0 + box.y1) / 2 - ((y0 + y1) / 2) * k;
  return { items: lk.items.map((i) => ({ colour: i.colour,
    cmds: place(i.cmds, k, tx, ty) })), widthMm: (x1 - x0) * k,
  art: { x0: x0 * k + tx, y0: y0 * k + ty, x1: x1 * k + tx,
    y1: y1 * k + ty } };
}

function panel(id: Identity, name: string, box: Box, side: Side,
  lockup: LockupName): Panel {
  return { name, box, side, lockup, ...fit(id, layout(id, lockup), box) };
}

const rect = (x0: number, y0: number, x1: number, y1: number): Box =>
  ({ x0, y0, x1, y1 });

/** A rounded rectangle path, in mm, from the trim's top left. */
export function roundedRect(w: number, h: number, r: number): string {
  const k = r * 0.5523, e = (v: number) => Math.round(v * 1000) / 1000;
  return `M${r} 0L${e(w - r)} 0C${e(w - r + k)} 0 ${w} ${e(r - k)} ${w} ${r}` +
    `L${w} ${e(h - r)}C${w} ${e(h - r + k)} ${e(w - r + k)} ${h} ` +
    `${e(w - r)} ${h}L${r} ${h}C${e(r - k)} ${h} 0 ${e(h - r + k)} 0 ` +
    `${e(h - r)}L0 ${r}C0 ${e(r - k)} ${e(r - k)} 0 ${r} 0Z`;
}

export const wideName = (id: Identity): LockupName =>
  lockupNames(id).includes("bilingual") ? "bilingual" : "horizontal";

export function labelFlat(id: Identity, s: LabelSize): Flat {
  const whole = rect(0, 0, s.w, s.h);
  return { id: "label", title: `${id.name} product label ${s.w} x ${s.h} mm`,
    trimW: s.w, trimH: s.h, cut: roundedRect(s.w, s.h, 2), folds: [],
    panels: [panel(id, "label", whole, "paper", wideName(id))] };
}

/** A side panel holds the mark only where it reaches the declared
 * minimum print size; a narrow carton side stays a plain ground. */
function sidePanel(id: Identity, name: string, box: Box): Panel {
  const p = panel(id, name, box, "ink", "mark");
  if (p.widthMm >= id.minSize.printMm) return p;
  const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
  return { ...p, items: [], widthMm: 0,
    art: { x0: cx, y0: cy, x1: cx, y1: cy } };
}

/** Flap, front, side, back, side: the carton's four sides in a strip. */
export function sleeveFlat(id: Identity, c: Carton): Flat {
  const xs = [FLAP, FLAP + c.w, FLAP + c.w + c.d, FLAP + 2 * c.w + c.d,
    FLAP + 2 * c.w + 2 * c.d];
  const ch = Math.min(4, FLAP), W = xs[4]!, b = (i: number) =>
    rect(xs[i]!, 0, xs[i + 1]!, c.h);
  const cut = `M0 ${ch}L${ch} 0L${W} 0L${W} ${c.h}L${ch} ${c.h}` +
    `L0 ${c.h - ch}Z`;
  const folds = xs.slice(0, 4).map((x) =>
    ({ x0: x, y0: 0, x1: x, y1: c.h }));
  return { id: "carton-sleeve", trimW: W, trimH: c.h, cut, folds,
    title: `${id.name} carton sleeve for ${c.w} x ${c.d} x ${c.h} mm`,
    panels: [panel(id, "front", b(0), "paper", "stacked"),
      sidePanel(id, "side-left", b(1)),
      panel(id, "back", b(2), "paper", wideName(id)),
      sidePanel(id, "side-right", b(3))] };
}

/** The default sizes, grown whole in quarter steps (up to four times)
 * until every panel holds its lockup at the brand's minimum print
 * size: a large minimum or clear space must not refuse the kit. A size
 * the caller states is never grown; the preflight refuses it instead. */
export function fitSpec(id: Identity, base: PackSpec = DEFAULT_SPEC):
  PackSpec {
  const up = (v: number, f: number) => Math.ceil(v * f);
  for (let f = 1; f <= 4; f += 0.25) {
    const s: PackSpec = { carton: { w: up(base.carton.w, f),
      d: up(base.carton.d, f), h: up(base.carton.h, f) },
    label: { w: up(base.label.w, f), h: up(base.label.h, f) } };
    const flats = [labelFlat(id, s.label), sleeveFlat(id, s.carton)];
    if (flats.every((fl) => fl.panels.every((p) =>
      p.widthMm >= id.minSize.printMm))) return s;
  }
  return base;
}

/** The colour a panel prints an item in: paper on an ink ground. */
export const itemColour = (id: Identity, p: Panel, i: Item): string =>
  p.side === "ink" ? id.paper : i.colour;
export const groundColour = (id: Identity, side: Side): string =>
  side === "ink" ? id.ink : id.paper;

const n = (v: number) => String(Math.round(v * 1000) / 1000);
const stroke = (hex: string, extra = "") =>
  `fill="none" stroke="${hex}" stroke-width="0.25"${extra}`;

/** The flat as an SVG in millimetres: bleed ground, artwork, dieline. */
export function flatSvg(id: Identity, f: Flat): string {
  const o = slug(), W = f.trimW + 2 * o, H = f.trimH + 2 * o;
  const grounds = [`<rect id="bleed-area" fill="${hexOf(id, id.paper)}" ` +
    `x="${n(o - BLEED)}" y="${n(o - BLEED)}" ` +
    `width="${n(f.trimW + 2 * BLEED)}" height="${n(f.trimH + 2 * BLEED)}"/>`];
  const art: string[] = [];
  f.panels.forEach((p, i) => {
    const last = i === f.panels.length - 1 && f.id === "carton-sleeve";
    if (p.side === "ink") grounds.push(`<rect fill="${hexOf(id, id.ink)}" ` +
      `x="${n(o + p.box.x0)}" y="${n(o - BLEED)}" ` +
      `width="${n(p.box.x1 - p.box.x0 + (last ? BLEED : 0))}" ` +
      `height="${n(f.trimH + 2 * BLEED)}"/>`);
    for (const it of p.items) art.push(`<path fill="${hexOf(id,
      itemColour(id, p, it))}" d="${toD(place(it.cmds, 1, o, o))}"/>`);
  });
  const fold = f.folds.map((s) => `M${n(o + s.x0)} ${n(o + s.y0)}` +
    `L${n(o + s.x1)} ${n(o + s.y1)}`).join("");
  const lines = [`<path id="cut" ${stroke(CUT_HEX)} d="${toD(place(
    parsePath(f.cut), 1, o, o))}"/>`];
  if (fold) lines.push(`<path id="fold" ${stroke(FOLD_HEX,
    ` stroke-dasharray="${DASH}"`)} d="${fold}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(W)} ` +
    `${n(H)}" width="${n(W)}mm" height="${n(H)}mm" role="img">` +
    `<title>${f.title}</title>\n<desc>Trim ${n(f.trimW)} x ${n(f.trimH)} ` +
    `mm, bleed ${BLEED} mm. Solid line: cut. Dashed line: fold.</desc>\n` +
    `<g id="ground">\n${grounds.join("\n")}\n</g>\n<g id="artwork">\n` +
    `${art.join("\n")}\n</g>\n<g id="dieline">\n${lines.join("\n")}\n</g>\n` +
    `</svg>\n`;
}

/** The SVG's colours: palette for ground and artwork, the two dieline
 * colours for the lines, nothing else, and the dieline sits apart. */
export function packagingSvgCheck(id: Identity, file: string,
  svg: string): Check {
  const ok = allowed(id), bad: string[] = [];
  const split = svg.split('<g id="dieline">');
  if (split.length !== 2) bad.push(`${file}: no separate dieline group`);
  for (const m of (split[0] ?? "").matchAll(/(?:fill|stroke)="([^"]*)"/g)) {
    if (m[1] !== "none" && !ok.has(normHex(m[1]!))) {
      bad.push(`${file}: ${m[1]} is outside the palette`);
    }
  }
  for (const m of (split[1] ?? "").matchAll(/stroke="([^"]*)"/g)) {
    if (![CUT_HEX, FOLD_HEX].includes(m[1]!)) {
      bad.push(`${file}: dieline colour ${m[1]} is not cut or fold`);
    }
  }
  return { name: "packaging-svg", ok: bad.length === 0,
    detail: bad.length ? bad : [`${file}: palette art, separate dieline`] };
}
