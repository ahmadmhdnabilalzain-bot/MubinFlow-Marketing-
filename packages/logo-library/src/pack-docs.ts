// The words and the pdfs of a pack: README, notes, the pdf of slides.
import { PDFDocument } from "pdf-lib";
import { MARKETING_FONT_FILES } from "./type";
import type { PackSpec } from "./pack-types";

/** A pdf with one page for each picture, the page the size of the
 * picture at 72 dpi scaled to 0.75 (1920 px is 1440 pt). */
export async function packPdf(pngs: Uint8Array[], title: string):
  Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setCreator("MubinFlow logo library");
  doc.setProducer("pdf-lib");
  doc.setCreationDate(new Date("2026-12-18T00:00:00Z"));
  doc.setModificationDate(new Date("2026-12-18T00:00:00Z"));
  for (const b of pngs) {
    const img = await doc.embedPng(b);
    const page = doc.addPage([img.width * 0.75, img.height * 0.75]);
    page.drawImage(img, { x: 0, y: 0, width: page.getWidth(),
      height: page.getHeight() });
  }
  return doc.save();
}

const FACES: Record<string, string> = { inter: "Inter Bold",
  poppins: "Poppins Bold", "dm-serif": "DM Serif Display",
  abril: "Abril Fatface", bebas: "Bebas Neue", archivo: "Archivo Black",
  script: "Great Vibes", blackletter: "Pirata One" };

export const faceName = (spec: PackSpec): string => FACES[spec.font]!;

export function packReadme(spec: PackSpec, files: string[]): string {
  const p = spec.palette;
  const count = (re: RegExp) => files.filter((f) => re.test(f)).length;
  return [`# ${spec.name}: brand identity pack`, "",
    `A placeholder identity for ${spec.sector}: ${count(/\.svg$/)} logos as `
    + "SVG, with PNG beside each where listed, the slides, and drawn "
    + "applications. Made in code from the MubinFlow logo library.", "",
    "## What is inside", "",
    ...files.map((f) => `- \`${f}\``), "", "## Colours", "",
    `- Ground ${p.ground}`, `- Ink ${p.ink}`, `- Primary ${p.primary}`,
    `- Secondary ${p.secondary}`, `- Accent ${p.accent}`, "",
    "## Type", "",
    `- Name: ${faceName(spec)} (SIL Open Font License 1.1), outlined in `
    + "every logo file, so no font is needed to open them.",
    "- Text in the slides: Inter Bold (SIL Open Font License 1.1).", "",
    "## Licence", "",
    "The marks, the layouts and the code are CC0 1.0: use them freely, "
    + "also commercially. They are placeholders: a real brand deserves a "
    + "mark drawn for it. Nothing here is a claim of any registration, "
    + "certification or approval.", ""].join("\n");
}

export function packNotes(spec: PackSpec, marks: string[]): string {
  return [`# Generation notes: ${spec.name}`, "",
    "How this pack was made, so it can be made again.", "",
    "- Generator: `marketingBrandPack` in packages/logo-library; the same "
    + "specification gives the same files, byte for byte.",
    `- Marks: ${marks.join(", ")} (library ids), recoloured to the palette.`,
    `- Name set in ${faceName(spec)}; slides set in Inter Bold; every word `
    + "is outlined.",
    "- Applications are vector scenes drawn in code; no photograph and no "
    + "generated picture is used.",
    `- Faces on disk: ${Object.keys(MARKETING_FONT_FILES).length}, each with `
    + "its licence beside it.",
    "- Colours: the palette in the README. Contrast of the name on the "
    + "ground is checked by the pack test.", ""].join("\n");
}
