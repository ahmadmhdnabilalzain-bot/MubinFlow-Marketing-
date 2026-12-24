// The kit's HTML/CSS writer path: profile pages, card faces and
// letterheads set by Takumi (shaped Arabic, kashida justification),
// each file read back by the same kind of checks as the classic path.
// The classic outline writer stays in kit-print.ts and profile-pdf.ts.
import { PDFDocument } from "pdf-lib";
import type { Check, Identity } from "@payroll/marketing-brand-kit";
import { allowedColours, done, secretCheck } from "./checks";
import { tokensOf } from "./design";
import { pdfCheck } from "./file-checks";
import type { View } from "./gate";
import { mm } from "./page";
import { type Made, type QrPlan } from "./kit-print";
import { label } from "./labels";
import { A4_MM, CARD_MM, cardHtml, cardPdf, letterheadHtml,
  letterheadPdf } from "./takumi-cards";
import { dataUri } from "./look";
import { type Justified, bilingualProfile, pageHtml }
  from "./takumi-profile";
import { SLUG_MM, withBleedAndMarks } from "./takumi-print";
import { fontsFor, htmlToPdf, measureHeight, pxOfMm } from "./takumi";

let probe: Promise<string | null> | undefined;

/** Why the HTML writer cannot run here, or null when it can. */
export function htmlWriterProblem(): Promise<string | null> {
  probe ??= htmlToPdf("<div>x</div>", [], 20, 20).then(
    () => null, (e: unknown) => (e as Error).message || "no reason given");
  return probe;
}

/** Same document, with a title, author and the signed date. */
export async function titled(pdf: Uint8Array, title: string, author: string,
  date: string): Promise<Buffer> {
  const d = await PDFDocument.load(pdf);
  d.setTitle(title);
  d.setAuthor(author);
  d.setCreationDate(new Date(`${date}T00:00:00Z`));
  d.setModificationDate(new Date(`${date}T00:00:00Z`));
  return Buffer.from(await d.save());
}

/** Every colour written in the HTML is a palette colour, black or
 *  white. */
