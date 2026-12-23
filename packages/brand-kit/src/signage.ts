// Signage and vehicle artwork: four scaled vector flats (fascia sign,
// a-frame board, door vinyl, van side). Each flat is drawn at a stated
// scale (1:10 means 10 mm of sign per 1 mm of file) and the sign
// maker's real size is written beside it, in the file and in a note.
// The logo keeps its full clear space inside the panel on every side.
// Artwork is outlines only; the PDF is DeviceCMYK, not PDF/X. Sign
// sizes are our working defaults: the sign maker's own template wins.
import { PDFArray, PDFDocument, PDFName, PDFNumber } from "pdf-lib";
import type { Check } from "./checks";
import { svgClean, paletteSvg } from "./checks";
import { bbox, parsePath, place, toD, union } from "./geometry";
import type { Made } from "./kit-files";
import { type Lockup, layout, lockupNames } from "./lockups";
import { pathOps } from "./pdf";
import { MM } from "./print-page";
import { inkOf } from "./print-vector";
import { pageStreams } from "./print-vector-files";
import { hexOf, variantHex, xmlText } from "./svg";
import type { Colour, Identity, LockupName } from "./types";

export type Sign = { id: string; label: string; wMm: number; hMm: number;
  scale: number; share: number; prefer: LockupName[]; use: string };

/** The four signs: real size in mm, drawing scale, logo share of width. */
export const SIGNS: Sign[] = [
  { id: "fascia", label: "Fascia sign", wMm: 3000, hMm: 600, scale: 10,
    share: 0.5, prefer: ["horizontal"], use: "shop front, above the door" },
  { id: "a-frame", label: "A-frame board", wMm: 600, hMm: 900, scale: 5,
    share: 0.7, prefer: ["stacked", "horizontal"],
    use: "pavement board, one face" },
  { id: "door-vinyl", label: "Door vinyl", wMm: 600, hMm: 300, scale: 4,
    share: 0.7, prefer: ["horizontal"], use: "cut vinyl on glass" },
  { id: "van-side", label: "Van side", wMm: 3200, hMm: 1200, scale: 20,
    share: 0.45, prefer: ["horizontal"], use: "side panel of a van" },
];

export type Flat = { sign: Sign; lockup: Lockup;
  /** Logo scale: real mm per lockup unit. */
  k: number;
  /** The logo's artwork box on the real-size panel, in mm. */
  logo: { x0: number; y0: number; x1: number; y1: number };
  /** Clear space around the logo, in real mm. */
  clearMm: number };

const r2 = (v: number) => Math.round(v * 100) / 100;

function lockupFor(id: Identity, s: Sign): Lockup {
  const have = lockupNames(id);
  const name = s.prefer.find((n) => have.includes(n)) ?? "horizontal";
  return layout(id, name);
}

/** Where the logo sits on a sign: centred, clear space kept whole. */
export function placeLogo(id: Identity, s: Sign): Flat {
  const lk = lockupFor(id, s), { x0, y0, x1, y1 } = lk.content;
  const cw = x1 - x0, ch = y1 - y0, c = lk.clear;
  const k = Math.min((s.share * s.wMm) / cw, s.wMm / (cw + 2 * c),
    s.hMm / (ch + 2 * c));
  const w = cw * k, h = ch * k;
  const lx = (s.wMm - w) / 2, ly = (s.hMm - h) / 2;
  if (w < id.minSize.printMm) {
    throw new Error(`${s.id}: logo ${r2(w)} mm is under the minimum ` +
      `print size ${id.minSize.printMm} mm`);
  }
  return { sign: s, lockup: lk, k, clearMm: c * k,
    logo: { x0: lx, y0: ly, x1: lx + w, y1: ly + h } };
}

const colourOf = (id: Identity, cid: string): Colour => {
  const c = id.palette.find((p) => p.id === cid);
  if (!c) throw new Error(`colour ${cid} is not in the palette`);
  return c;
};

