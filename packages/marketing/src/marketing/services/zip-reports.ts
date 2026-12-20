// The reports every website zip carries (rival rows WU-6): the licence
// note (a licence line for every asset), the site's own scan report and
// the audit, AI-visibility and schema report. The reports are made by
// the host from the finished site with the real tools (site-check,
// site-audit, ai-visibility, schema-ld); this file only holds the shape,
// the licence note, and the rule that a zip without them is not sent.
import type { ZipEntry } from "./zip-write";

/** One licence line: the asset, what lets the client use it, who holds
 * the rights. */
export type ZipLicenceLine = { path: string; licence: string;
  holder: string };

/** What a delivery carries besides the site: the licence lines and the
 * two report texts (Markdown) the host made from the finished site. */
export type ZipReports = { licences: readonly ZipLicenceLine[];
  scan: string; audit: string;
  /** The licence text of each font that ships, beside the font. */
  licenceTexts?: readonly ZipEntry[] };

export const MARKETING_LICENCE_PATH = "reports/LICENCE.txt";
export const MARKETING_SCAN_PATH = "reports/scan-report.md";
export const MARKETING_AUDIT_PATH = "reports/audit-ai-visibility-schema.md";
/** Every path a website zip holds for its reports. */
export const MARKETING_REPORT_PATHS: readonly string[] = [
  MARKETING_LICENCE_PATH, MARKETING_SCAN_PATH, MARKETING_AUDIT_PATH];

const ASSET = new RegExp("\\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|"
  + "ttf|otf|mp4|webm|mov|mp3|wav|m4a|ogg)$", "i");
/** A report shorter than this is a stub, not a report. */
export const MARKETING_REPORT_MIN = 120;

/** The asset files of a site: pictures, fonts, film and sound. */
export const marketingAssetPaths = (files: readonly ZipEntry[]) =>
  files.map((f) => f.path).filter((p) => ASSET.test(p));

/** Assets with no licence line (or an empty one). */
export function marketingLicenceMissing(files: readonly ZipEntry[],
  lines: readonly ZipLicenceLine[]): string[] {
  const have = new Set(lines.filter((l) => l.licence.trim() !== ""
    && l.holder.trim() !== "").map((l) => l.path));
  return marketingAssetPaths(files).filter((p) => !have.has(p));
}

/** The licence note: one line for every asset in the site. */
export function marketingLicenceNote(name: string,
  files: readonly ZipEntry[], lines: readonly ZipLicenceLine[]): string {
  const by = new Map(lines.map((l) => [l.path, l]));
  const rows = marketingAssetPaths(files).map((p) => {
    const l = by.get(p);
    return `  ${p}\n    Licence: ${l?.licence.trim()}\n`
      + `    Rights held by: ${l?.holder.trim()}`;
  });
  return [`Licence note: ${name}`, "",
    "Each picture, font, film and sound in this site, with the licence "
    + "that lets you use it and who holds the rights. Keep this note "
    + "with the site.", "", `Assets (${rows.length}):`, "", ...rows, "",
    "This note records the licence lines given for this delivery. It "
    + "is not legal advice.", ""].join("\n");
}

/** What is wrong with the reports of a delivery, said in words. */
export function marketingReportProblems(files: readonly ZipEntry[],
  r: ZipReports | undefined): string[] {
  if (!r) return ["no reports were given"];
  const out: string[] = [];
  const miss = marketingLicenceMissing(files, r.licences);
  if (miss.length) out.push(`no licence line for: ${miss.join(", ")}`);
  for (const [what, text] of [["scan report", r.scan],
    ["audit, smart-answer visibility and schema report", r.audit]] as const) {
    if ((text ?? "").trim().length < MARKETING_REPORT_MIN) {
      out.push(`the ${what} is missing or empty`);
    }
  }
  return out;
}

/** The three report files of a zip. */
export function marketingReportFiles(name: string,
  files: readonly ZipEntry[], r: ZipReports): ZipEntry[] {
  const text = (s: string) => Buffer.from(s.endsWith("\n") ? s
    : `${s}\n`, "utf8");
  return [{ path: MARKETING_LICENCE_PATH, bytes: text(
    marketingLicenceNote(name, files, r.licences)) },
  { path: MARKETING_SCAN_PATH, bytes: text(r.scan) },
  { path: MARKETING_AUDIT_PATH, bytes: text(r.audit) },
  ...(r.licenceTexts ?? []).filter((t) =>
    !files.some((f) => f.path === t.path))];
}

/** Our own fonts (`fonts`) with no licence text beside them in the zip:
 * an `-OFL.txt` in the font's folder, in the site or added by the
 * delivery. A client's own font is not ours to give a licence text. */
export function marketingFontTextsMissing(paths: readonly string[],
  fonts: readonly string[]): string[] {
  const folder = (p: string) => p.slice(0, p.lastIndexOf("/") + 1);
  const txt = paths.filter((p) => /-OFL\.txt$/.test(p)).map(folder);
  return fonts.filter((f) => !txt.includes(folder(f)));
}

/** The report paths a listing of a zip lacks. */
export const marketingReportsMissing = (paths: readonly string[]) =>
  MARKETING_REPORT_PATHS.filter((p) => !paths.includes(p));
