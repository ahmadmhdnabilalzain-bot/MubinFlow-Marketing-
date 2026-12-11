// Vector print PDFs, written with pdf-lib (MIT) and no Ghostscript.
// One PDF per lockup, one page per version: colour, one-colour, black
// and reversed white, plus a "-spot" page where a colour in use has a
// spot name. Colours are DeviceCMYK, from the identity's own `cmyk`
// field; where it is absent the naive sRGB conversion is used and the
// file says so (Info Subject). A spot colour is a Separation space
// whose tint transform is the colour's CMYK. Artwork is outlines only:
// no font object is written. TrimBox = MediaBox = the artwork box
// grown by the lockup's clear space. No output intent profile is
// embedded, so this is NOT PDF/X and no such claim is made.
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRef }
  from "pdf-lib";
import { naiveCmyk } from "./colour";
import { pathOps } from "./pdf";
import type { Lockup } from "./lockups";
import { MM } from "./print-page";
import { type Colour, type Identity } from "./types";

export type Cmyk4 = [number, number, number, number];
export type PrintVersion = "colour" | "one-colour" | "black" | "reversed";
export type Ink = { cmyk: Cmyk4; spot?: string | undefined;
  converted: boolean };
export type PageSpec = { name: string; version: PrintVersion;
  spot: boolean };
export type VectorPdf = { bytes: Buffer; pages: PageSpec[];
  converted: string[] };

const f = (v: number) => (Math.round(v * 1000) / 1000).toString();
const K100: Ink = { cmyk: [0, 0, 0, 100], converted: false };
const WHITE: Ink = { cmyk: [0, 0, 0, 0], converted: false };

const colourOf = (id: Identity, cid: string): Colour => {
  const c = id.palette.find((p) => p.id === cid);
  if (!c) throw new Error(`colour ${cid} is not in the palette`);
  return c;
};

/** CMYK (and spot name) a palette colour prints as. */
export function inkOf(c: Colour): Ink {
  return c.cmyk ? { cmyk: c.cmyk, spot: c.spot, converted: false }
    : { cmyk: naiveCmyk(c.hex), spot: c.spot, converted: true };
}

function inkFor(id: Identity, cid: string, v: PrintVersion): Ink {
  if (v === "black") return K100;
  if (v === "reversed") return WHITE;
  return inkOf(colourOf(id, v === "one-colour" ? id.ink : cid));
}

/** The pages a lockup gets, in order. */
export function pagesFor(id: Identity, lk: Lockup): PageSpec[] {
  const used = [...new Set(lk.items.map((i) => i.colour))];
  const has = (ids: string[]) => ids.some((c) => colourOf(id, c).spot);
  const out: PageSpec[] = [{ name: "colour", version: "colour",
    spot: false }];
  if (has(used)) out.push({ name: "colour-spot", version: "colour",
    spot: true });
  out.push({ name: "one-colour", version: "one-colour", spot: false });
  if (has([id.ink])) out.push({ name: "one-colour-spot",
    version: "one-colour", spot: true });
  out.push({ name: "black", version: "black", spot: false },
    { name: "reversed", version: "reversed", spot: false });
  return out;
}

type Spaces = Map<string, string>;

function separation(doc: PDFDocument, spot: string, c: Cmyk4): PDFRef {
  const ctx = doc.context;
  const fn = ctx.register(ctx.obj({ FunctionType: 2, Domain: [0, 1],
    C0: [0, 0, 0, 0], C1: c.map((v) => v / 100), N: 1 }));
  return ctx.register(ctx.obj([PDFName.of("Separation"),
    PDFName.of(spot), PDFName.of("DeviceCMYK"), fn]));
}

function setColour(doc: PDFDocument, ink: Ink, spot: boolean,
  spaces: Spaces, res: PDFDict): string {
  if (!spot || !ink.spot) return `${ink.cmyk.map((v) => f(v / 100))
    .join(" ")} k`;
  const key = `${ink.spot}|${ink.cmyk}`;
  if (!spaces.has(key)) {
    const name = `Sp${spaces.size + 1}`;
    spaces.set(key, name);
    (res.get(PDFName.of("ColorSpace")) as PDFDict).set(
      PDFName.of(name), separation(doc, ink.spot, ink.cmyk));
  }
  return `/${spaces.get(key)} cs 1 scn`;
}

function content(id: Identity, lk: Lockup, p: PageSpec, k: number,
  tx: number, ty: number, h: number, doc: PDFDocument, res: PDFDict,
  spaces: Spaces): string {
  const ops = [`${f(k)} 0 0 ${f(-k)} ${f(tx * k)} ${f(h - ty * k)} cm`];
  for (const it of lk.items) {
    const ink = inkFor(id, it.colour, p.version);
    ops.push(setColour(doc, ink, p.spot, spaces, res),
      pathOps(it.cmds), "f");
  }
  return ops.join("\n");
}

/** One lockup as a vector print PDF, `widthMm` wide at the trim. */
export async function lockupPrintPdf(id: Identity, lk: Lockup,
  widthMm = 100): Promise<VectorPdf> {
  if (widthMm < id.minSize.printMm) {
    throw new Error(`${widthMm} mm is under the minimum print size ` +
      `${id.minSize.printMm} mm`);
  }
  const { x0, y0, x1, y1 } = lk.content, c = lk.clear;
  const uw = x1 - x0 + 2 * c, uh = y1 - y0 + 2 * c;
  const k = (widthMm * MM) / uw, W = uw * k, H = uh * k;
  const doc = await PDFDocument.create();
  const pages = pagesFor(id, lk), conv = new Set<string>();
  for (const i of lk.items) {
    if (inkOf(colourOf(id, i.colour)).converted) conv.add(i.colour);
  }
  if (inkOf(colourOf(id, id.ink)).converted) conv.add(id.ink);
  for (const p of pages) {
    const page = doc.addPage([W, H]);
    const res = doc.context.obj({ ColorSpace: {} }) as PDFDict;
    const body = content(id, lk, p, k, c - x0, c - y0, H, doc, res,
      new Map());
    page.node.set(PDFName.of("Resources"), res);
    const box = PDFArray.withContext(doc.context);
    for (const v of [0, 0, W, H]) box.push(PDFNumber.of(v));
    page.node.set(PDFName.of("TrimBox"), box);
    page.node.set(PDFName.of("Contents"),
      doc.context.register(doc.context.stream(body)));
  }
  const list = [...conv].sort();
  doc.setTitle(`${id.name} ${lk.name} print vector`);
  doc.setProducer("MubinFlow brand-kit print-vector");
  doc.setSubject(list.length ? `CMYK converted from sRGB, no profile, ` +
    `for: ${list.join(", ")}` : "CMYK as given in the identity");
  doc.setKeywords(["not PDF/X", "no output intent"]);
  const bytes = Buffer.from(await doc.save({ useObjectStreams: false }));
  return { bytes, pages, converted: list };
}
