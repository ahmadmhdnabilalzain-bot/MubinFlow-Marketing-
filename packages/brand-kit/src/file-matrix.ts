// One file matrix, one table. Every logo file the package writes has a
// row here; the kit writer and the notes read the same table, and a
// test holds the two together. Status: made = written by the package;
// gs = written when Ghostscript and a CMYK profile are present, else
// listed as pending with the next step; none = not written (native AI).
import { JPG_WIDTHS } from "./jpg";
import { type LockupName, VARIANTS } from "./types";
import { AVATARS } from "./social";
import { COVERS } from "./covers";
import { mockupPaths } from "./mockups";
import { IOS_SIZES } from "./app-icons";
import { WEBP_WIDTHS } from "./webp";
import { signagePaths } from "./signage";

export type Row = {
  id: string; use: string; spec: string; status: "made" | "gs" | "none";
  paths: (slug: string, lockups: LockupName[]) => string[];
};

const per = (dir: string, ext: string, ws: number[] = [0]) =>
  (slug: string, lks: LockupName[]) => lks.flatMap((l) =>
    VARIANTS.flatMap((v) => ws.map((w) =>
      `${dir}/${slug}-${l}-${v}${w ? "-" + w : ""}.${ext}`)));
const fixed = (...p: string[]) => () => p;
const printed = (x: string) => (slug: string, lks: LockupName[]) =>
  lks.flatMap((l) => ["colour", "black"].map((v) =>
    `print/${slug}-${l}-${v}-${x}.pdf`));

export const MATRIX: Row[] = [
  { id: "eps", use: "older print shops, vinyl",
    spec: "PostScript, outlined, flat RGB, no transparency",
    status: "made", paths: per("eps", "eps") },
  { id: "jpg", use: "email, forms",
    spec: `sRGB, quality 90, on the ground, widths ${JPG_WIDTHS}`,
    status: "made", paths: per("jpg", "jpg", JPG_WIDTHS) },
  { id: "webp", use: "web", spec: `quality 82, alpha, widths ` +
    `${WEBP_WIDTHS}`, status: "made",
  paths: per("webp", "webp", WEBP_WIDTHS) },
  { id: "favicon-svg", use: "web",
    spec: "paths, dark mode by media query, under 10 KB", status: "made",
    paths: fixed("icons/favicon.svg") },
  { id: "webmanifest", use: "web app", spec: "icons 192, 512, maskable",
    status: "made", paths: fixed("icons/site.webmanifest",
      "icons/head.html") },
  { id: "android", use: "adaptive icon",
    spec: "108 dp canvas, 66 dp safe circle, monochrome layer",
    status: "made", paths: fixed("app/android/ic_launcher.xml",
      ...["foreground", "monochrome", "background"].flatMap((k) =>
        [`app/android/ic_launcher_${k}.svg`,
          `app/android/ic_launcher_${k}-432.png`])) },
  { id: "ios", use: "app icon", spec: `opaque squares ${IOS_SIZES} and ` +
    "square SVG layers", status: "made", paths: fixed(
    ...IOS_SIZES.map((s) => `app/ios/AppIcon-${s}.png`),
    "app/ios/icon-composer/background.svg",
    "app/ios/icon-composer/foreground.svg") },
  { id: "social", use: "profile pictures",
    spec: "mark inside a circle, light and dark; sizes from platform-specs",
    status: "made", paths: (slug) => AVATARS.flatMap((a) =>
      ["light", "dark"].map((s) =>
        `social/${slug}-${a.platform}-${a.px}-${s}.png`)) },
  { id: "social-covers", use: "cover and header banners",
    spec: "horizontal lockup inside the crop-safe box, light and dark",
    status: "made", paths: (slug) => COVERS.flatMap((c) =>
      ["light", "dark"].map((s) =>
        `social/${slug}-${c.platform}-${c.w}x${c.h}-${s}.png`)) },
  { id: "mockups", use: "scenes: card, bag, shirt, box",
    spec: "the logo on four flat scenes, Arabic right to left, PNG",
    status: "made", paths: (slug) => mockupPaths(slug) },
  { id: "pdf-x3", use: "print", spec: "CMYK, named profile, marked PDF/X-3",
    status: "gs", paths: printed("x3") },
  { id: "pdf-x4", use: "print with transparency",
    spec: "CMYK, output intent, marked PDF/X-4", status: "gs",
    paths: printed("x4") },
  { id: "print-vector", use: "print, any printer",
    spec: "vector PDF, DeviceCMYK, spot where named, outlines, one page " +
      "per version, trim at clear space; NOT PDF/X (no output intent)",
    status: "made", paths: (slug, lks) => lks.map((l) =>
      `print/${slug}-${l}-vector.pdf`) },
  { id: "signage", use: "fascia, a-frame, door vinyl, van side",
    spec: "scaled vector flats (SVG and CMYK PDF), real size in the " +
      "file and the note, clear space kept; NOT PDF/X", status: "made",
    paths: (slug) => signagePaths(slug) },
  { id: "packaging", use: "label and carton sleeve, print",
    spec: "vector SVG and PDF flats, 3 mm bleed, cut and fold lines in " +
      "a Dieline spot; NOT PDF/X", status: "made",
    paths: (slug) => ["label", "carton-sleeve"].flatMap((k) =>
      ["svg", "pdf"].map((e) => `packaging/${slug}-${k}.${e}`)) },
  { id: "ai-native", use: "editing in Illustrator",
    spec: "not written: SVG and PDF masters open in Illustrator",
    status: "none", paths: fixed() },
];

export const matrixPaths = (slug: string, lks: LockupName[]) =>
  Object.fromEntries(MATRIX.map((r) => [r.id, r.paths(slug, lks)]));

export function matrixMarkdown(slug: string, lks: LockupName[]): string {
  const rows = MATRIX.map((r) => `| ${r.id} | ${r.use} | ${r.spec} | ` +
    `${r.status} | ${r.paths(slug, lks).length} |`);
  return ["# File matrix", "",
    "| File | Use | Spec | Status | Files |", "|---|---|---|---|---|",
    ...rows, "",
    "Status: made = in this kit; gs = made when Ghostscript and a CMYK " +
    "profile are present, else listed as pending; none = not written.",
    ""].join("\n");
}

export const HAND_OVER = `# Hand-over note: logo files

- Editable masters: the SVG and PDF files open in Adobe Illustrator and
  in Affinity. A native .ai file is not written by us; it comes from
  Illustrator itself and can be made on request with a paid tool, quoted
  separately.
- EPS is flat RGB, outlined, with no transparency. CMYK values and the
  PDF/X files are a start for the printer's own proof, never exact.
- PDF/X-3 and PDF/X-4 files are marked by Ghostscript with a named CMYK
  profile; no validator or printer has accepted them. Ask the printer.
- JPG has no transparency: it is always on the ground colour.
- Avatars keep the mark inside a circle, because profile pictures are
  cropped to one.
- Pantone and RAL are references only; confirm them against the
  printer's or sign maker's book.
`;
