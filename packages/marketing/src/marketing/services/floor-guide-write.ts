// The guidelines file and its JSON twin (LEDGER 4mj), and the one way
// the code reads them back: the twin is checked against the schema and
// against a fresh hash of the study files, and a changed study file
// makes it stale. A stale or missing set is refused, never used.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  MARKETING_FLOOR_POINTS, MarketingFloorGuidelines,
  type MarketingFloorGuideline,
} from "@payroll/contract";
import { repoRoot } from "../memory/repo-root";
import {
  marketingReadFloorStudy, MARKETING_FLOOR_DIR,
  MARKETING_FLOOR_GUIDELINES_JSON, MARKETING_FLOOR_GUIDELINES_MD,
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
  `  Gate: ${g.check}. Sites: ${g.sites.join(", ")}.`];

/** The guidelines as a page a person can read, 80 characters a line. */
export function marketingFloorGuidelinesPage(g: MarketingFloorGuidelines):
  string {
  const general = MARKETING_FLOOR_POINTS.flatMap((p) => {
    const here = g.general.filter((x) => x.point === p);
    return here.length === 0 ? [] : [`### ${p}`, "", ...here.flatMap(item),
      ""];
  });
  const sectors = g.sectors.flatMap((s) => [`## Sector: ${s.sector}`, "",
    ...s.guidelines.flatMap(item), ""]);
  return ["# Floor guidelines", "", `Verified: ${g.date}`, "",
    ...wrap("Made by the floor-guidelines step from the floor study files, "
      + `never by hand. Written by ${g.writer.model}, checked by `
      + `${g.checker.model} after ${g.rounds} round(s) back. A changed `
      + "study file makes this stale: rerun the step. Study hash:", "", ""),
    g.studyHash, "",
    "## General: every site", "", ...general, ...sectors].join("\n")
    .replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

/** Writes the page and its twin; returns the two paths. */
export function marketingWriteFloorGuidelines(root: string,
  g: MarketingFloorGuidelines, floorDir: string = MARKETING_FLOOR_DIR):
  string[] {
  const dir = path.join(root, floorDir);
  mkdirSync(dir, { recursive: true });
  const md = path.join(dir, MARKETING_FLOOR_GUIDELINES_MD);
  const json = path.join(dir, MARKETING_FLOOR_GUIDELINES_JSON);
  writeFileSync(md, marketingFloorGuidelinesPage(g));
  writeFileSync(json, `${JSON.stringify(g, null, 1)}\n`);
  return [md, json];
}

/** The twin, checked: it parses against the schema and its hash is the
 * hash of the study files now. Throws when it is missing, wrong or
 * stale. */
export function marketingLoadFloorGuidelines(root: string = repoRoot(),
  floorDir: string = MARKETING_FLOOR_DIR): MarketingFloorGuidelines {
  const file = path.join(root, floorDir, MARKETING_FLOOR_GUIDELINES_JSON);
  let raw: string;
  try { raw = readFileSync(file, "utf8"); } catch {
    throw new Error("floor guidelines: none written yet; run the step");
  }
  const g = MarketingFloorGuidelines.parse(JSON.parse(raw));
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
