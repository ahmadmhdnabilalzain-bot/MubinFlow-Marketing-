// A proof PDF of a template through the existing PDF writer: the same
// pages, sizes and frames, with the signed identity's colours and type.
import type { Identity } from "@payroll/marketing-brand-kit";
import { type Tokens, tokensOf } from "../design";
import { type Page, mm, rect } from "../page";
import { writePdf } from "../pdf-out";
import { setLine, wrap, type Item } from "../typeset";
import type { Template } from "./model";

const SIZE: Record<string, number> = { Display: 28, Heading: 16,
  Subhead: 10, Body: 9, Small: 7, Contact: 8 };

const colourFor = (t: Tokens, name: string): string =>
  ({ Primary: t.primary, Accent: t.accent, Ink: t.ink,
    Light: t.paper } as Record<string, string>)[name] ?? t.ink;

export function templatePages(t: Template, id: Identity): Page[] {
  const tk = tokensOf(id), rtl = t.rtl;
  return t.pages.map((p) => {
    const items: Item[] = [rect(-mm(t.bleed), -mm(t.bleed),
      mm(p.w + 2 * t.bleed), mm(p.h + 2 * t.bleed), tk.paper)];
    for (const f of p.frames) {
      if (f.kind === "rect") {
        items.push(rect(mm(f.x), mm(f.y), mm(f.w), mm(f.h),
          colourFor(tk, f.fill)));
        continue;
      }
      const size = SIZE[f.style] ?? 9, face = f.style === "Body" ||
        f.style === "Small" || f.style === "Contact" ? tk.body : tk.heading;
      let y = mm(f.y) + size;
      for (const ln of f.text.split("\n")) {
        for (const w of wrap(face, ln, size, mm(f.w))) {
          items.push(...setLine(face, w, size, tk.ink,
            rtl ? mm(f.x + f.w) : mm(f.x), y, rtl ? "right" : "left",
            rtl ? "rtl" : "ltr"));
          y += size * 1.3;
        }
      }
    }
    return { w: mm(p.w), h: mm(p.h), items };
  });
}

export const templatePdf = (t: Template, id: Identity): Promise<Buffer> =>
  writePdf(templatePages(t, id), { title: t.title, author: "MubinFlow",
    subject: "Template proof", date: "2026-12-11" });
