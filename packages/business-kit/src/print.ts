// Print pieces: business card faces and a letterhead, as print PDFs
// with 3 mm bleed and trim marks (the brand kit's page writer). The
// RGB file is always made. The CMYK file marked PDF/X-3 by
// Ghostscript is made when the host has Ghostscript and its profile,
// as the brand kit does; we do not claim a validator has passed it.
import { spawnSync } from "node:child_process";
import { type Identity, type PrintJob, bundledProfile, buildPage,
  makePrintPdf } from "@payroll/marketing-brand-kit";
import { type Face, type Tokens, onGround, tokensOf } from "./design";
import { deviceItems } from "./look";
import { contrast } from "@payroll/marketing-brand-kit";
import type { View } from "./gate";
import { phoneRun } from "./gate";
import { label } from "./labels";
import { MM, type Page, lockupItems, mm, pageOps, rect } from
  "./page";
import { bbox_ } from "./page-geom";
import { type Qr, qrCmds } from "./qr";
import { type Anchor, type Item, setLine, wrap } from "./typeset";

export const BLEED = 3, SAFE = 5;
/** A business card keeps 6 mm; every other printed item keeps SAFE. */
export const CARD_SAFE = 6;
export const MAX_CARD_QR_MM = 14;
/** The UAE business card: 90 x 50 mm trim, 3 mm bleed, 5 mm safe. */
export const CARD: [number, number] = [90, 50];
export const A4MM: [number, number] = [210, 297];

/** One line of type of a card face, in millimetres (y down; `baselineMm`
 * is the baseline). The card gates (LEDGER 4tb) read these records. */
export type RecLine = { role: "name" | "title" | "detail"; text: string;
  sizePt: number; anchor: Anchor; xMm: number; baselineMm: number;
  widthMm: number; hex: string; font: "heading" | "body";
  /** Letter spacing in em (the generator sets none) and underline. */
  tracking: number; underline: boolean };
export type RecBox = { role: "logo" | "qr" | "plate" | "band" | "rule"
  | "pattern"; xMm: number; yMm: number; wMm: number; hMm: number;
  hex?: string };
/** What a card face is made of: the lines, the boxes, the ground. */
export type Rec = { face: "front" | "back"; dir: "ltr" | "rtl";
  lang: string; trimMm: [number, number]; ground: string;
  lines: RecLine[]; boxes: RecBox[];
  /** CMYK percent of every colour of the face (a plain conversion: the
   * printer proofs it), the art as vector paths, and any alpha. */
  cmyk: Record<string, number[]>; vector: boolean; alpha: boolean };

/** C, M, Y, K percent of a #rrggbb colour (plain conversion). */
export function cmykOf(hex: string): number[] {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)
    / 255);
  const k = 1 - Math.max(r!, g!, b!);
  if (k >= 1) return [0, 0, 0, 100];
  return [...[r!, g!, b!].map((v) => (1 - v - k) / (1 - k) * 100), k * 100]
    .map((v) => Math.round(v));
}

export type Piece = { page: Page; art: Item[]; trim: [number, number];
  minTypePt: number; rec?: Rec };

const inMm = (items: Item[]): { x: number; y: number; w: number;
  h: number } => {
  const b = bbox_(items.flatMap((i) => i.cmds));
  return b ? { x: b.x0 / MM, y: b.y0 / MM, w: (b.x1 - b.x0) / MM,
    h: (b.y1 - b.y0) / MM } : { x: 0, y: 0, w: 0, h: 0 };
};

const bgFor = (hex: string, tw: number, th: number): Item =>
  rect(-mm(BLEED), -mm(BLEED), mm(tw + 2 * BLEED), mm(th + 2 * BLEED),
    hex);
const clipOf = (tw: number, th: number): [number, number, number, number] =>
  [-mm(BLEED), -mm(BLEED), mm(tw + 2 * BLEED), mm(th + 2 * BLEED)];

function qrItem(q: Qr, x: number, y: number, side: number, hex: string):
  Item {
  return { cmds: qrCmds(q, x, y, side), hex };
}

export type CardOpts = { qr?: Qr; qrSideMm?: number;
  face?: "front" | "back";
  /** The front of a one-language two-face card: the logo alone, large,
   * so that the two faces differ (ban 8). */
  logoOnly?: boolean };

/** Sets a line and records it (millimetres) for the card gates. */
function put(rec: Rec, role: RecLine["role"], face: Face, heading: Face,
  text: string, size: number, hex: string, x: number, y: number, a: Anchor,
  dir: "ltr" | "rtl"): Item[] {
  const items = setLine(face, text, size, hex, x, y, a, dir);
  rec.lines.push({ role, text, sizePt: size, anchor: a, xMm: x / MM,
    baselineMm: y / MM, widthMm: inMm(items).w, hex, font: face === heading
      ? "heading" : "body", tracking: 0, underline: false });
  return items;
}

