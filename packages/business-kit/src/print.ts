// Print pieces: business card faces and a letterhead, as print PDFs
// with 3 mm bleed and trim marks (the brand kit's page writer). The
// RGB file is always made. The CMYK file marked PDF/X-3 by
// Ghostscript is made when the host has Ghostscript and its profile,
// as the brand kit does; we do not claim a validator has passed it.
import { spawnSync } from "node:child_process";
import { type Identity, type PrintJob, bundledProfile, buildPage,
  makePrintPdf } from "@payroll/marketing-brand-kit";
import { type Tokens, onGround, tokensOf } from "./design";
import { deviceItems } from "./look";
import { contrast } from "@payroll/marketing-brand-kit";
import type { View } from "./gate";
import { label } from "./labels";
import { type Page, lockupItems, mm, pageOps, rect } from
  "./page";
import { type Qr, qrCmds } from "./qr";
import { type Item, setLine, wrap } from "./typeset";

export const BLEED = 3, SAFE = 5;
export const CARD: [number, number] = [85, 55];
export const A4MM: [number, number] = [210, 297];

export type Piece = { page: Page; art: Item[]; trim: [number, number];
  minTypePt: number };

const bgFor = (hex: string, tw: number, th: number): Item =>
  rect(-mm(BLEED), -mm(BLEED), mm(tw + 2 * BLEED), mm(th + 2 * BLEED),
    hex);
const clipOf = (tw: number, th: number): [number, number, number, number] =>
  [-mm(BLEED), -mm(BLEED), mm(tw + 2 * BLEED), mm(th + 2 * BLEED)];

function qrItem(q: Qr, x: number, y: number, side: number): Item {
  return { cmds: qrCmds(q, x, y, side), hex: "#000000" };
}

export type CardOpts = { qr?: Qr; qrSideMm?: number;
  face?: "front" | "back" };

function contactLines(t: Tokens, v: View, i: number, x: number,
  room: number, colour: string): Item[] {
  const p = v.people[i]!, a = v.dir === "rtl" ? "right" : "left";
  const rows = [p.phone ?? v.phones[0]!, p.email ?? v.email, v.web ?? ""];
  const out: Item[] = [];
  let y = mm(38);
  for (const r of rows.filter(Boolean)) {
    for (const ln of wrap(t.body, r, 7, room)) {
      out.push(...setLine(t.body, ln, 7, colour, x, y, a, v.dir));
      y += 9;
    }
  }
  return out;
}

/** One face of a card: 85 x 55 mm, trim coordinates in points. The
 * front is the main colour with the brand device and the reversed
 * lockup; the back is paper, with the QR clear of the pattern. */
export function cardFace(id: Identity, v: View, i: number,
  o: CardOpts = {}): Piece {
  const t = tokensOf(id), [tw, th] = CARD, rtl = v.dir === "rtl";
  const p = v.people[i]!, m = mm(7), W = mm(tw);
  const x = rtl ? W - m : m, a = rtl ? "right" : "left";
  const dark = (o.face ?? (o.qr ? "back" : "front")) === "front";
  const light = onGround(t, t.primary);
  const fg = dark ? light : t.ink, nameC = dark ? light : t.primary;
  const titleC = dark && contrast(t.accent, t.primary) >= 3 ? t.accent : fg;
  const art: Item[] = [], plate: Item[] = [];
  art.push(...lockupItems(id, v.lang, x, m, mm(9), dark ? light : undefined,
    rtl).items);
  const big = dark ? 13 : 11;
  art.push(...setLine(t.heading, p.name, big, nameC, x, mm(25), a, v.dir));
  art.push(...setLine(t.body, p.title, 7.5, titleC, x, mm(30.5), a, v.dir));
  if (dark) {
    const rx = rtl ? W - m - mm(10) : m;
    art.push(rect(rx, mm(34), mm(10), 0.9, t.accent));
  }
  const room = mm(tw) - 2 * m - (o.qr ? mm(o.qrSideMm ?? 20) + mm(3) : 0);
  art.push(...contactLines(t, v, i, x, room, fg));
  if (o.qr) {
    const side = mm(o.qrSideMm ?? 20);
    const qx = rtl ? m : W - m - side;
    const qy = mm(th) - m - side + mm(2), q = mm(2.5);
    plate.push(rect(qx - q, qy - q, side + 2 * q, side + 2 * q, t.paper));
    art.push(qrItem(o.qr, qx, qy, side));
  }
  const ground = dark ? t.primary : t.paper, b = mm(BLEED);
  const deco = dark ? deviceItems(id, "crop", rtl ? -b : W * 0.45, -b,
    W * 0.55 + b, mm(th) + 2 * b, ground, 0.17, 1.3) :
    deviceItems(id, "crop", rtl ? W / 2 : -b,
    -b, W / 2 + b, mm(th) + 2 * b, ground, 0.1);
  const band = dark ? rect(-b, mm(th - 1.2), mm(tw) + 2 * b, mm(1.2) + b,
    t.accent) : rect(-b, mm(th - 2), mm(tw + 2 * BLEED), mm(2 + BLEED),
    t.primary);
  const page: Page = { w: W, h: mm(th), items: [bgFor(ground, tw, th), band,
    ...plate, ...art], deco, clip: clipOf(tw, th) };
  return { page, art, trim: CARD, minTypePt: 7 };
}

/** A4 letterhead: mark at the top, one details line at the foot. */
export function letterhead(id: Identity, v: View): Piece {
  const t = tokensOf(id), [tw, th] = A4MM, rtl = v.dir === "rtl";
  const m = mm(20), W = mm(tw), x = rtl ? W - m : m;
  const a = rtl ? "right" : "left";
  const art = lockupItems(id, v.lang, x, mm(16), mm(14), undefined, rtl)
    .items;
  const bits = [v.name, v.address, v.phones[0], v.email, v.web]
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
      note: "CMYK file marked PDF/X-3 by Ghostscript; no validator has " +
        "passed it. Ask the printer for their own spec first." };
  } catch {
    return { rgb, note: "RGB print PDF with bleed and marks. No CMYK " +
      "file: Ghostscript or its profile is missing on this host." };
  }
}
