// The editable card (LEDGER 4hy): the print card's own layout as an
// IDML file, so the client or any print shop can change the names later.
// Type is live text; the logo and QR are the print card's outlines.
// Fonts are named and never packed. It has not been opened in InDesign
// (org/settled/RULINGS.md), and its line to the client says so.
import { type Check, type Identity, loadRegistry }
  from "@payroll/marketing-brand-kit";
import { done } from "./checks";
import { type Tokens, tokensOf } from "./design";
import type { Font, Frame, PageSpec, ParaStyle, Template }
  from "./idml/model";
import { writeIdml } from "./idml/writer";
import type { Made } from "./kit-print";
import { MM } from "./page";
import { BLEED, CARD, CARD_SAFE, cmykOf, type Piece, type RecLine,
  type Rec } from "./print";
import { readZip } from "./zip";

export const EDITABLE = "print/card-editable.idml";
const HOW = "print/card-editable-how-to.txt";
const PT_MM = 1 / MM;
const AR = /\p{Script=Arabic}/u;

function fontOf(t: Tokens, line: RecLine): Font {
  const face = t[line.font];
  const id = AR.test(line.text) ? face.arabic ?? face.latin : face.latin;
  const f = loadRegistry().fonts.find((x) => x.id === id)!;
  return { family: f.family, style: f.style,
    ps: `${f.family.replace(/ /g, "")}-${f.style}` };
}

const swatchOf = (t: Tokens, hex: string): string =>
  hex === t.paper ? "CardPaper" : `CardInk${hex.slice(1)}`;

/** Where a line's frame runs to: the safe edge, or short of the QR. */
function textBox(rec: Rec, l: RecLine): { x: number; w: number } {
  const qr = l.role === "detail"
    ? rec.boxes.find((b) => b.role === "qr") : undefined;
  if (l.anchor === "right") {
    const stop = qr ? qr.xMm + qr.wMm + 3 : CARD_SAFE;
    return { x: stop, w: l.xMm - stop };
  }
  const stop = qr ? qr.xMm - 3 : CARD[0] - CARD_SAFE;
  return { x: l.xMm, w: stop - l.xMm };
}

function page(t: Tokens, name: string, pc: Piece,
  styles: Map<string, ParaStyle>): PageSpec {
  const rec = pc.rec!;
  const frames: Frame[] = pc.marks!.map((m, i) => ({ kind: "shape",
    paths: m.cmds, fill: swatchOf(t, m.hex), label: `Mark ${i + 1}` }));
  for (const l of rec.lines) {
    const font = fontOf(t, l), rtl = AR.test(l.text);
    const align = l.anchor === "right" ? "right" : "left";
    const style = `${l.role} ${font.ps} ${l.sizePt} ${align} `
      + swatchOf(t, l.hex);
    styles.set(style, { name: style, font, size: l.sizePt, align, rtl,
      leading: l.sizePt * 1.2, colour: swatchOf(t, l.hex) });
    const high = l.sizePt * PT_MM;
    frames.push({ kind: "text", ...textBox(rec, l),
      y: l.baselineMm - high * 0.93, h: high * 1.4, style, text: l.text,
      label: l.role });
  }
  return { name, w: CARD[0], h: CARD[1], frames };
}

function template(id: Identity, faces: [string, Piece][]): Template {
  const t = tokensOf(id), styles = new Map<string, ParaStyle>();
  const pages = faces.map(([name, pc]) => page(t, name, pc, styles));
  const hexes = new Set(faces.flatMap(([, pc]) =>
    [...pc.marks!, ...pc.rec!.lines].map((m) => m.hex)));
  return { title: `${id.name}: editable card`, rtl: false, trim: CARD,
    bleed: BLEED, safe: CARD_SAFE, facing: false,
    swatches: [...hexes].map((h) => ({ name: swatchOf(t, h),
      cmyk: cmykOf(h) as [number, number, number, number] })),
    styles: [...styles.values()], pages };
}

type Lang = "en" | "ar";
const HOW_TO: Record<Lang, (fonts: string) => string> = {
  en: (fonts) => "To change a name: open card-editable.idml in Adobe "
    + "InDesign (or give it to your print shop), type over the name and "
    + `export; it uses ${fonts}, free fonts that are named here and not `
    + "packed; it is not yet opened in InDesign by us, so check a proof "
    + "before printing.",
  ar: (fonts) => "لتغيير اسم: افتح الملف card-editable.idml في برنامج "
    + "Adobe InDesign (أو أعطه لمطبعتك)، واكتب الاسم الجديد مكان القديم "
    + `ثم صدّر الملف. الخطوط المستخدمة ${fonts}، وهي خطوط مجانية `
    + "مذكورة هنا وغير مرفقة. لم نفتح هذا الملف في InDesign بعد، فراجعوا "
    + "نسخة تجريبية قبل الطباعة.",
};

/** One line in each language the kit is in, and no other (5bf). */
const howTo = (t: Template, langs: Lang[]): string => {
  const fonts = [...new Set(t.styles.map((s) =>
    `${s.font.family} ${s.font.style}`))].join(", ");
  return langs.map((l) => `${HOW_TO[l](fonts)}\n`).join("");
};

/** The template and its line to the client. */
export function editableCard(id: Identity, faces: [string, Piece][]):
  Made[] {
  const t = template(id, faces);
  const langs = (["en", "ar"] as const).filter((l) =>
    faces.some(([, pc]) => pc.rec!.lang === l));
  return [{ path: EDITABLE, bytes: writeIdml(t), checks: [] },
    { path: HOW, bytes: Buffer.from(howTo(t, langs)), checks: [] }];
}

/** The kit's own check: the template is there, opens, and holds every
 * name as text. */
export function editableCheck(files: { path: string; bytes: Buffer }[],
  names: string[]): Check {
  const f = files.find((x) => x.path === EDITABLE);
  if (!f) return done("editable-card", [`${EDITABLE} is missing`]);
  const text = [...readZip(f.bytes)].filter(([n]) =>
    n.startsWith("Stories/")).map(([, b]) => b.toString("utf8")).join("");
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return done("editable-card", names.filter((n) =>
    !text.includes(`<Content>${esc(n)}</Content>`))
    .map((n) => `${EDITABLE}: the name "${n}" is not in it as text`),
  ["live text, every name"]);
}
