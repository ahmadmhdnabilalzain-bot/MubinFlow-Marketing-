// Takumi (kane50613/takumi, MIT or Apache-2.0) as the HTML/CSS page
// engine: it shapes Arabic and sets bidirectional text itself, then
// writes a vector PDF (takumi-pdf) or a PNG (@takumi-rs/core). Fonts
// are the registry's own files, never system fonts. Print marks and
// bleed are not Takumi's job; see takumi-print.ts.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Renderer } from "@takumi-rs/core";
import { fromHtml } from "@takumi-rs/helpers/html";
import { render } from "takumi-pdf";
import { loadRegistry } from "@payroll/marketing-brand-kit";
import type { Face } from "./design";
import type { Item } from "./typeset";
import { opsPath } from "./svg-path";

// The brand kit does not export its font folder; the workspace
// layout is fixed, so it is reached by path.
const FONT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..",
  "..", "brand-kit", "fonts");

/** CSS px at 96 per inch, the unit the engine lays out in. */
export const pxOfMm = (v: number): number => (v * 96) / 25.4;

type FontData = { data: Buffer };

/** The registry files for the faces a piece uses, once each. Takumi
 *  falls back by script, so the Latin face draws Latin and digits
 *  and the Arabic face draws Arabic. */
export function fontsFor(...faces: Face[]): FontData[] {
  const reg = loadRegistry().fonts;
  const ids = new Set<string>();
  for (const f of faces) {
    ids.add(f.latin);
    if (f.arabic) ids.add(f.arabic);
  }
  return [...ids].map((id) => {
    const rec = reg.find((x) => x.id === id);
    if (!rec) throw new Error(`font ${id} is not in the registry`);
    return { data: readFileSync(join(FONT_DIR, rec.file)) };
  });
}

/** Filled outlines (points, y down) as an inline SVG string. */
export function svgOf(items: Item[], w: number, h: number): string {
  const paths = items.map((i) =>
    `<path d="${opsPath(i.cmds)}" fill="${i.hex}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" ` +
    `viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${paths}</svg>`;
}

export async function htmlToPdf(html: string, fonts: FontData[],
  widthMm: number, heightMm: number): Promise<Uint8Array> {
  return render(html, { fonts, margin: 0,
    size: { width: pxOfMm(widthMm), height: pxOfMm(heightMm) } });
}

export async function htmlToPng(html: string, fonts: FontData[],
  widthPx: number, heightPx: number, scale = 1): Promise<Buffer> {
  const r = new Renderer();
  for (const f of fonts) await r.registerFont(f.data);
  const { node, css } = fromHtml(html);
  return r.render(node, { width: widthPx, height: heightPx,
    devicePixelRatio: scale, format: "png", css });
}

/** The height the HTML needs at this width, in CSS px, when its own
 *  fixed height is taken off: more than the page means it overflows. */
export async function measureHeight(html: string, fonts: FontData[],
  widthPx: number): Promise<number> {
  const r = new Renderer();
  for (const f of fonts) await r.registerFont(f.data);
  const open = html.replace(/height:[\d.]+px;/, "");
  const { node, css } = fromHtml(open);
  const m = await r.measure(node, { width: Math.round(widthPx), css });
  return m.height;
}
