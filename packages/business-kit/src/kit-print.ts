// Print files of the kit: letterheads, card faces and the QR on them.
import type { Check, Identity } from "@payroll/marketing-brand-kit";
import { printCheck, qrCheck } from "./file-checks";
import type { View } from "./gate";
import { type Piece, type Rec, MAX_CARD_QR_MM, cardFace, letterhead,
  printPdf } from "./print";
import { type Qr, encode, qrSvg, minSideMm } from "./qr";
import { KitRefused } from "./types";

/** The owner's largest card QR (LEDGER 4tb, item 92). */
export { MAX_CARD_QR_MM };

export type Made = { path: string; bytes: Buffer; checks: Check[] };

const text = (path: string, s: string, checks: Check[] = []): Made =>
  ({ path, bytes: Buffer.from(s), checks });

async function printFiles(base: string, pc: Piece, title: string,
  letter: boolean, notes: string[]): Promise<Made[]> {
  const out = printPdf(pc, title);
  notes.push(`${base}: ${out.note}`);
  const c = await printCheck(base, pc, out.rgb, letter);
  const files: Made[] = [{ path: `print/${base}.pdf`, bytes: out.rgb,
    checks: [c] }];
  if (out.cmyk) files.push({ path: `print/${base}-cmyk-pdfx3.pdf`,
    bytes: out.cmyk, checks: [] });
  return files;
}

export async function letterheads(id: Identity, views: View[],
  notes: string[]): Promise<Made[]> {
  const out: Made[] = [];
  for (const v of views) {
    out.push(...await printFiles(`letterhead-${v.lang}`, letterhead(id, v),
      `${v.name} letterhead`, true, notes));
  }
  return out;
}

export type QrPlan = { qr: Qr; sideMm: number; svg: Made };

/** The card QR: the site address, 10 to 14 mm, read back. */
export function cardQr(v: View): QrPlan | null {
  if (!v.web) return null;
  // the address with its scheme first; a longer one is encoded without
  // https:// (phone cameras open a bare domain) so the code, at error
  // correction M (the floor), still fits the owner's 14 mm
  let q = encode(v.web, "M");
  let sideMm = Math.max(10, Math.ceil(minSideMm(q)));
  if (sideMm > MAX_CARD_QR_MM) {
    q = encode(v.web.replace(/^https?:\/\//i, ""), "M");
    sideMm = Math.max(10, Math.ceil(minSideMm(q)));
  }
  if (sideMm > MAX_CARD_QR_MM) {
    throw new KitRefused([`the web address needs a ${sideMm} mm QR, over ` +
      `${MAX_CARD_QR_MM} mm: ask the client for a shorter address`]);
  }
  const svg = qrSvg(q, "#000000", "#FFFFFF");
  const check = qrCheck("site", q, svg, "#000000", "#FFFFFF", sideMm);
  return { qr: q, sideMm, svg: text("qr/site.svg", svg, [check]) };
}

/** What each card face is made of, for the card gates (LEDGER 4tb):
 * per confirmed person, the front and the back. No file is written. */
export function cardRecs(id: Identity, front: View, back: View | undefined,
  plan: QrPlan | null): { front: Rec; back?: Rec }[] {
  const face = (v: View, i: number) => cardFace(id, v, i, plan ? { qr:
    plan.qr, qrSideMm: plan.sideMm, face: "back" } : { face: "back" }).rec!;
  return front.people.map((_, i) => back ? {
    front: cardFace(id, front, i, { face: "front" }).rec!,
    back: face(back, i) } : { front: face(front, i) });
}

/** The pieces of each confirmed person's card: front then back in two
 * languages, one face with the QR in one. */
export function cardFaces(id: Identity, front: View,
  back: View | undefined, plan: QrPlan | null): [string, Piece][] {
  const qr = plan ? { qr: plan.qr, qrSideMm: plan.sideMm } : {};
  return front.people.flatMap((p, i): [string, Piece][] => back ? [
    [`${p.name} front`, cardFace(id, front, i, { face: "front" })],
    [`${p.name} back`, cardFace(id, back, i, { ...qr, face: "back" })]]
    : [[p.name, cardFace(id, front, i, { ...qr, face: "back" })]]);
}

/** Card faces for each confirmed person: in two languages, front in one
 * and back in the other with the QR; in one language, one face in it. */
export async function cards(id: Identity, front: View,
  back: View | undefined, plan: QrPlan | null, notes: string[]):
  Promise<Made[]> {
  const out: Made[] = [];
  const qr = plan ? { qr: plan.qr, qrSideMm: plan.sideMm } : {};
  for (let i = 0; i < front.people.length; i++) {
    const n = i + 1;
    if (!back) {
      out.push(...await printFiles(`card-${n}-${front.lang}`, cardFace(id,
        front, i, { ...qr, face: "back" }),
      `${front.people[i]!.name} card`, false, notes));
      continue;
    }
    const f = cardFace(id, front, i, { face: "front" });
    const b = cardFace(id, back, i, { ...qr, face: "back" });
    out.push(...await printFiles(`card-${n}-front-${front.lang}`, f,
      `${front.people[i]!.name} card front`, false, notes),
    ...await printFiles(`card-${n}-back-${back.lang}`, b,
      `${back.people[i]!.name} card back`, false, notes));
  }
  return out;
}
