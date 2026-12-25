// The rest of the logo files, added to a built kit: EPS, JPG, WebP,
// the web icon files, app icons, avatars, the print PDFs and the notes.
// Every file is checked as written; one failure refuses the whole set
// with the reasons. A print file that cannot be made here (no
// Ghostscript or no profile) is listed as pending with the next step,
// never dropped silently and never a dead end.
import type { Check } from "./checks";
import { appIconFiles } from "./app-icons";
import { epsCheck, lockupEps } from "./eps";
import { faviconCheck, faviconMaster, faviconSvg, headLines, manifestCheck,
  webManifest } from "./favicon";
import { HAND_OVER, MATRIX, matrixMarkdown, matrixPaths }
  from "./file-matrix";
import { JPG_WIDTHS, encodeJpg, jpgCheck } from "./jpg";
import type { Made } from "./kit-files";
import { type Kit, buildKit, manifestOf } from "./kit";
import { type Lockup, layout, lockupNames } from "./lockups";
import { lockupPdf } from "./pdf";
import { vectorPrintFiles } from "./print-vector-files";
import { logoPage, structureCheckX4, toPdfX4 } from "./print-x4";
import { toPdfX as makeX3 } from "./print-pdfx";
import { type PrintProfile, bundledProfile } from "./print-profile";
import { gsVersion } from "./print-run";
import { render } from "./raster";
import { KitRefused } from "./refs";
import { signageFiles } from "./signage";
import { socialFiles } from "./social";
import { coverFiles } from "./covers";
import { mockupPaths, MOCKUP_REFUSED } from "./mockups";
import { coverPhotoFiles } from "./cover-photo";
import type { Image } from "./raster";
import { groundHex, layers } from "./svg";
import { type Identity, VARIANTS, type Variant } from "./types";
import { WEBP_WIDTHS, encodeWebp, webpCheck } from "./webp";

export type Pending = { path: string; reason: string; next: string };
/** `pictureSeat`: scenes the picture seat owes; none is drawn here. */
export type FullKit = Kit & { pending: Pending[]; pictureSeat: Pending[] };

const text = (path: string, s: string, checks: Check[] = []): Made =>
  ({ path, bytes: Buffer.from(s), checks });
const hgt = (lk: Lockup, w: number) => Math.max(1,
  Math.round((w * lk.height) / lk.width));

function vectorFiles(id: Identity, lks: Lockup[]): Made[] {
  const out: Made[] = [];
  for (const lk of lks) for (const v of VARIANTS) {
    const path = `eps/${id.slug}-${lk.name}-${v}.eps`;
    const eps = lockupEps(`${id.name} ${lk.name} ${v}`,
      layers(id, lk, v), lk.width, lk.height);
    out.push({ path, bytes: eps, checks: [epsCheck(id, path, eps)] });
  }
  return out;
}

function jpgFiles(id: Identity, lks: Lockup[]): Made[] {
  const out: Made[] = [];
  for (const lk of lks) for (const v of VARIANTS) {
    for (const w of JPG_WIDTHS) {
      const h = hgt(lk, w), ground = groundHex(id, v);
      const jpg = encodeJpg(render(layers(id, lk, v), lk.width, lk.height,
        w, h, ground));
      const path = `jpg/${id.slug}-${lk.name}-${v}-${w}.jpg`;
      out.push({ path, bytes: jpg,
        checks: [jpgCheck(path, jpg, { w, h, ground })] });
    }
  }
  return out;
}

async function webpFiles(id: Identity, lks: Lockup[]): Promise<Made[]> {
  const out: Made[] = [];
  for (const lk of lks) for (const v of VARIANTS) {
    for (const w of WEBP_WIDTHS) {
      const h = hgt(lk, w);
      const webp = await encodeWebp(render(layers(id, lk, v), lk.width,
        lk.height, w, h));
      const path = `webp/${id.slug}-${lk.name}-${v}-${w}.webp`;
      out.push({ path, bytes: webp, checks: [await webpCheck(path, webp,
        { w, h, clear: true })] });
    }
  }
  return out;
}

