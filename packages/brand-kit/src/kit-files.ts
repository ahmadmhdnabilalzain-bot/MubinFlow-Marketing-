// The logo files of a kit, each checked after it is made.
import { type Check, arabicCheck, clearSpaceCheck, palettePdf, palettePng,
  paletteSvg, svgClean } from "./checks";
import { legibleCheck } from "./legible";
import { type Lockup, layout, lockupNames } from "./lockups";
import { ICON_SIZES, ico, iconImage } from "./icons";
import { masterChecks, masterFor } from "./masters";
import { place } from "./geometry";
import { lockupPdf } from "./pdf";
import { encodePng, render } from "./raster";
import { groundHex, layers, lockupSvg } from "./svg";
import { type Identity, VARIANTS, type Variant } from "./types";


export type Made = { path: string; bytes: Buffer; checks: Check[];
  master?: string };   // the size master used, when the file has one

function svgFile(id: Identity, lk: Lockup, v: Variant): Made {
  const path = `svg/${id.slug}-${lk.name}-${v}.svg`;
  const svg = lockupSvg(id, lk, v);
  const checks = [svgClean(path, svg), paletteSvg(id, path, svg),
    clearSpaceCheck(id, lk, svg)];
  if (lk.name === "arabic" || lk.name === "bilingual") {
    checks.push(arabicCheck(id, lk, svg));
  }
  return { path, bytes: Buffer.from(svg), checks };
}

function pdfFile(id: Identity, lk: Lockup, v: Variant): Made {
  const path = `pdf/${id.slug}-${lk.name}-${v}.pdf`;
  const pdf = lockupPdf(layers(id, lk, v), lk.width, lk.height);
  return { path, bytes: pdf, checks: [palettePdf(id, path, pdf)] };
}

function pngFiles(id: Identity, lk: Lockup, v: Variant): Made[] {
  const out: Made[] = [];
  for (const w of id.pngWidths) {
    const h = Math.max(1, Math.round((w * lk.height) / lk.width));
    for (const ground of [false, true]) {
      const path = `png/${id.slug}-${lk.name}-${v}-${w}` +
        `${ground ? "-ground" : ""}.png`;
      const im = render(layers(id, lk, v), lk.width, lk.height, w, h,
        ground ? groundHex(id, v) : undefined);
      const png = encodePng(im);
      out.push({ path, bytes: png,
        checks: [palettePng(id, path, png, { w, h, ground })] });
    }
  }
  return out;
}

export function logoFiles(id: Identity): { lockups: Lockup[];
  files: Made[] } {
  const files: Made[] = [];
  const lockups = lockupNames(id).map((n) => layout(id, n));
  for (const lk of lockups) {
    for (const v of VARIANTS) {
      files.push(svgFile(id, lk, v), pdfFile(id, lk, v),
        ...pngFiles(id, lk, v));
    }
  }
  return { lockups, files };
}

// Strokes and counters at the smallest sizes the identity states.
export function sizeChecks(id: Identity, lockups: Lockup[]): Check[] {
  return [...masterChecks(id), ...lockups.map((lk) => {
    const px = lk.name === "mark" ? id.minSize.iconPx : id.minSize.screenPx;
    const c = lk.content;
    const cmds = place(lk.items.flatMap((i) => i.cmds), 1, -c.x0, -c.y0);
    return legibleCheck(lk.name, cmds, c.x1 - c.x0, c.y1 - c.y0, px);
  })];
}

export function iconFiles(id: Identity): Made[] {
  const out: Made[] = [];
  for (const s of ICON_SIZES) {
    const im = iconImage(id, s.px, s.inset);
    const png = encodePng(im);
    const path = `icons/${s.name}`;
    out.push({ path, bytes: png, master: masterFor(id, s.px),
      checks: [palettePng(id, path, png,
        { w: s.px, h: s.px, ground: true })] });
  }
  const small = [16, 32, 48].map((n) => iconImage(id,
    n, n === 16 ? 0.04 : 0.06));
  const used = [16, 32, 48].map((n) => `${n}px: ${masterFor(id, n)}`);
  out.push({ path: "icons/favicon.ico", bytes: ico(small), checks: [],
    master: used.join("; ") });
  return out;
}
