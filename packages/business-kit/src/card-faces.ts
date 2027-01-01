// The faces the editable card is made from: each element's place, size,
// colour and text, taken from whichever writer made the print files.
// HTML writer: the print card's own HTML, laid out by the print engine.
// Classic writer: the records its pages were drawn from.
import { Renderer } from "@takumi-rs/core";
import { fromHtml } from "@takumi-rs/helpers/html";
import type { Cmd, Identity } from "@payroll/marketing-brand-kit";
import { BLEED, CARD, CARD_SAFE } from "./card-size";
import { cardParts, type FaceOf, htmlFaces, htmlQr, type Parts }
  from "./card-parts";
import { tokensOf } from "./design";
import type { View } from "./gate";
import { cardFaces, type QrPlan } from "./kit-print";
import { MM, rect } from "./page";
import type { Piece, Rec, RecLine } from "./print";
import { qrCmds } from "./qr";
import { cardHtml } from "./takumi-cards";
import { fontsFor, pxOfMm } from "./takumi";

/** Outlines in points and type frames in millimetres, both from the
 *  trim's top left. */
export type EditLine = { role: string; text: string; font: "body" |
  "heading"; sizePt: number; hex: string; align: "left" | "right";
  rtl: boolean; leadingPt: number; x: number; y: number; w: number;
  h: number };
export type EditFace = { name: string; lang: string;
  marks: { cmds: Cmd[]; hex: string }[]; lines: EditLine[] };

type Laid = { width: number; height: number; transform: number[];
  children: Laid[]; runs: { y: number }[] };

const mmOfPx = (px: number): number => px / pxOfMm(1);
const PT_PX = 72 / 96;
const AR = /\p{Script=Arabic}/u;

async function layoutOf(id: Identity, html: string): Promise<Laid> {
  const t = tokensOf(id), r = new Renderer();
  for (const f of fontsFor(t.body, t.heading)) await r.registerFont(f.data);
  const { node, css } = fromHtml(html);
  return await r.measure(node, { width: Math.round(pxOfMm(CARD[0])),
    css }) as unknown as Laid;
}

/** Outlines drawn in CSS px inside a laid-out box, moved to points. */
function moved(cmds: Cmd[], at: Laid, kx: number, ky: number): Cmd[] {
  const x = (v: number) => mmOfPx(at.transform[4]! + v * kx) * MM;
  const y = (v: number) => mmOfPx(at.transform[5]! + v * ky) * MM;
  return cmds.map((c) => c.t === "Z" ? c
    : c.t === "M" || c.t === "L" ? { t: c.t, x: x(c.x), y: y(c.y) }
      : c.t === "Q" ? { t: c.t, x1: x(c.x1), y1: y(c.y1), x: x(c.x),
        y: y(c.y) }
        : { t: c.t, x1: x(c.x1), y1: y(c.y1), x2: x(c.x2), y2: y(c.y2),
          x: x(c.x), y: y(c.y) });
}

/** The QR's white square and dark modules, where the card puts them. */
function qrMarks(c: Parts, at: Laid, plan: QrPlan): EditFace["marks"] {
  const side = c.qr!.px;
  const k = side / (plan.qr.size + 8);
  return [{ hex: "#FFFFFF", cmds: moved(rect(0, 0, side, side, "").cmds,
    at, 1, 1) },
  { hex: "#000000", cmds: moved(qrCmds(plan.qr, 0, 0,
    (plan.qr.size + 8) * k), at, 1, 1) }];
}

async function htmlFace(id: Identity, f: FaceOf, plan: QrPlan | null,
  name: string): Promise<EditFace> {
  const c = cardParts(id, f.v, f.i, f.qr, f.face);
  const laid = await layoutOf(id, cardHtml(id, f.v, f.i, f.qr, f.face));
  const [mark, ...rest] = laid.children;
  const svg = mark!.children[0]!, bleed = -BLEED * MM;
  const marks = [{ hex: c.ground, cmds: rect(bleed, bleed,
    (CARD[0] + 2 * BLEED) * MM, (CARD[1] + 2 * BLEED) * MM, "").cmds },
  ...c.mark.items.map((i) => ({ hex: i.hex, cmds: moved(i.cmds, svg,
    svg.width / c.mark.w, svg.height / c.mark.h) }))];
  const lines = c.texts.map((x, n): EditLine => {
    const at = rest[n]!;
    return { role: x.role, text: x.text, font: "body",
      sizePt: x.sizePx * PT_PX, hex: x.hex, align: x.align, rtl: x.rtl,
      leadingPt: at.height * PT_PX, x: mmOfPx(at.transform[4]!),
      y: mmOfPx(at.transform[5]! + at.runs[0]!.y), w: mmOfPx(at.width),
      h: mmOfPx(at.height) };
  });
  if (c.qr) {
    marks.push(...qrMarks(c, rest[c.texts.length]!.children[0]!, plan!));
  }
  return { name, lang: c.lang, marks, lines };
}

export function htmlEditFaces(id: Identity, front: View,
  back: View | undefined, plan: QrPlan | null): Promise<EditFace[]> {
  return Promise.all(htmlFaces(front, back, htmlQr(plan)).map((f) =>
    htmlFace(id, f, plan,
      `${f.v.people[f.i]!.name}${back ? ` ${f.side}` : ""}`)));
}

/** Where a classic line's frame runs to: the safe edge, or short of the
 *  QR. */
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

function classicFace(name: string, pc: Piece): EditFace {
  const rec = pc.rec!;
  const lines = rec.lines.map((l): EditLine => {
    const high = l.sizePt / MM;
    return { role: l.role, text: l.text, font: l.font, sizePt: l.sizePt,
      hex: l.hex, align: l.anchor === "right" ? "right" : "left",
      rtl: AR.test(l.text), leadingPt: l.sizePt * 1.2,
      ...textBox(rec, l), y: l.baselineMm - high * 0.93, h: high * 1.4 };
  });
  return { name, lang: rec.lang, marks: pc.marks!, lines };
}

export const classicEditFaces = (id: Identity, front: View,
  back: View | undefined, plan: QrPlan | null): EditFace[] =>
  cardFaces(id, front, back, plan).map(([n, pc]) => classicFace(n, pc));