/** The logo's outlines on the panel, coordinates in real mm. */
function placed(f: Flat) {
  const { x0, y0 } = f.lockup.content;
  return f.lockup.items.map((i) => ({ colour: i.colour,
    cmds: place(i.cmds, f.k, f.logo.x0 - x0 * f.k, f.logo.y0 - y0 * f.k) }));
}

export function realNote(f: Flat): string {
  const s = f.sign, w = f.logo.x1 - f.logo.x0, h = f.logo.y1 - f.logo.y0;
  return `${s.label}: real size ${s.wMm} x ${s.hMm} mm, drawn at 1:` +
    `${s.scale} (${r2(s.wMm / s.scale)} x ${r2(s.hMm / s.scale)} mm in ` +
    `the file). Logo ${r2(w)} x ${r2(h)} mm at real size, clear space ` +
    `${r2(f.clearMm)} mm on every side.`;
}

export function signSvg(id: Identity, f: Flat): string {
  const s = f.sign, ground = hexOf(id, id.paper);
  const paths = [`<path fill="${ground}" d="M0 0H${s.wMm}V${s.hMm}H0Z"/>`,
    ...placed(f).map((p) => `<path fill="${variantHex(id, p.colour,
      "colour")}" d="${toD(p.cmds)}"/>`)];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.wMm} ` +
    `${s.hMm}" width="${r2(s.wMm / s.scale)}mm" ` +
    `height="${r2(s.hMm / s.scale)}mm" role="img">` +
    `<title>${xmlText(id.name)} ${s.label}</title>` +
    `<desc>${realNote(f)}</desc>\n${paths.join("\n")}\n</svg>\n`;
}

export async function signPdf(id: Identity, f: Flat): Promise<Buffer> {
  const s = f.sign, W = (s.wMm / s.scale) * MM, H = (s.hMm / s.scale) * MM;
  const k = MM / s.scale, n = (v: number) => String(Math.round(v * 1e3) / 1e3);
  const k4 = (c: Colour) => inkOf(c).cmyk.map((v) => n(v / 100)).join(" ");
  const ops = [`${k4(colourOf(id, id.paper))} k`, `0 0 ${n(W)} ${n(H)} re f`,
    `${n(k)} 0 0 ${n(-k)} 0 ${n(H)} cm`];
  for (const p of placed(f)) {
    ops.push(`${k4(colourOf(id, p.colour))} k`, pathOps(p.cmds), "f");
  }
  const doc = await PDFDocument.create();
  const page = doc.addPage([W, H]);
  const box = PDFArray.withContext(doc.context);
  for (const v of [0, 0, W, H]) box.push(PDFNumber.of(v));
  page.node.set(PDFName.of("TrimBox"), box);
  page.node.set(PDFName.of("Contents"),
    doc.context.register(doc.context.stream(ops.join("\n"))));
  doc.setTitle(`${id.name} ${s.label}`);
  doc.setProducer("MubinFlow brand-kit signage");
  doc.setSubject(realNote(f));
  doc.setKeywords(["not PDF/X", "no output intent"]);
  return Buffer.from(await doc.save({ useObjectStreams: false }));
}

const done = (name: string, bad: string[], good: string): Check =>
  ({ name, ok: bad.length === 0, detail: bad.length ? bad : [good] });

