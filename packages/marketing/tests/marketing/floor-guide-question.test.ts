// A Claude seat is given each prompt from the `Round N` line on as its
// task, after a fixed preface; a task holds a fixed number of
// characters. The huge material (a last draft, the points sent back, a
// bad answer) must sit before that line, never after it.
import { describe, expect, it } from "vitest";
import {
  MARKETING_COUNCIL_PREFACE as PREFACE,
  marketingCouncilQuestionAt as questionAt,
} from "../../src/marketing";
import {
  FLOOR_DRAFT_SHAPE, FLOOR_PATCH_SHAPE, FLOOR_SECTORS_SHAPE,
  floorCheckBatchPrompt, floorGeneralPrompt, floorRepairPrompt,
  floorSectorsPrompt, floorWriterPrompt,
} from "../../src/marketing/services/floor-guide-prompts";
import { floorRoot, goodDraft, studyOf } from "./floor-guide-kit";

/** The task a seat would be given: preface, blank line, question. */
function taskLength(prompt: string): number {
  const at = questionAt(prompt);
  expect(at).toBeGreaterThan(0);
  return `${PREFACE}\n\n${prompt.slice(at)}`.length;
}

/** What the council's prompts aim to fit in. */
const TASK_MAX = 2000;
describe("the question of every floor prompt fits a seat's task", () => {
  const s = studyOf(floorRoot());
  const sites = s.sites;
  const draft60k = "x".repeat(60_000);
  const why = Array.from({ length: 30 }, (_, i) =>
    `${i}`.padEnd(300, "w"));
  const back = { draft: draft60k, why };
  const sectors = Array.from({ length: 12 }, (_, i) => `sector-${i}`);
  const items = Array.from({ length: 40 }, (_, i) => ({
    id: `g${i}@s${i}`, sentence: "s".repeat(260), point: "type",
    check: "page-capture" }));
  const kinds: Record<string, string> = {
    writer1: floorWriterPrompt(s),
    writerBack: floorWriterPrompt(s, back),
    writerPatch: floorWriterPrompt(s, { ...back,
      base: goodDraft(sites) }),
    general: floorGeneralPrompt(s),
    sectors: floorSectorsPrompt({ sectors, files: s.files, sites },
      goodDraft(sites).general),
    check: floorCheckBatchPrompt({ items, data: "d".repeat(50_000),
      sites }),
    repairDraft: floorRepairPrompt("y".repeat(60_000), "z".repeat(5000),
      FLOOR_DRAFT_SHAPE),
    repairPatch: floorRepairPrompt("y".repeat(60_000), "z".repeat(5000),
      FLOOR_PATCH_SHAPE),
    repairSectors: floorRepairPrompt("y".repeat(60_000), "z".repeat(5000),
      FLOOR_SECTORS_SHAPE),
  };
  for (const [name, prompt] of Object.entries(kinds)) {
    it(`${name}: the task is at most ${TASK_MAX} characters`, () => {
      const n = taskLength(prompt);
      expect(n).toBeLessThanOrEqual(TASK_MAX);
    });
  }
});
