// The website knowledge core of one council run (LEDGER 4lp): the
// never list and the minimum bar, whole, always; plus the sections of
// the master guide and the premium-site checklist whose headings match
// the job's stage and sector. Chosen by code from the files' own
// headings, so every member, on any vendor, is given the same text,
// and a hash of that text says which. The files are read by the caller
// (`readCouncilCore` in the runner package); this file only chooses.
import { createHash } from "node:crypto";
import {
  MarketingCouncilCore, MARKETING_COUNCIL_PACK,
} from "@payroll/contract";

export type MarketingCoreFile = { path: string; text: string };
export type MarketingCoreJob = { sector: string; stage: "concept" | "build" };

/** Files given whole, whatever the job. */
const ALWAYS = /(^|\/)(anti-patterns(-2)?|minimum-bar)\.md$/;
/** Files whose `## ` sections are chosen by the job. */
const BY_SECTION = /(^|\/)(master-guide(-[23])?|premium-brand-site)\.md$/;

/** Heading words a stage asks for. */
export const STAGE_WORDS: Record<MarketingCoreJob["stage"], string[]> = {
  concept: ["concept", "composition", "colour", "typography",
    "type system", "layout", "scroll"],
  build: ["layout", "performance", "loading", "navigation", "copy",
    "asset", "cursor", "light"],
};

/** Heading words a sector adds, by words in the sector's name. */
export const SECTOR_WORDS: [RegExp, string[]][] = [
  [/software|technology|saas|platform|app/i, ["3d", "navigation"]],
  [/health|clinic|medical|dental|physio|care/i, ["copy", "asset"]],
  [/food|restaurant|cafe|hospitality|retail/i, ["asset", "light"]],
  [/property|real estate|construction/i, ["3d", "asset"]],
  [/legal|law|finance|insurance|advis/i, ["copy", "navigation"]],
];

const sectionsOf = (text: string) => text.split(/^(?=## )/m).slice(1)
  .map((body) => ({ heading: /^## (.+)$/m.exec(body)?.[1]?.trim() ?? "",
    body }));

/** The sections of `file` whose headings carry a wanted word. */
function chosen(file: MarketingCoreFile, words: string[]) {
  return sectionsOf(file.text).filter((s) => words.some((w) =>
    s.heading.toLowerCase().includes(w)));
}

const idsIn = (text: string) => [...text.matchAll(/^### ([A-Z]\d{1,2})\./gm)]
  .map((m) => m[1] as string);

/** Builds the core. Refuses (throws) a root with no never list. */
export function buildCouncilCore(files: MarketingCoreFile[],
  job: MarketingCoreJob): MarketingCouncilCore {
  const words = [...STAGE_WORDS[job.stage], ...SECTOR_WORDS.filter(
    ([re]) => re.test(job.sector)).flatMap(([, w]) => w)];
  const whole = files.filter((f) => ALWAYS.test(f.path))
    .sort((a, b) => a.path.localeCompare(b.path));
  if (whole.length < 3) throw new Error("the never list and the minimum "
    + "bar are not all there");
  const parts = files.filter((f) => BY_SECTION.test(f.path))
    .sort((a, b) => a.path.localeCompare(b.path))
    .flatMap((f) => chosen(f, words).map((s) => ({ file: f.path, ...s })));
  const text = [...whole.map((f) => `## FILE ${f.path}\n${f.text}`),
    ...parts.map((s) => `## FILE ${s.file}, section ${s.heading}\n${s.body}`)]
    .join("\n").trim();
  return MarketingCouncilCore.parse({
    hash: createHash("sha256").update(text).digest("hex"), text,
    files: whole.map((f) => f.path),
    sections: parts.map((s) => ({ file: s.file, heading: s.heading })),
    // only a rule the member was given may be cited (LEDGER 4lp): the
    // whole files and the chosen sections, nothing it merely saw named
    ruleIds: [...new Set([...whole.map((f) => idsIn(f.text)),
      ...parts.map((s) => idsIn(s.body))].flat())] });
}

/** Whether a core's hash is the hash of its text. */
export const coreHolds = (c: MarketingCouncilCore): boolean =>
  createHash("sha256").update(c.text).digest("hex") === c.hash;

export const COUNCIL_PACK = MARKETING_COUNCIL_PACK;

const blocks = (text: string) => text.split(/^(?=### [A-Z]\d{1,2}\.)/m)
  .filter((b) => /^### [A-Z]\d{1,2}\./.test(b));

/** The never list of a core, whole (the files of the never list). */
export function coreNeverText(c: MarketingCouncilCore): string {
  return c.text.split(/^(?=## FILE )/m).filter((p) =>
    /^## FILE \S*anti-patterns/.test(p)).join("\n");
}

/** The full text of the core's items with these ids, except those in
 * the never list (given whole). Used where the whole core is too dear. */
export function coreItemsText(c: MarketingCouncilCore, ids: string[]):
  string {
  const never = coreNeverText(c);
  return blocks(c.text).filter((b) => {
    const id = /^### ([A-Z]\d{1,2})\./.exec(b)?.[1] ?? "";
    return ids.includes(id) && !never.includes(b);
  }).join("\n");
}
