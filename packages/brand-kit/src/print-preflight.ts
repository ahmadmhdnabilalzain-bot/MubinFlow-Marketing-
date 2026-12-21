// Print output, step 6: a pre-flight on the finished file, "within the
// rules we hold". Rules: image resolution at its placed size (300 ppi
// is the usual ask for print, 150 the lowest we call usable), total
// ink under the job's limit, and the PDF/X-3 marks and boxes present.
// We say what the file shows; no validator or printer has accepted it.
import type { Check } from "./checks";
import { measureInk } from "./print-ink";
import type { PrintImage, PrintJob } from "./print-page";
import type { PrintProfile } from "./print-profile";

export const GOOD_PPI = 300;
export const LOWEST_PPI = 150;

const mk = (name: string, bad: string[], good: string): Check =>
  ({ name, ok: bad.length === 0, detail: bad.length ? bad : [good] });

export const ppiOf = (im: PrintImage): [number, number] =>
  [im.pxW / (im.w / 25.4), im.pxH / (im.h / 25.4)];

export function resolutionCheck(images: PrintImage[]): Check {
  const bad: string[] = [];
  images.forEach((im, i) => {
    const ppi = Math.min(...ppiOf(im));
    if (ppi < LOWEST_PPI) {
      bad.push(`image ${i} prints at ${Math.round(ppi)} ppi, below ` +
        `${LOWEST_PPI}: the printed picture will look soft`);
    } else if (ppi < GOOD_PPI) {
      bad.push(`image ${i} prints at ${Math.round(ppi)} ppi, below ` +
        `the ${GOOD_PPI} ppi we ask for`);
    }
  });
  return mk("resolution", bad, `${images.length} image(s) at 300 ppi+`);
}

export function inkCheck(pdf: Buffer, p: PrintProfile): Check {
  const r = measureInk(pdf, p.inkLimit);
  const bad = r.maxTac > p.inkLimit + 0.5 ? [
    `total ink reaches ${r.maxTac}%, over the ${p.inkLimit}% limit ` +
    `(${(r.overShare * 100).toFixed(1)}% of the page is over)`] : [];
  return mk("total ink", bad,
    `highest total ink ${r.maxTac}%, limit ${p.inkLimit}%`);
}

/** Boxes, intent, colour space and transparency in the file itself. */
export function structureCheck(pdf: Buffer): Check {
  const t = pdf.toString("latin1");
  const bad: string[] = [];
  if (!t.includes("PDF/X-3:2002")) bad.push("not marked PDF/X-3");
  if (!/\/OutputIntents/.test(t)) bad.push("no output intent");
  if (!/\/TrimBox/.test(t)) bad.push("no TrimBox");
  if (!/\/BleedBox/.test(t)) bad.push("no BleedBox");
  if (/\/DeviceRGB/.test(t)) bad.push("RGB colour is still in the file");
  if (/\/SMask|\/Group\s*<<[^>]*\/Transparency/.test(t)) {
    bad.push("the file uses transparency, which PDF/X-3 does not allow");
  }
  return mk("PDF/X structure", bad, "boxes, intent and CMYK present");
}

export const bleedCheck = (bleed: number): Check => mk("bleed",
  bleed > 0 && bleed < 3 ? [`bleed ${bleed} mm is under 3 mm`] : [],
  bleed === 0 ? "no bleed asked for" : `bleed ${bleed} mm`);

export function preflight(job: PrintJob, pdf: Buffer,
  p: PrintProfile): Check[] {
  const c = [resolutionCheck(job.images), inkCheck(pdf, p),
    structureCheck(pdf)];
  c.push(bleedCheck(job.bleed));
  return c;
}