/** Moves items sideways so their ink starts exactly on the reading edge
 * `x` (the left for LTR, the right for RTL): one axis for logo and type
 * (item 9). */
function flushTo(items: Item[], x: number, rtl: boolean): Item[] {
  const b = bbox_(items.flatMap((i) => i.cmds));
  if (!b) return items;
  const d = rtl ? x - b.x1 : x - b.x0;
  return items.map((i) => ({ hex: i.hex, cmds: i.cmds.map((c) => c.t === "Z"
    ? c : c.t === "C" ? { ...c, x: c.x + d, x1: c.x1 + d, x2: c.x2 + d }
      : c.t === "Q" ? { ...c, x: c.x + d, x1: c.x1 + d }
        : { ...c, x: c.x + d }) }));
}

const boxOf = (role: RecBox["role"], b: ReturnType<typeof inMm>,
  hex?: string): RecBox => ({ role, xMm: b.x, yMm: b.y, wMm: b.w, hMm: b.h,
  ...(hex ? { hex } : {}) });

function contactLines(t: Tokens, v: View, i: number, x: number,
  room: number, colour: string, rec: Rec): Item[] {
  const p = v.people[i]!, a: Anchor = v.dir === "rtl" ? "right" : "left";
  const size = v.dir === "rtl" ? 7.5 : 7;
  // the address as a person says it: no https:// or www. (item 51)
  const web = (v.web ?? "").replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "").replace(/\/$/, "");
  const rows = [p.phone ?? v.phones[0]!, p.email ?? v.email, web];
  const out: Item[] = [];
  let y = mm(32.5);
  for (const r of rows.filter(Boolean)) {
    for (const ln of wrap(t.body, r, size, room)) {
      out.push(...put(rec, "detail", t.body, t.heading, ln, size, colour, x,
        y, a, v.dir));
      y += 9;
    }
  }
  return out;
}

/** The logo alone, centred on the main colour. */
function logoFace(id: Identity, v: View, rec: Rec, ground: string,
  fg: string): Piece {
  const [tw, th] = CARD, h = mm(14);
  const wide = lockupItems(id, v.lang, 0, 0, h, fg, false, true).width;
  const art = lockupItems(id, v.lang, (mm(tw) - wide) / 2,
    (mm(th) - h) / 2, h, fg, false, true).items;
  rec.boxes.push(boxOf("logo", inMm(art)));
  for (const hex of [ground, fg]) rec.cmyk[hex] = cmykOf(hex);
  const page: Page = { w: mm(tw), h: mm(th), items: [bgFor(ground, tw, th),
    ...art], clip: clipOf(tw, th) };
  return { page, art, trim: CARD, rec, minTypePt: 12 };
}

/** One face of a card: 90 x 50 mm, trim coordinates in points. The
 * front is the main colour with the reversed lockup; the back is paper,
 * with the QR clear of the type. No band, rule, border or pattern is
 * drawn (the card bans, LEDGER 4tb), and the face records what it is
 * made of (`rec`) for the card gates. */
export function cardFace(id: Identity, v: View, i: number,
  o: CardOpts = {}): Piece {
  const t = tokensOf(id), [tw, th] = CARD, rtl = v.dir === "rtl";
  const p = v.people[i]!, m = mm(7), W = mm(tw);
  const x = rtl ? W - m : m, a: Anchor = rtl ? "right" : "left";
  const dark = (o.face ?? (o.qr ? "back" : "front")) === "front";
  // two colours on both faces (LEDGER 4tb 76, 87): the ink (the brand
  // primary when it holds 7:1 on the paper, else the deep ink) and the
  // paper; the front turns them over, the back keeps them
  const ink = contrast(t.primary, t.paper) >= 7 ? t.primary : t.ink;
  const ground = dark ? ink : t.paper, fg = dark ? t.paper : ink;
  const rec: Rec = { face: dark ? "front" : "back", dir: v.dir,
    lang: v.lang, trimMm: [tw, th], ground, lines: [], boxes: [],
    cmyk: {}, vector: true, alpha: false };
  if (o.logoOnly) return logoFace(id, v, rec, ground, fg);
  const art: Item[] = [], plate: Item[] = [];
  const lock = flushTo(lockupItems(id, v.lang, x, mm(6), mm(7.5), fg, rtl,
    true).items, x, rtl);
  art.push(...lock);
  rec.boxes.push(boxOf("logo", inMm(lock)));
  art.push(...put(rec, "name", t.heading, t.heading, p.name, 12, fg, x,
    mm(21), a, v.dir));
  art.push(...put(rec, "title", t.body, t.heading, p.title, rtl ? 8 : 7.5,
    fg, x, mm(26), a, v.dir));
  const room = mm(tw) - 2 * m - (o.qr ? mm(o.qrSideMm ?? 14) + mm(3) : 0);
  art.push(...contactLines(t, v, i, x, room, fg, rec));
  if (o.qr) {
    const side = mm(o.qrSideMm ?? 14);
    const qx = rtl ? m : W - m - side;
    const qy = mm(th) - m - side, q = mm(2.5);
    const pl = rect(qx - q, qy - q, side + 2 * q, side + 2 * q, t.paper);
    plate.push(pl);
    art.push(qrItem(o.qr, qx, qy, side, ink));
    rec.boxes.push(boxOf("qr", { x: qx / MM, y: qy / MM, w: side / MM,
      h: side / MM }, ink));
  }
  for (const h of new Set([ground, ...rec.lines.map((l) => l.hex),
    ...rec.boxes.flatMap((b) => (b.hex ? [b.hex] : []))])) {
    rec.cmyk[h] = cmykOf(h);
  }
  const page: Page = { w: W, h: mm(th), items: [bgFor(ground, tw, th),
    ...plate, ...art], clip: clipOf(tw, th) };
  return { page, art, trim: CARD, rec,
    minTypePt: Math.min(...rec.lines.map((l) => l.sizePt)) };
}

