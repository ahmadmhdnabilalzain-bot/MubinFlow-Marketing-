// A brand pack: the logos, the slides, the pdf and the pptx, the
// board of applications, the words and the manifest, as files in memory
// (and one zip). Everything is drawn in code from a specification; the
// same specification gives the same files.
import { createHash } from "node:crypto";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { marketingSvgToPng } from "./export";
import { packNotes, packPdf, packReadme } from "./pack-docs";
import { packLogoFile, packLogoList } from "./pack-logo";
import { appsSlide, colourSlide, coverSlide, logosSlide, principlesSlide,
  usageSlide } from "./pack-slides";
import { boardSvg, sheetSvg } from "./pack-board";
import type { Pack, PackFile, PackSpec } from "./pack-types";
import { marketingPptx } from "./pptx";
import { marketingZip } from "./zip";

const SLIDES = { suite: [coverSlide, logosSlide, colourSlide, appsSlide,
  usageSlide], series: [coverSlide, logosSlide, colourSlide, appsSlide],
deck: [coverSlide, logosSlide, colourSlide, appsSlide, usageSlide,
  principlesSlide] };

const txt = (s: string): Uint8Array => Buffer.from(s, "utf8");
export const packPad = (i: number): string => String(i + 1).padStart(2, "0");

async function raster(svg: string, w: number, h: number, type: "png" |
  "webp"): Promise<Buffer> {
  const img = await loadImage(Buffer.from(svg));
  const cv = createCanvas(w, h);
  cv.getContext("2d").drawImage(img, 0, 0, w, h);
  return type === "png" ? cv.toBuffer("image/png")
    : cv.toBuffer("image/webp", 90);
}

async function logoFiles(spec: PackSpec, png: boolean): Promise<PackFile[]> {
  const out: PackFile[] = [];
  const list = packLogoList(spec);
  for (const [i, [mark, v]] of list.entries()) {
    const svg = packLogoFile(spec, v, mark);
    const base = `logos/${packPad(i)}-${mark}-${v}`;
    out.push({ path: `${base}.svg`, data: txt(svg) });
    if (png) out.push({ path: `${base}.png`, data:
      await marketingSvgToPng(svg, 1200) });
  }
  return out;
}

export async function marketingBrandPack(spec: PackSpec): Promise<Pack> {
  const files: PackFile[] = [];
  const slides = SLIDES[spec.kind].map((f) => f(spec));
  const pngs = await Promise.all(slides.map((s) => raster(s, 1920, 1080,
    "png")));
  files.push(...await logoFiles(spec, spec.kind !== "suite"));
  pngs.forEach((b, i) => files.push({ path: `slides/${packPad(i)}.png`,
    data: b }));
  if (spec.kind === "deck") {
    for (const [i, s] of slides.entries()) files.push({ path:
      `slides/${packPad(i)}.webp`, data: await raster(s, 1920, 1080, "webp") });
  }
  if (spec.kind !== "series") await withDecks(spec, files, pngs);
  await withBoards(spec, files, pngs);
  const names = files.map((f) => f.path);
  files.push({ path: "README.md", data: txt(packReadme(spec, names)) });
  if (spec.kind === "suite") files.push({ path: "notes.md",
    data: txt(packNotes(spec, [...new Set(packLogoList(spec).map(
      (x) => x[0]))])) });
  return { spec, files, manifest: manifestOf(spec, files) };
}

async function withDecks(spec: PackSpec, files: PackFile[],
  pngs: Buffer[]): Promise<void> {
  const alt = (i: number) => `${spec.name}, slide ${i + 1} of ${pngs.length}`;
  files.push({ path: "presentation.pdf", data: await packPdf(pngs,
    `${spec.name} presentation`) });
  files.push({ path: "presentation.pptx", data: marketingPptx(pngs.map(
    (png, i) => ({ png, alt: alt(i) }))) });
  const guide = spec.kind === "deck" ? pngs.slice(4) : pngs.slice(1, 3);
  files.push({ path: spec.kind === "deck" ? "usage-guide.pdf"
    : "brand-guide.pdf", data: await packPdf(guide, `${spec.name} guide`) });
}

async function withBoards(spec: PackSpec, files: PackFile[], pngs: Buffer[]):
  Promise<void> {
  const add = async (path: string, svg: string, w: number, h: number) =>
    files.push({ path, data: await raster(svg, w, h, "png") });
  if (spec.kind === "suite") {
    await add("applications-board.png", boardSvg(spec, 2400, 1350), 2400,
      1350);
  } else if (spec.kind === "series") {
    await add("overview-board.png", boardSvg(spec, 2400, 1350, true), 2400,
      1350);
  } else {
    await add("overview-16x9.png", boardSvg(spec, 1920, 1080), 1920, 1080);
    await add("overview-4x3.png", boardSvg(spec, 2048, 1536), 2048, 1536);
    files.push({ path: "overview-sheet.png", data: await raster(sheetSvg(spec,
      pngs), 2400, 1350, "png") });
  }
}

function manifestOf(spec: PackSpec, files: PackFile[]): Pack["manifest"] {
  return { id: spec.id, kind: spec.kind, files: files.map((f) => ({
    path: f.path, bytes: f.data.length, sha256: createHash("sha256")
      .update(f.data).digest("hex") })) };
}

/** The pack as one zip, its manifest inside. */
export function marketingPackZip(pack: Pack): Uint8Array {
  const m = { path: "manifest.json", data: txt(`${JSON.stringify(
    pack.manifest, null, 1)}\n`) };
  return marketingZip([...pack.files, m]);
}
