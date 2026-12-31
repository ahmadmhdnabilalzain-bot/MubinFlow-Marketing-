// What is on an HTML card, once: the printed card and the editable IDML
// card are both built from this record, so neither can say otherwise.
import type { Identity } from "@payroll/marketing-brand-kit";
import { contrast } from "@payroll/marketing-brand-kit";
import { onGround, tokensOf } from "./design";
import type { View } from "./gate";
import type { QrPlan } from "./kit-print";
import { lockupItems } from "./page";
import { pxOfMm } from "./takumi";
import type { Item } from "./typeset";

export type CardQr = { svg: string; sideMm: number };
export type Face = "front" | "back";
export type Side = "left" | "right";

export type TextPart = { role: "name" | "title" | "detail"; text: string;
  sizePx: number; hex: string; rtl: boolean; align: Side;
  /** CSS line height, where the card sets one. */
  line?: number; top?: number; bottom?: number };

export type Parts = { ground: string; ink: string; dir: "ltr" | "rtl";
  lang: View["lang"];
  mark: { items: Item[]; w: number; h: number };
  texts: TextPart[];
  qr?: CardQr & { at: number; px: number; side: Side } };

const MARK_PX = 34;
const rtlText = (s: string): boolean => /[؀-ۿ]/.test(s);

export function cardParts(id: Identity, v: View, i: number, qr?: CardQr,
  face: Face = qr ? "back" : "front"): Parts {
  const t = tokensOf(id), p = v.people[i]!, dark = face === "front";
  const side: Side = v.dir === "rtl" ? "right" : "left";
  const light = onGround(t, t.primary), fg = dark ? light : t.ink;
  const rtl = v.dir === "rtl";
  const rows = [p.phone ?? v.phones[0]!, p.email ?? v.email, v.web ?? ""]
    .filter((x): x is string => !!x).map((r): TextPart => ({
      role: "detail", text: r, sizePx: 9, line: 1.5, hex: fg,
      rtl: rtlText(r), align: side }));
  const lockup = lockupItems(id, v.lang, 0, 0, MARK_PX,
    dark ? light : undefined);
  const titled = dark && contrast(t.accent, t.primary) >= 3;
  return { ground: dark ? t.primary : t.paper, ink: fg, dir: v.dir,
    lang: v.lang,
    mark: { items: lockup.items, w: lockup.width, h: MARK_PX },
    texts: [
      { role: "name", text: p.name, sizePx: 15, top: 14, rtl,
        align: side, hex: dark ? light : t.primary },
      { role: "title", text: p.title, sizePx: 10, bottom: 8, rtl,
        align: side, hex: titled ? t.accent : fg },
      ...rows],
    ...(qr ? { qr: { ...qr, at: pxOfMm(5),
      px: Math.round(pxOfMm(qr.sideMm)),
      side: rtl ? "left" as const : "right" as const } } : {}) };
}

export type FaceOf = { v: View; i: number; face: Face; qr?: CardQr;
  side: Face };

/** The faces the HTML writer prints: in two languages a front and a back
 *  with the QR; in one, a single face with it. */
export function htmlFaces(front: View, back: View | undefined,
  qr: CardQr | undefined): FaceOf[] {
  return front.people.flatMap((_, i): FaceOf[] => back
    ? [{ v: front, i, face: "front", side: "front" },
      { v: back, i, face: "back", side: "back", ...(qr ? { qr } : {}) }]
    : [{ v: front, i, face: "back", side: "back",
      ...(qr ? { qr } : {}) }]);
}

export const htmlQr = (plan: QrPlan | null): CardQr | undefined => plan
  ? { svg: plan.svg.bytes.toString("utf8"), sideMm: plan.sideMm }
  : undefined;