/** A4 letterhead: mark at the top, one details line at the foot. */
export function letterhead(id: Identity, v: View): Piece {
  const t = tokensOf(id), [tw, th] = A4MM, rtl = v.dir === "rtl";
  const m = mm(20), W = mm(tw), x = rtl ? W - m : m;
  const a = rtl ? "right" : "left";
  const art = lockupItems(id, v.lang, x, mm(16), mm(14), undefined, rtl)
    .items;
  const bits = [v.name, v.address, phoneRun(v, v.phones[0]!), v.email, v.web]
    .filter((s): s is string => !!s);
  const line = bits.join("  |  ");
  const lines = wrap(t.body, line, 7, W - 2 * m);
  const legal = [v.licence && `${label("licence", v.lang)}: ${v.licence}`,
    v.trn && `${label("trn", v.lang)}: ${v.trn}`].filter(Boolean)
    .join("  |  ");
  const rows = legal ? [...lines, ...wrap(t.body, legal, 6, W - 2 * m)]
    : lines;
  const top = mm(th - 14) - (rows.length - 1) * 9;
  rows.forEach((ln, k) => art.push(...setLine(t.body, ln, k < lines.length
    ? 7 : 6, t.ink, x, top + k * 9, a, v.dir)));
  art.push(rect(m, top - 14, W - 2 * m, 0.6, t.accent));
  const b = mm(BLEED), top0 = rect(-b, -b, mm(tw) + 2 * b, mm(7) + b,
    t.primary);
  const edge = rect(-b, mm(7), mm(tw) + 2 * b, mm(1.2), t.accent);
  const foot = rect(-b, mm(th - 3), mm(tw) + 2 * b, mm(3) + b, t.primary);
  const deco = deviceItems(id, "orbit", -b, -b, mm(tw) + 2 * b, mm(7) + b,
    t.primary, 0.2);
  const page: Page = { w: W, h: mm(th), items: [bgFor(t.paper, tw, th),
    top0, edge, foot, ...art], deco,
    clip: [-b, -b, mm(tw) + 2 * b, mm(7) + b] };
  return { page, art, trim: A4MM, minTypePt: legal ? 6 : 7 };
}

export type PrintOut = { rgb: Buffer; cmyk?: Buffer;
  note: string };

export function hasGhostscript(): boolean {
  const r = spawnSync("gs", ["--version"], { stdio: "ignore" });
  return r.status === 0;
}

export function printPdf(pc: Piece, title: string): PrintOut {
  const job: PrintJob = { trimW: pc.trim[0], trimH: pc.trim[1],
    bleed: BLEED, marks: true, art: pageOps(pc.page), images: [] };
  const rgb = buildPage(job);
  try {
    if (!hasGhostscript()) throw new Error("no Ghostscript");
    return { rgb, cmyk: makePrintPdf(job, title, bundledProfile()),
      note: "CMYK file marked PDF/X-3 by Ghostscript with its own CMYK "
        + "profile, not FOGRA51 or 52; no validator has passed it. Ask "
        + "the printer for their own spec first." };
  } catch {
    return { rgb, note: "RGB print PDF with bleed and marks. No CMYK " +
      "file: Ghostscript or its profile is missing on this host." };
  }
}