function htmlColours(id: Identity, name: string, html: string): Check {
  const ok = allowedColours(id);
  const bad = [...new Set(html.match(/#[0-9a-fA-F]{6}\b/g) ?? [])]
    .filter((h) => !ok.has(h.toUpperCase()));
  return done(`colours-in-palette:${name}`, bad.map(
    (h) => `${name}: ${h} is not in the palette`), ["palette only"]);
}

/** The page holds its content: unconstrained, it is no taller than
 *  the page. */
async function htmlInside(id: Identity, name: string, html: string,
  wMm: number, hMm: number): Promise<Check> {
  const t = tokensOf(id);
  const need = await measureHeight(html, fontsFor(t.body, t.heading),
    pxOfMm(wMm));
  const bad = need > pxOfMm(hMm) + 1 ? [`${name}: the content needs ` +
    `${need.toFixed(0)} px, the page has ${pxOfMm(hMm).toFixed(0)} px`] : [];
  return done(`inside:${name}`, bad, ["content fits the page"]);
}

async function htmlChecks(id: Identity, name: string, html: string,
  held: string[], wMm: number, hMm: number): Promise<Check[]> {
  return [htmlColours(id, name, html), secretCheck(name, html, held),
    await htmlInside(id, name, html, wMm, hMm)];
}

/** The profile page of one edition, and the two page bilingual file
 *  when both editions are built. */
export async function htmlProfiles(id: Identity, vs: View[],
  held: string[], date: string, photo?: Buffer,
  detail?: Buffer): Promise<Made[]> {
  const t = tokensOf(id), fonts = fontsFor(t.body, t.heading);
  const look = {
    ...(photo ? { hero: dataUri("image/jpeg", photo) } : {}),
    ...(detail ? { detail: dataUri("image/jpeg", detail) } : {}) };
  const out: Made[] = [];
  for (const v of vs) {
    const stats: Justified = { lines: 0, bars: 0, short: 0 };
    const html = pageHtml(id, v, stats, look);
    const title = `${v.name}: ${label("profile", v.lang)}`;
    const pdf = await titled(await htmlToPdf(html, fonts, 210, 297),
      title, v.name, date);
    const l = v.lang, name = `profile-${l}`;
    out.push({ path: `profile/profile-${l}.pdf`, bytes: pdf, checks: [
      await pdfCheck(name, pdf, 1, mm(210), mm(297)),
      ...await htmlChecks(id, name, html, held, 210, 297),
      done(`kashida:${name}`, stats.short ? [`${name}: ${stats.short} ` +
        "Arabic lines the font cannot stretch to the column"] : [],
      [`${stats.lines} justified lines`])] });
  }
  const en = vs.find((v) => v.lang === "en");
  const ar = vs.find((v) => v.lang === "ar");
  if (en && ar) {
    const p = await bilingualProfile(id, en, ar, date, look);
    out.push({ path: "profile/profile-bilingual.pdf", bytes: p.pdf,
      checks: [await pdfCheck("profile-bilingual", p.pdf, 2, mm(210),
        mm(297))] });
  }
  return out;
}

const PT = 25.4 / 72;

/** Trim box is the trim size, the bleed box is 3 mm past it, and no
 *  type is under 6 pt. */
async function htmlPrintCheck(name: string, pdf: Buffer, html: string,
  trim: [number, number]): Promise<Check> {
  const bad: string[] = [];
  const pg = (await PDFDocument.load(pdf)).getPage(0);
  const t = pg.getTrimBox(), b = pg.getBleedBox();
  if (Math.abs(t.width * PT - trim[0]) > 0.1 ||
    Math.abs(t.height * PT - trim[1]) > 0.1) {
    bad.push(`${name}: TrimBox is wrong`);
  }
  if (Math.abs((b.width - t.width) * PT - 6) > 0.1) {
    bad.push(`${name}: the bleed is not 3 mm`);
  }
  const small = [...html.matchAll(/font-size:([\d.]+)px/g)]
    .some((m) => Number(m[1]) * 0.75 < 6);
  if (small) bad.push(`${name}: type under 6 pt`);
  return done(`print:${name}`, bad, ["3 mm bleed, trim box, type floor"]);
}

/** A print file: art at trim size on a sheet with 3 mm bleed and crop
 *  marks. Takumi writes RGB only, so there is no CMYK file. */
async function sheetOf(id: Identity, art: Uint8Array, name: string,
  title: string, author: string, date: string, size: [number, number],
  html: string, checks: Check[]): Promise<Made> {
  const t = tokensOf(id);
  const pdf = await titled(await withBleedAndMarks(art, t.paper),
    title, author, date);
  const w = mm(size[0] + 2 * SLUG_MM), h = mm(size[1] + 2 * SLUG_MM);
  return { path: `print/${name}.pdf`, bytes: pdf, checks: [
    await pdfCheck(name, pdf, 1, w, h),
    await htmlPrintCheck(name, pdf, html, size), ...checks] };
}

/** Card faces: in two languages, one each with the QR on the back; in
 *  one, a single face in it. */
export async function htmlCards(id: Identity, front: View,
  back: View | undefined,
  plan: QrPlan | null, held: string[], date: string): Promise<Made[]> {
  const out: Made[] = [];
  const qr = plan ? { svg: plan.svg.bytes.toString("utf8"),
    sideMm: plan.sideMm } : undefined;
  const [w, h] = CARD_MM;
  for (let i = 0; i < front.people.length; i++) {
    const faces: [View, "front" | "back", typeof qr][] = back
      ? [[front, "front", undefined], [back, "back", qr]]
      : [[front, "back", qr]];
    for (const [v, side, q] of faces) {
      const name = back ? `card-${i + 1}-${side}-${v.lang}`
        : `card-${i + 1}-${v.lang}`;
      const html = cardHtml(id, v, i, q, side);
      out.push(await sheetOf(id, await cardPdf(id, v, i, q, side), name,
        `${v.people[i]!.name} card ${back ? side : ""}`.trim(), v.name,
        date, [w, h],
        html, await htmlChecks(id, name, html, held, w, h)));
    }
  }
  return out;
}

export async function htmlLetterheads(id: Identity, vs: View[],
  held: string[], date: string): Promise<Made[]> {
  const out: Made[] = [];
  const [w, h] = A4_MM;
  for (const v of vs) {
    const name = `letterhead-${v.lang}`, html = letterheadHtml(id, v);
    out.push(await sheetOf(id, await letterheadPdf(id, v), name,
      `${v.name} letterhead`, v.name, date, [w, h],
      html, await htmlChecks(id, name, html, held, w, h)));
  }
  return out;
}