function webFiles(id: Identity, base: Made[]): Made[] {
  const svg = faviconSvg(id), mf = webManifest(id);
  return [{ ...text("icons/favicon.svg", svg,
    [faviconCheck(id, "icons/favicon.svg", svg)]),
  master: faviconMaster(id) },
  text("icons/site.webmanifest", mf, [manifestCheck(id,
    "icons/site.webmanifest", mf, base)]),
  text("icons/head.html", headLines())];
}

function printFiles(id: Identity, lks: Lockup[], p: PrintProfile | null):
  { files: Made[]; pending: Pending[] } {
  const files: Made[] = [], pending: Pending[] = [];
  const want = (x: string, l: Lockup, v: Variant) =>
    `print/${id.slug}-${l.name}-${v}-${x}.pdf`;
  const ready = gsVersion() !== null && p !== null;
  for (const lk of lks) for (const v of ["colour", "black"] as const) {
    for (const x of ["x3", "x4"]) {
      const path = want(x, lk, v);
      if (!ready) {
        pending.push({ path, reason: "Ghostscript or a CMYK profile is " +
          "missing on this host", next: "operator: run the kit on a host " +
          "with Ghostscript and the printer's profile, then rebuild" });
        continue;
      }
      const page = logoPage(layers(id, lk, v), lk.width, lk.height, 100);
      const title = `${id.name} ${lk.name} ${v}`;
      const pdf = x === "x3" ? makeX3(page, title, p!) :
        toPdfX4(page, title, p!);
      files.push({ path, bytes: pdf, checks: x === "x4" ?
        [structureCheckX4(path, pdf)] : [] });
    }
  }
  return { files, pending };
}

/** Told to the team with the kit: what is not in it, and who makes it. */
const leftOut = (slug: string) => "\n## Left out: mock-ups\n\nThis kit has "
  + "no mock-up pictures: no scene is drawn. Ask the picture seat to "
  + "photograph or generate each of these with the mark on it, or tell the "
  + "client the kit comes without them.\n\n"
  + mockupPaths(slug).map((p) => `- ${p}`).join("\n") + "\n";

function noteFiles(id: Identity, lks: Lockup[]): Made[] {
  const names = lks.map((l) => l.name);
  return [text("notes/file-matrix.md", matrixMarkdown(id.slug, names)),
    text("notes/hand-over.md", HAND_OVER + leftOut(id.slug))];
}

export async function buildKitFull(raw: unknown,
  opts: { profile?: PrintProfile | null; photo?: Image } = {}):
  Promise<FullKit> {
  const kit = buildKit(raw), id = kit.identity;
  const lks = lockupNames(id).map((n) => layout(id, n));
  const web = webFiles(id, kit.files);
  const prof = opts.profile !== undefined ? opts.profile : tryProfile();
  const pr = printFiles(id, lks, prof);
  const extra = [...vectorFiles(id, lks), ...jpgFiles(id, lks),
    ...await webpFiles(id, lks), ...web, ...appIconFiles(id),
    ...socialFiles(id), ...coverFiles(id),
    ...(opts.photo ? coverPhotoFiles(id, opts.photo) : []),
    ...await vectorPrintFiles(id, lks), ...await signageFiles(id),
    ...pr.files, ...noteFiles(id, lks)];
  // no scene is drawn: the picture seat photographs the mark on things
  const pictureSeat = mockupPaths(id.slug).map((path) =>
    ({ path, ...MOCKUP_REFUSED }));
  const failed = extra.flatMap((f) => f.checks).filter((c) => !c.ok);
  if (failed.length) {
    throw new KitRefused(failed.flatMap((c) => c.detail));
  }
  const files = [...kit.files, ...extra];
  const checks = [...kit.checks, ...extra.flatMap((f) => f.checks)];
  const manifest = manifestOf(id, files, kit.kitChecks,
    { pending: pr.pending, pictureSeat, matrix: matrixPaths(id.slug,
      lks.map((l) => l.name)) });
  return { ...kit, files, checks, manifest, pending: pr.pending,
    pictureSeat };
}

function tryProfile(): PrintProfile | null {
  try { return bundledProfile(); } catch { return null; }
}

export { MATRIX };
