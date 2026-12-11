// The company profile as a multi-page PDF, one edition per language.
// A4, outlines only. The cover reads the signed identity; the pages
// read the gated view. Both editions are built natively, not mirrored.
import type { Identity } from "@payroll/marketing-brand-kit";
import { type Tokens, onGround, tokensOf } from "./design";
import { sections } from "./content";
import type { View } from "./gate";
import { label } from "./labels";
import { Flow } from "./flow";
import { type Page, lockupItems, mm, rect } from "./page";
import { setLine, wrap } from "./typeset";
import { type Meta, writePdf } from "./pdf-out";

const A4: [number, number] = [mm(210), mm(297)];

function cover(id: Identity, v: View, t: Tokens): Page {
  const [w, h] = A4;
  const rtl = v.dir === "rtl";
  const top = h * 0.24, band = h * 0.3, m = mm(18);
  const p: Page = { w, h, items: [rect(0, 0, w, h, t.paper),
    rect(0, top, w, band, t.primary)] };
  p.items.push(...lockupItems(id, v.lang, rtl ? w - m : m, m, mm(18),
    undefined, rtl).items);
  const light = onGround(t, t.primary);
  const x = rtl ? w - m : m, a = rtl ? "right" : "left";
  p.items.push(...setLine(t.heading, label("profile", v.lang), 34,
    light, x, top + band - mm(12), a, v.dir));
  wrap(t.heading, v.name, 20, w - 2 * m).forEach((ln, i) => {
    p.items.push(...setLine(t.heading, ln, 20, t.primary, x,
      top + band + mm(22) + i * 26, a, v.dir));
  });
  p.items.push(rect(rtl ? w - m - mm(14) : m, top + band + mm(8), mm(14),
    3, t.accent));
  return p;
}

function furniture(id: Identity, v: View, t: Tokens) {
  return (p: Page): void => {
    const [w, h] = A4, m = mm(18), rtl = v.dir === "rtl";
    p.items.push(rect(0, 0, w, h, t.paper));
    p.items.push(...lockupItems(id, v.lang, rtl ? w - m : m, mm(10),
      mm(8), undefined, rtl).items);
    p.items.push(rect(m, h - mm(14), w - 2 * m, 0.6, t.accent));
  };
}

export function profilePages(id: Identity, v: View): Page[] {
  const t = tokensOf(id), [w, h] = A4;
  const flow = new Flow({ w, h, margin: mm(18), top: mm(34),
    bottom: mm(20), dir: v.dir }, t, furniture(id, v, t));
  for (const s of sections(v)) flow.section(s);
  return [cover(id, v, t), ...flow.pages];
}

export async function profilePdf(id: Identity, v: View,
  date: string): Promise<Buffer> {
  const meta: Meta = { title: `${v.name}: ${label("profile", v.lang)}`,
    author: v.name, subject: label("profile", v.lang), date };
  return writePdf(profilePages(id, v), meta);
}