/** Read the finished SVG back: size, scale, clear space, one real-size note. */
export function signSvgCheck(id: Identity, path: string, svg: string,
  f: Flat): Check {
  const bad: string[] = [], s = f.sign;
  const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  const wm = /width="([\d.]+)mm"/.exec(svg);
  if (!vb || Number(vb[1]) !== s.wMm || Number(vb[2]) !== s.hMm) {
    bad.push(`${path}: viewBox is not the real size ${s.wMm} x ${s.hMm}`);
  }
  if (!wm || Math.abs(Number(wm[1]) * s.scale - s.wMm) > 0.01) {
    bad.push(`${path}: width is not real size / ${s.scale}`);
  }
  const ds = [...svg.matchAll(/ d="([^"]+)"/g)].slice(1);
  if (!ds.length) bad.push(`${path}: no logo on the panel`);
  else {
    const b = union(ds.map((m) => bbox(parsePath(m[1]!))));
    const c = f.clearMm - 0.01;
    if (b.x0 < c || b.y0 < c || s.wMm - b.x1 < c || s.hMm - b.y1 < c) {
      bad.push(`${path}: the logo's clear space ${r2(f.clearMm)} mm ` +
        `runs off the sign`);
    }
  }
  if (!svg.includes(`real size ${s.wMm} x ${s.hMm} mm`)) {
    bad.push(`${path}: no real-size note`);
  }
  return done("signage-svg", bad, `${path}: ${s.wMm} x ${s.hMm} mm at ` +
    `1:${s.scale}, clear space ${r2(f.clearMm)} mm kept`);
}

export async function signPdfCheck(path: string, pdf: Buffer, f: Flat):
  Promise<Check> {
  const bad: string[] = [], s = f.sign, t = pdf.toString("latin1");
  const doc = await PDFDocument.load(pdf);
  const { width, height } = doc.getPage(0).getSize();
  if (doc.getPageCount() !== 1) bad.push(`${path}: not one page`);
  if (Math.abs(width - (s.wMm / s.scale) * MM) > 0.05 ||
    Math.abs(height - (s.hMm / s.scale) * MM) > 0.05) {
    bad.push(`${path}: page is not the real size at 1:${s.scale}`);
  }
  if (/\/Font\b|\/FontFile/.test(t)) bad.push(`${path}: a font object`);
  if (/\/OutputIntents|GTS_PDFX/.test(t)) bad.push(`${path}: claims PDF/X`);
  const [stream] = await pageStreams(pdf);
  if (/\b(rg|RG)\s/.test(stream ?? "")) bad.push(`${path}: RGB colour`);
  if (!/ k\n/.test(stream ?? "")) bad.push(`${path}: no CMYK colour`);
  if (!(doc.getSubject() ?? "").includes(
    `real size ${s.wMm} x ${s.hMm} mm`)) {
    bad.push(`${path}: no real-size note`);
  }
  return done("signage-pdf", bad, `${path}: CMYK, outlines, page ` +
    `${s.wMm / s.scale} x ${s.hMm / s.scale} mm`);
}

export const signagePaths = (slug: string) => SIGNS.flatMap((s) =>
  [`signage/${slug}-${s.id}.svg`, `signage/${slug}-${s.id}.pdf`])
  .concat([`signage/${slug}-signage-notes.md`]);

export function signageNotes(id: Identity, flats: Flat[]): string {
  return ["# Signage: real sizes", "",
    "Each flat is drawn small and the real size is written here. Scale " +
    "1:10 means 10 mm of sign for every 1 mm in the file. Sizes are our " +
    "working defaults; the sign maker's own template wins, and the " +
    "artwork is placed again on it. CMYK is a start for the sign " +
    "maker's proof, never exact. No sign maker has accepted these files.",
  "", ...flats.map((f) => `- ${realNote(f)} Use: ${f.sign.use}.`), ""]
    .join("\n");
}

export async function signageFiles(id: Identity): Promise<Made[]> {
  const out: Made[] = [], flats = SIGNS.map((s) => placeLogo(id, s));
  for (const f of flats) {
    const svg = signSvg(id, f), pdf = await signPdf(id, f);
    const sp = `signage/${id.slug}-${f.sign.id}.svg`;
    const pp = `signage/${id.slug}-${f.sign.id}.pdf`;
    out.push({ path: sp, bytes: Buffer.from(svg), checks: [
      svgClean(sp, svg), paletteSvg(id, sp, svg),
      signSvgCheck(id, sp, svg, f)] },
    { path: pp, bytes: pdf, checks: [await signPdfCheck(pp, pdf, f)] });
  }
  out.push({ path: `signage/${id.slug}-signage-notes.md`,
    bytes: Buffer.from(signageNotes(id, flats)), checks: [] });
  return out;
}
