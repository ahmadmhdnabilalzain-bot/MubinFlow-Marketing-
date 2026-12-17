// The guidelines file and its JSON twin (LEDGER 4mj), and the one way
// the code reads them back: the twin is checked against the schema and
// against a fresh hash of the study files, and a changed study file
// makes it stale. A stale or missing set is refused, never used.
import {
  existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import {
  MARKETING_FLOOR_POINTS, MarketingFloorGuidelines,
  type MarketingFloorGuideline,
} from "@payroll/contract";
import { repoRoot } from "../memory/repo-root";
import {
  marketingReadFloorStudy, MARKETING_FLOOR_DIR,
} from "./floor-guide-study";

const wrap = (text: string, first: string, rest: string): string[] => {
  const out: string[] = [];
  let line = first;
  for (const w of text.split(/\s+/)) {
    if (line.trim() !== "" && line.length + 1 + w.length > 80) {
      out.push(line);
      line = rest + w;
    } else line += (line === "" || line.endsWith(" ") ? "" : " ") + w;
  }
  return [...out, line];
};

const item = (g: MarketingFloorGuideline): string[] => [
  ...wrap(g.sentence, `- **${g.id}** (${g.point}):`, "  "),
  ...wrap(`Gate: ${g.check}. Sites: ${g.sites.join(", ")}.`, "  ", "  ")];

/** A page is cut at an item when it would pass this many lines (the
 * pack's limit is 300). */
export const MARKETING_FLOOR_PAGE_LINES = 280;
const START = "<!-- floor-guidelines:start -->";
const END = "<!-- floor-guidelines:end -->";

export type MarketingFloorPage = { name: string; title: string;
  /** What the index calls the page. */
  label: string; text: string };

/** The items of a page in pages of at most the limit, never splitting an
 * item: `parts` holds the heading lines and the items under them. */
function paged(name: string, title: string, head: string[],
  parts: string[][][], note: string[]): MarketingFloorPage[] {
  const pages: string[][] = [[]];
  let lines = head.length + note.length + 4;
  for (const part of parts) {
    const size = part.reduce((n, x) => n + x.length, 0);
    if (lines + size > MARKETING_FLOOR_PAGE_LINES && lines > 0
      && pages.at(-1)!.length > 0) { pages.push([]); lines = head.length; }
    pages.at(-1)!.push(...part.flat(), "");
    lines += size + 1;
  }
  return pages.map((body, k) => ({
    name: `guidelines-${name}${k === 0 ? "" : `-${k + 1}`}.md`,
    title, label: `${name}${pages.length === 1 ? "" : ` ${k + 1}`}`,
    text: [`# ${pages.length === 1 ? title : `${title}, part ${k + 1}`}`,
      "", ...note, "", ...head, ...body].join("\n")
      .replace(/\n{3,}/g, "\n\n").trimEnd() + "\n" }));
}

/** The guidelines as pages a person can read, 80 characters a line:
 * the general page(s), one for each sector, and the block that lists
 * them in the floor's index. */
export function marketingFloorPages(g: MarketingFloorGuidelines):
  MarketingFloorPage[] {
  const note = [`Verified: ${g.date}`, "",
    ...wrap("Made by the floor-guidelines step from the floor study files, "
      + `never by hand. Written by ${g.writer.model}, checked by `
      + `${g.checker.model} after ${g.rounds} round(s) back. A changed `
      + "study file makes this stale: rerun the step. Study hash:", "", ""),
    g.studyHash];
  const general = MARKETING_FLOOR_POINTS.flatMap((p) => {
    const here = g.general.filter((x) => x.point === p);
    return here.length === 0 ? [] : [[[`### ${p}`, ""], ...here.map(item)]];
  });
  return [...paged("general", "Floor guidelines: every site",
    ["## General: every site", ""], general, note),
  ...g.sectors.flatMap((s) => paged(s.sector,
    `Floor guidelines: ${s.sector}`, [`## Sector: ${s.sector}`, ""],
    s.guidelines.map((x) => [item(x)]), note))];
}

/** The block of the floor's index that links the pages. */
export const marketingFloorIndexBlock = (pages: MarketingFloorPage[]):
  string => [START, "## Guidelines", "",
  ...wrap("Made by the floor-guidelines step, never by hand. The "
    + "guidelines every page must meet, then each sector's own:", "", ""),
  "", ...pages.map((p) => `- [${p.label}](${p.name})`), END].join("\n");

/** Faults of a written set: a line over 80 characters, a page over 300
 * lines. Empty when there are none. */
export function marketingFloorPageProblems(files: { name: string;
  text: string }[], maxLines = 300): string[] {
  return files.flatMap((f) => [...(f.text.split("\n").length > maxLines
    ? [`${f.name}: ${f.text.split("\n").length} lines; the limit is `
      + `${maxLines}`]
    : []), ...f.text.split("\n").flatMap((l, i) => l.length > 80
    ? [`${f.name}:${i + 1}: ${l.length} characters; the limit is 80`]
    : [])]);
}

const PAGE = /^guidelines(-.+)?\.md$/;
/** The machine twin: outside the pack, every string at most 80
 * characters (a sentence is an array of lines, joined on reading). */
export const MARKETING_FLOOR_TWIN = "org/floor-guidelines.json";
const toTwin = (g: MarketingFloorGuidelines) => {
  const one = (x: MarketingFloorGuideline) => ({ ...x,
    sentence: wrapped(x.sentence) });
  return { ...g, studyHash: [g.studyHash.slice(0, 32),
    g.studyHash.slice(32)], general: g.general.map(one),
  sectors: g.sectors.map((s) => ({ ...s,
    guidelines: s.guidelines.map(one) })) };
};
/** Lines of at most 60 characters, so a quoted line with its indent and
 * comma stays inside 80. */
const wrapped = (t: string): string[] => {
  const out: string[] = [];
  let line = "";
  for (const w of t.split(/\s+/)) {
    if (line !== "" && line.length + 1 + w.length > 60) {
      out.push(line); line = w;
    } else line += (line === "" ? "" : " ") + w;
  }
  return [...out, line];
};
const fromTwin = (raw: unknown): unknown => {
  const one = (x: { sentence: string[] | string }) => ({ ...x,
    sentence: Array.isArray(x.sentence) ? x.sentence.join(" ")
      : x.sentence });
  const g = raw as { studyHash: string[] | string;
    general: { sentence: string[] }[];
    sectors: { guidelines: { sentence: string[] }[] }[] };
  return { ...g, studyHash: Array.isArray(g.studyHash)
    ? g.studyHash.join("") : g.studyHash, general: g.general.map(one),
  sectors: g.sectors.map((s) => ({ ...s,
    guidelines: s.guidelines.map(one) })) };
};

/** Writes the pages, the index block and the twin; returns the paths.
 * Throws, writing nothing, when a page or the twin breaks a limit. */
export function marketingWriteFloorGuidelines(root: string,
  g: MarketingFloorGuidelines, floorDir: string = MARKETING_FLOOR_DIR):
  string[] {
  const dir = path.join(root, floorDir);
  mkdirSync(dir, { recursive: true });
  const pages = marketingFloorPages(g);
  const twin = `${JSON.stringify(toTwin(g), null, 1)}\n`;
  const indexFile = path.join(dir, "index.md");
  const had = existsSync(indexFile) ? readFileSync(indexFile, "utf8") : "";
  const block = marketingFloorIndexBlock(pages);
  const at = had.indexOf(START);
  const end = had.indexOf(END);
  const index = at >= 0 && end > at
    ? `${had.slice(0, at)}${block}${had.slice(end + END.length)}`
    : `${had.trimEnd()}${had === "" ? "" : "\n\n"}${block}\n`;
  const bad = [...marketingFloorPageProblems([...pages, { name: "index.md",
    text: index }]), ...marketingFloorPageProblems([{ name:
    MARKETING_FLOOR_TWIN, text: twin }], Infinity)];
  if (bad.length > 0) {
    throw new Error(`floor guidelines: ${bad.slice(0, 5).join("; ")}`);
  }
  for (const f of readdirSync(dir)) {
    if (PAGE.test(f)) rmSync(path.join(dir, f));
  }
  pages.forEach((p) => writeFileSync(path.join(dir, p.name), p.text));
  writeFileSync(indexFile, index);
  mkdirSync(path.join(root, "org"), { recursive: true });
  const json = path.join(root, MARKETING_FLOOR_TWIN);
  writeFileSync(json, twin);
  return [...pages.map((p) => path.join(dir, p.name)), indexFile, json];
}

/** The twin, checked: it parses against the schema and its hash is the
 * hash of the study files now. Throws when it is missing, wrong or
 * stale. */
export function marketingLoadFloorGuidelines(root: string = repoRoot(),
  floorDir: string = MARKETING_FLOOR_DIR): MarketingFloorGuidelines {
  const file = path.join(root, MARKETING_FLOOR_TWIN);
  let raw: string;
  try { raw = readFileSync(file, "utf8"); } catch {
    throw new Error("floor guidelines: none written yet; run the step");
  }
  const g = MarketingFloorGuidelines.parse(fromTwin(JSON.parse(raw)));
  const now = marketingReadFloorStudy(root, floorDir).hash;
  if (now !== g.studyHash) {
    throw new Error("floor guidelines: stale, a study file changed since "
      + "they were written; run the step again");
  }
  return g;
}

export type MarketingFloorGuidelineSet = {
  sector: string;
  /** False when no study file speaks of the sector: only the general
   * guidelines, which rest on the sites of every sector, apply. */
  mapped: boolean;
  guidelines: MarketingFloorGuideline[];
};

/** The general guidelines plus the sector's own. A sector no study
 * file speaks of gets the general set. Pure: give it a loaded file. */
export function marketingSelectFloorGuidelines(g: MarketingFloorGuidelines,
  sector: string): MarketingFloorGuidelineSet {
  const own = g.sectors.find((s) => s.sector === sector);
  return { sector, mapped: own !== undefined,
    guidelines: [...g.general, ...(own?.guidelines ?? [])] };
}

/** `marketingFloorGuidelinesFor(sector)`: loads the twin (refusing a
 * stale one) and returns the guidelines the sector must meet. */
export function marketingFloorGuidelinesFor(sector: string,
  root: string = repoRoot(), floorDir: string = MARKETING_FLOOR_DIR):
  MarketingFloorGuidelineSet {
  return marketingSelectFloorGuidelines(
    marketingLoadFloorGuidelines(root, floorDir), sector);
}
