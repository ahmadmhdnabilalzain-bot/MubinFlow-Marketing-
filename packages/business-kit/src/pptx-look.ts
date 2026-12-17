// The deck's look: five named layouts (title, section, text, list,
// contact) that carry the brand device and the reversed lockup. The
// pictures are made once per deck; the client edits text only.
import type PptxGenJS from "pptxgenjs";
import type { Identity } from "@payroll/marketing-brand-kit";
import { onGround, type Tokens } from "./design";
import { dataUri, devicePng, lockupPng } from "./look";
import type { View } from "./gate";

export const W = 13.333, H = 7.5;
const hex = (h: string) => h.replace("#", "");
const PX = 150;                     // device picture pixels per inch

export type DeckLook = { photo?: Buffer };
export type Ctx = { p: PptxGenJS; v: View; font: string; t: Tokens;
  rtl: boolean; look: DeckLook };

/** x for a box that starts at `x` from the reading edge. */
export const X = (c: Ctx, x: number, w: number): number =>
  c.rtl ? W - x - w : x;

const device = (id: Identity, kind: "orbit" | "crop", w: number, h: number,
  ground: string, s: number) => dataUri("image/png",
  devicePng(id, kind, Math.round(w * PX), Math.round(h * PX), ground, s));

const ph = (c: Ctx, name: string, x: number, y: number, w: number,
  h: number, size: number, colour: string, bold = false) => ({ placeholder: {
  options: { name, type: "body" as const, x: X(c, x, w), y, w, h,
    fontFace: c.font, fontSize: size, color: hex(colour), bold,
    align: c.rtl ? "right" as const : "left" as const,
    valign: "top" as const, rtlMode: c.rtl }, text: "" } });

export function masters(c: Ctx, id: Identity): void {
  const { t, p } = c, light = onGround(t, t.primary);
  const darkText = onGround(t, t.ink);
  const logo = lockupPng(id, c.v.lang, 150, light);
  const lw = 2.3, lh = lw * logo.h / logo.w;
  const mark = { image: { x: X(c, 0.9, lw), y: 0.6, w: lw, h: lh,
    data: dataUri("image/png", logo.bytes) } };
  const bar = (y: number, col: string) => ({ rect: { x: X(c, 0.9, 0.9), y,
    w: 0.9, h: 0.08, fill: { color: hex(col) } } });
  const bg = (img: string) => ({ image: { x: 0, y: 0, w: W, h: H,
    data: img } });
  const photo = c.look.photo ? [{ image: { x: X(c, W - 5.4, 5.4), y: 0,
    w: 5.4, h: H, sizing: { type: "cover" as const, w: 5.4, h: H },
    data: dataUri("image/jpeg", c.look.photo) } }] : [];
  const tw = c.look.photo ? W - 5.4 - 1.8 : W - 2.2;
  p.defineSlideMaster({ title: "TITLE", background: { color: hex(t.primary) },
    objects: [bg(device(id, "orbit", W, H, t.primary, 0.2)), ...photo, mark,
      bar(3.35, t.accent), ph(c, "title", 0.9, 3.6, tw, 1.7, 48, light, true),
      ph(c, "sub", 0.9, 5.4, tw, 1, 22, light)] });
  p.defineSlideMaster({ title: "SECTION", background: { color: hex(t.ink) },
    objects: [bg(device(id, "crop", W, H, t.ink, 0.12)), bar(2.7, t.accent),
      ph(c, "sub", 0.9, 1.7, 4, 0.9, 36, t.accent, true),
      ph(c, "title", 0.9, 3.0, 8, 2, 44, darkText, true)] });
  const side = device(id, "crop", 3.4, H, t.paper, 0.16);
  const rail = { image: { x: c.rtl ? 0 : W - 3.4, y: 0,
    w: 3.4, h: H, data: side } };
  for (const n of ["TEXT", "LIST"]) {
    p.defineSlideMaster({ title: n, background: { color: hex(t.paper) },
      objects: [...(n === "TEXT" ? [rail] : []), bar(1.55, t.accent),
        ph(c, "title", 0.9, 0.55, W - 2.2, 0.9, 32, t.primary, true),
        ph(c, "body", 0.9, 2.0, n === "TEXT" ? W - 6 : W - 2.2, 4.6, 20,
          t.ink)],
      slideNumber: { x: X(c, 0.9, 1), y: 6.95, w: 1, h: 0.3, fontFace:
        c.font, fontSize: 10, color: hex(t.primary) } });
  }
  p.defineSlideMaster({ title: "CONTACT", background: { color:
    hex(t.primary) }, objects: [bg(device(id, "orbit", W, H, t.primary,
    0.2)), mark, bar(1.9, t.accent), ph(c, "title", 0.9, 2.1, W - 2.2, 1,
    38, light, true), ph(c, "body", 0.9, 3.4, W - 3, 3.4, 20, light)] });
}

/** A card per list item, two columns, with its number in the accent. */
export function cards(c: Ctx, s: PptxGenJS.Slide, items: string[]): void {
  const w = (W - 2.2 - 0.4) / 2, h = 1.4, y0 = 2.0;
  items.forEach((text, i) => {
    const x = X(c, 0.9 + (i % 2) * (w + 0.4), w), y = y0 + (i / 2 | 0) * 1.6;
    s.addShape("roundRect" as never, { x, y, w, h, rectRadius: 0.1,
      fill: { color: hex(c.t.primary), transparency: 92 },
      line: { color: hex(c.t.primary), transparency: 80, width: 0.75 } });
    s.addShape("rect" as never, { x: c.rtl ? x + w - 0.08 : x, y, w: 0.08,
      h, fill: { color: hex(c.t.accent) }, line: { type: "none" } });
    s.addText(String(i + 1).padStart(2, "0"), { x: c.rtl ? x + w - 1 : x +
      0.25, y: y + 0.2, w: 0.75, h: 0.6, fontFace: c.font, fontSize: 24,
      bold: true, color: hex(c.t.accent), rtlMode: false });
    s.addText(text, { x: c.rtl ? x + 0.2 : x + 1.05, y: y + 0.15,
      w: w - 1.3, h: h - 0.3, fontFace: c.font, fontSize: 17,
      color: hex(c.t.ink), rtlMode: c.rtl, valign: "middle",
      align: c.rtl ? "right" : "left", lang: c.rtl ? "ar-AE" : "en-GB" });
  });
}
