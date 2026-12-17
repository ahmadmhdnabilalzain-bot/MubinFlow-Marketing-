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
import { type Ctx, type DeckLook, cards, masters } from "./pptx-look";

export const MAX_CHARS = 520;   // per text box
export const MAX_ITEMS = 6;     // per list slide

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

const textOpts = (c: Ctx, name: string) => ({ placeholder: name,
  rtlMode: c.rtl, lang: c.rtl ? "ar-AE" : "en-GB",
  align: c.rtl ? "right" as const : "left" as const, fontFace: c.font });

function titleSlide(c: Ctx): void {
  const s = c.p.addSlide({ masterName: "TITLE" });
  s.addText(label("profile", c.v.lang), textOpts(c, "title"));
  s.addText(c.v.name, textOpts(c, "sub"));
}

function bodySlides(c: Ctx): void {
  const secs = sections(c.v), divide = secs.length >= 4;
  secs.forEach((sec, n) => {
    if (divide) {
      const d = c.p.addSlide({ masterName: "SECTION" });
      d.addText(String(n + 1).padStart(2, "0"), textOpts(c, "sub"));
      d.addText(sec.title, textOpts(c, "title"));
    }
    for (const b of sec.blocks) {
      const pages = b.k === "para" ? chunks(b.text).map((x) => [x])
        : b.k === "list" ? split(b.items)
          : split(b.rows.map(([k, v]) => `${k}: ${v}`));
      pages.forEach((lines, i) => {
        const master = b.k === "rows" ? "CONTACT" : b.k === "list" ? "LIST"
          : "TEXT";
        const s = c.p.addSlide({ masterName: master });
        s.addText(i === 0 ? sec.title : `${sec.title} (${i + 1})`,
          textOpts(c, "title"));
        if (b.k === "list") { cards(c, s, lines); return; }
        s.addText(lines.map((text) => ({ text, options: {
          breakLine: true, rtlMode: c.rtl, paraSpaceAfter: 10 } })),
        textOpts(c, "body"));
      });
    }
  });
}

const split = (xs: string[]): string[][] => {
  const out: string[][] = [];
  for (let i = 0; i < xs.length; i += MAX_ITEMS) {
    out.push(xs.slice(i, i + MAX_ITEMS));
  }
  return out;
};

export async function deckPptx(id: Identity, v: View,
  _logo?: Logo, look: DeckLook = {}): Promise<Buffer> {
  const t = tokensOf(id);
  const p = new PptxGenJS();
  p.layout = "LAYOUT_WIDE";
  p.title = `${v.name}: ${label("profile", v.lang)}`;
  p.author = v.name;
  p.company = v.name;
  p.rtlMode = v.dir === "rtl";
  const font = family(v.dir === "rtl" ? t.body.arabic ?? t.body.latin
    : t.body.latin);
  const c: Ctx = { p, v, font, t, rtl: v.dir === "rtl", look };
  masters(c, id);
  titleSlide(c);
  bodySlides(c);
  return Buffer.from(await p.write({ outputType: "nodebuffer" }) as Buffer);
}
