// The packaging flats as vector PDFs (CMYK, outlines, no font, spot
// "Dieline" for cut and fold lines) and the pre-flight on each one.
// Not PDF/X, so the PDF/X structure rule of print-preflight.ts is not
// applied; its resolution and bleed rules are.
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRef }
  from "pdf-lib";
import type { Check } from "./checks";
import { parsePath, place } from "./geometry";
import { pathOps } from "./pdf";
import { bleedCheck, resolutionCheck } from "./print-preflight";
import { MM } from "./print-page";
import { vectorCheck } from "./print-vector-files";
import { inkOf } from "./print-vector";
import { BLEED, DASH, type Flat, type PackSpec, fitSpec, flatSvg,
  itemColour, labelFlat, packagingSvgCheck, sleeveFlat, slug }
  from "./packaging";
import { svgClean } from "./checks";
import type { Made } from "./kit-files";
import type { Identity } from "./types";

const f = (v: number) => (Math.round(v * 1000) / 1000).toString();
const kOf = (id: Identity, cid: string) => {
  const c = id.palette.find((p) => p.id === cid);
  if (!c) throw new Error(`colour ${cid} is not in the palette`);
  return `${inkOf(c).cmyk.map((v) => f(v / 100)).join(" ")} k`;
};
const box = (doc: PDFDocument, v: number[]) => {
  const a = PDFArray.withContext(doc.context);
  for (const x of v) a.push(PDFNumber.of(x));
  return a;
};

function dielineSpace(doc: PDFDocument): PDFRef {
  const ctx = doc.context;
  const fn = ctx.register(ctx.obj({ FunctionType: 2, Domain: [0, 1],
    C0: [0, 0, 0, 0], C1: [0, 1, 0, 0], N: 1 }));
  return ctx.register(ctx.obj([PDFName.of("Separation"),
    PDFName.of("Dieline"), PDFName.of("DeviceCMYK"), fn]));
}

function body(id: Identity, fl: Flat): string {
  const o = slug(), H = fl.trimH + 2 * o;
  const rect = (x: number, y: number, w: number, h: number) =>
    `${f(x)} ${f(y)} ${f(w)} ${f(h)} re f`;
  const ops = [`${f(MM)} 0 0 ${f(-MM)} 0 ${f(H * MM)} cm`,
    kOf(id, id.paper), rect(o - BLEED, o - BLEED, fl.trimW + 2 * BLEED,
      fl.trimH + 2 * BLEED)];
  fl.panels.forEach((p, i) => {
    const last = i === fl.panels.length - 1 && fl.id === "carton-sleeve";
    if (p.side === "ink") ops.push(kOf(id, id.ink), rect(o + p.box.x0,
      o - BLEED, p.box.x1 - p.box.x0 + (last ? BLEED : 0),
      fl.trimH + 2 * BLEED));
    for (const it of p.items) ops.push(kOf(id, itemColour(id, p, it)),
      pathOps(place(it.cmds, 1, o, o)), "f");
  });
  ops.push("/Dl CS 1 SCN 0.25 w", pathOps(place(parsePath(fl.cut), 1, o,
    o)), "S");
  if (fl.folds.length) ops.push(`[${DASH}] 0 d`);
  for (const s of fl.folds) ops.push(`${f(o + s.x0)} ${f(o + s.y0)} m ` +
    `${f(o + s.x1)} ${f(o + s.y1)} l S`);
  return ops.join("\n");
}

