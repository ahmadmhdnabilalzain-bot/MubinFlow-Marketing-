// The deck as PPTX (PptxGenJS, MIT): one slide master with named
// layouts (TITLE, TEXT, LIST, CONTACT) built from placeholders, so
// the client edits text and the layout holds. Arabic decks are built
// right to left (paragraph direction, right alignment, Arabic font),
// not flipped copies. Long text is split across slides by a fixed
// budget, because a slide cannot be measured here.
import PptxGenJS from "pptxgenjs";
import type { Identity } from "@payroll/marketing-brand-kit";
import { family, tokensOf } from "./design";
import { sections } from "./content";
import type { View } from "./gate";
import { label } from "./labels";
import type { Logo } from "./docx-out";

export const MAX_CHARS = 520;   // per text box
export const MAX_ITEMS = 7;     // per list slide
const W = 13.333, H = 7.5;
const hex = (h: string) => h.replace("#", "");

export function chunks(text: string, max = MAX_CHARS): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of text.split(/\s+/).filter(Boolean)) {
    if (cur && cur.length + w.length + 1 > max) { out.push(cur); cur = w; }
    else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) out.push(cur);
  return out;
}

type Ctx = { p: PptxGenJS; v: View; font: string; ink: string;
  primary: string; accent: string; rtl: boolean };

function masters(c: Ctx, paper: string, logo?: Logo): void {
  const t = (name: string, x: number, y: number, w: number, h: number,
    size: number, colour: string, bold = false) => ({ placeholder: {
    options: { name, type: "body" as const, x, y, w, h, fontFace: c.font,
      fontSize: size, color: colour, bold, align: c.rtl ? "right" as const
        : "left" as const, valign: "top" as const, rtlMode: c.rtl },
    text: "" } });
  const bar = { rect: { x: c.rtl ? W - 0.5 : 0, y: 0, w: 0.5, h: H,
    fill: { color: hex(c.primary) } } };
  const img = logo ? [{ image: { x: c.rtl ? 0.5 : W - 2.5, y: 0.35, w: 2,
    h: 2 * logo.h / logo.w, data: `image/png;base64,${logo.bytes
      .toString("base64")}` } }] : [];
  const bg = { color: hex(paper) };
  const x = c.rtl ? 0.9 : 1.1, w = W - 2;
  c.p.defineSlideMaster({ title: "TITLE", background: bg,
    objects: [bar, ...img, t("title", x, 2.6, w, 1.4, 44, hex(c.primary),
      true), t("sub", x, 4.2, w, 1, 24, hex(c.ink))] });
  for (const n of ["TEXT", "LIST", "CONTACT"]) {
    c.p.defineSlideMaster({ title: n, background: bg,
      objects: [bar, ...img, t("title", x, 0.5, w - 2.4, 1, 32,
        hex(c.primary), true), t("body", x, 1.8, w, 4.8, 20,
        hex(c.ink))] });
  }
}

const textOpts = (c: Ctx, name: string) => ({ placeholder: name,
  rtlMode: c.rtl, lang: c.rtl ? "ar-AE" : "en-GB",
  align: c.rtl ? "right" as const : "left" as const, fontFace: c.font });

function titleSlide(c: Ctx): void {
  const s = c.p.addSlide({ masterName: "TITLE" });
  s.addText(label("profile", c.v.lang), textOpts(c, "title"));
  s.addText(c.v.name, textOpts(c, "sub"));
}

function bodySlides(c: Ctx): void {
  for (const sec of sections(c.v)) {
    for (const b of sec.blocks) {
      const pages = b.k === "para" ? chunks(b.text).map((x) => [x])
        : b.k === "list" ? split(b.items)
          : split(b.rows.map(([k, v]) => `${k}: ${v}`));
      pages.forEach((lines, i) => {
        const s = c.p.addSlide({ masterName: b.k === "rows" ? "CONTACT"
          : b.k === "list" ? "LIST" : "TEXT" });
        s.addText(i === 0 ? sec.title : `${sec.title} (${i + 1})`,
          textOpts(c, "title"));
        const bullets = b.k === "list";
        s.addText(lines.map((text) => ({ text, options: {
          breakLine: true, bullet: bullets, rtlMode: c.rtl,
          paraSpaceAfter: 8 } })), textOpts(c, "body"));
      });
    }
  }
}

const split = (xs: string[]): string[][] => {
  const out: string[][] = [];
  for (let i = 0; i < xs.length; i += MAX_ITEMS) {
    out.push(xs.slice(i, i + MAX_ITEMS));
  }
  return out;
};

export async function deckPptx(id: Identity, v: View,
  logo?: Logo): Promise<Buffer> {
  const t = tokensOf(id);
  const p = new PptxGenJS();
  p.layout = "LAYOUT_WIDE";
  p.title = `${v.name}: ${label("profile", v.lang)}`;
  p.author = v.name;
  p.company = v.name;
  p.rtlMode = v.dir === "rtl";
  const font = family(v.dir === "rtl" ? t.body.arabic ?? t.body.latin
    : t.body.latin);
  const c: Ctx = { p, v, font, ink: t.ink, primary: t.primary,
    accent: t.accent, rtl: v.dir === "rtl" };
  masters(c, t.paper, logo);
  titleSlide(c);
  bodySlides(c);
  return Buffer.from(await p.write({ outputType: "nodebuffer" }) as Buffer);
}
