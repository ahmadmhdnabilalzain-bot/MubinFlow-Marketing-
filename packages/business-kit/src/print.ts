// Print pieces: business card faces and a letterhead, as print PDFs
// with 3 mm bleed and trim marks (the brand kit's page writer). The
// RGB file is always made. The CMYK file marked PDF/X-3 by
// Ghostscript is made when the host has Ghostscript and its profile,
// as the brand kit does; we do not claim a validator has passed it.
import { spawnSync } from "node:child_process";
import { type Identity, type PrintJob, bundledProfile, buildPage,
  makePrintPdf } from "@payroll/marketing-brand-kit";
import { type Tokens, tokensOf } from "./design";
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

const bgFor = (t: Tokens, tw: number, th: number): Item =>
  rect(-mm(BLEED), -mm(BLEED), mm(tw + 2 * BLEED), mm(th + 2 * BLEED),
    t.paper);

function qrItem(q: Qr, x: number, y: number, side: number): Item {
  return { cmds: qrCmds(q, x, y, side), hex: "#000000" };
}

export type CardOpts = { qr?: Qr; qrSideMm?: number };

function contactLines(t: Tokens, v: View, i: number, x: number,
  room: number): Item[] {
  const p = v.people[i]!, a = v.dir === "rtl" ? "right" : "left";
  const rows = [p.phone ?? v.phones[0]!, p.email ?? v.email, v.web ?? ""];
  const out: Item[] = [];
  let y = mm(38);
  for (const r of rows.filter(Boolean)) {
    for (const ln of wrap(t.body, r, 7, room)) {
      out.push(...setLine(t.body, ln, 7, t.ink, x, y, a, v.dir));
      y += 9;
    }
  }
  return out;
}

/** One face of a card: 85 x 55 mm, trim coordinates in points. */
export function cardFace(id: Identity, v: View, i: number,
  o: CardOpts = {}): Piece {
  const t = tokensOf(id), [tw, th] = CARD, rtl = v.dir === "rtl";
  const p = v.people[i]!, m = mm(7), W = mm(tw);
  const x = rtl ? W - m : m, a = rtl ? "right" : "left";
  const art: Item[] = [];
  art.push(...lockupItems(id, v.lang, x, m, mm(9), undefined, rtl).items);
  art.push(...setLine(t.heading, p.name, 11, t.primary, x, mm(26), a,
    v.dir));
  art.push(...setLine(t.body, p.title, 7.5, t.ink, x, mm(30.5), a, v.dir));
  const room = mm(tw) - 2 * m - (o.qr ? mm(o.qrSideMm ?? 20) + mm(3) : 0);
  art.push(...contactLines(t, v, i, x, room));
  if (o.qr) {
    const side = mm(o.qrSideMm ?? 20);
    const qx = rtl ? m : W - m - side;
    art.push(qrItem(o.qr, qx, mm(th) - m - side + mm(2), side));
  }
  const band = rect(-mm(BLEED), mm(th - 2), mm(tw + 2 * BLEED),
    mm(2 + BLEED), t.primary);
  const page: Page = { w: W, h: mm(th),
    items: [bgFor(t, tw, th), band, ...art] };
  return { page, art, trim: CARD, minTypePt: 7 };
}

/** A4 letterhead: mark at the top, one details line at the foot. */
export function letterhead(id: Identity, v: View): Piece {
  const t = tokensOf(id), [tw, th] = A4MM, rtl = v.dir === "rtl";
  const m = mm(20), W = mm(tw), x = rtl ? W - m : m;
  const a = rtl ? "right" : "left";
  const art = lockupItems(id, v.lang, x, mm(14), mm(14), undefined, rtl)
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
  const page: Page = { w: W, h: mm(th), items: [bgFor(t, tw, th), ...art] };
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