export async function flatPdf(id: Identity, fl: Flat): Promise<Buffer> {
  const o = slug(), W = (fl.trimW + 2 * o) * MM, H = (fl.trimH + 2 * o) * MM;
  const doc = await PDFDocument.create(), page = doc.addPage([W, H]);
  const res = doc.context.obj({ ColorSpace: { Dl: dielineSpace(doc) } });
  page.node.set(PDFName.of("Resources"), res as PDFDict);
  const t = [o * MM, o * MM, (o + fl.trimW) * MM, (o + fl.trimH) * MM];
  page.node.set(PDFName.of("TrimBox"), box(doc, t));
  page.node.set(PDFName.of("BleedBox"), box(doc, [t[0]! - BLEED * MM,
    t[1]! - BLEED * MM, t[2]! + BLEED * MM, t[3]! + BLEED * MM]));
  page.node.set(PDFName.of("Contents"),
    doc.context.register(doc.context.stream(body(id, fl))));
  doc.setTitle(fl.title);
  doc.setProducer("MubinFlow brand-kit packaging");
  doc.setKeywords(["not PDF/X", "no output intent"]);
  return Buffer.from(await doc.save({ useObjectStreams: false }));
}

const mk = (name: string, bad: string[], good: string): Check =>
  ({ name, ok: bad.length === 0, detail: bad.length ? bad : [good] });

/** The pre-flight: boxes at the stated size, bleed, vector colour, and
 * every lockup inside the safe margin and at or over the minimum size. */
export async function packagingPreflight(id: Identity, fl: Flat,
  file: string, pdf: Buffer): Promise<Check[]> {
  const doc = await PDFDocument.load(pdf), pg = doc.getPage(0);
  const t = pg.getTrimBox(), b = pg.getBleedBox(), bad: string[] = [];
  const near = (a: number, c: number) => Math.abs(a - c) < 0.01;
  if (!near(t.width / MM, fl.trimW) || !near(t.height / MM, fl.trimH)) {
    bad.push(`${file}: trim ${f(t.width / MM)} x ${f(t.height / MM)} mm, ` +
      `not the stated ${fl.trimW} x ${fl.trimH} mm`);
  }
  const grown = near((b.width - t.width) / MM, 2 * BLEED) &&
    near((b.height - t.height) / MM, 2 * BLEED);
  if (!grown) bad.push(`${file}: BleedBox is not the trim plus ${BLEED} mm`);
  const art = fl.panels.flatMap((p) => {
    const w = p.box.x1 - p.box.x0, h = p.box.y1 - p.box.y0, m: string[] = [];
    const a = p.art;
    if (!p.items.length) return m; // a plain ground carries no artwork
    if (a.x0 < p.box.x0 + 4 || a.x1 > p.box.x1 - 4 ||
      a.y0 < p.box.y0 + 4 || a.y1 > p.box.y1 - 4) {
      m.push(`${file}: ${p.name} artwork is inside 4 mm of its panel edge` +
        ` (${f(w)} x ${f(h)} mm)`);
    }
    if (p.widthMm < id.minSize.printMm) m.push(`${file}: ${p.name} ` +
      `artwork ${f(p.widthMm)} mm is under the ${id.minSize.printMm} mm ` +
      `minimum print size`);
    return m;
  });
  return [mk("packaging-dieline", bad, `${file}: trim ${fl.trimW} x ` +
    `${fl.trimH} mm, bleed ${BLEED} mm`), mk("packaging-art", art,
    `${file}: artwork inside the safe margin and over the minimum size`),
  resolutionCheck([]), bleedCheck(BLEED),
  await vectorCheck(file, { bytes: pdf, pages: [{ name: "flat",
    version: "colour", spot: false }], converted: [] })];
}

/** The label and the carton sleeve, each as SVG and PDF, checked. */
export async function packagingFiles(id: Identity,
  stated?: PackSpec): Promise<Made[]> {
  const out: Made[] = [], spec = stated ?? fitSpec(id);
  for (const fl of [labelFlat(id, spec.label), sleeveFlat(id,
    spec.carton)]) {
    const base = `packaging/${id.slug}-${fl.id}`;
    const svg = flatSvg(id, fl), pdf = await flatPdf(id, fl);
    out.push({ path: `${base}.svg`, bytes: Buffer.from(svg), checks: [
      svgClean(`${base}.svg`, svg), packagingSvgCheck(id, `${base}.svg`,
        svg)] },
    { path: `${base}.pdf`, bytes: pdf,
      checks: await packagingPreflight(id, fl, `${base}.pdf`, pdf) });
  }
  return out;
}
