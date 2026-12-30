// A floor talk is on no talk clock: what comes back is a re-run over the
// same parts (its held row brings it, floor-guide-rows.mjs). It buys only
// what was never said, asks the silent seat once more, and that seat's
// words close the talk.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingFloorGuidelines } from "../../src/marketing";
import {
  checkerOn, floorRoot, goodDraft, rulerOn, studyOf, verdicts, writerOn,
} from "./floor-guide-kit";

const BAD = "general-type";
const no = { [BAD]: "no site shows that size" };

/** The seats of one run. `quiet` says nothing from that checker call on;
 * `never` refuses the guideline every time. */
function run(root: string, parts: string,
  o: { quiet?: number; never?: boolean; mute?: boolean } = {}) {
  const writer = writerOn(() =>
    JSON.stringify(goodDraft(studyOf(root).sites)));
  const checker = checkerOn((n, k) => o.quiet !== undefined
    && n >= o.quiet ? "" : verdicts(k.prompt,
    // only the first check of a draft carries every guideline
    o.never || k.prompt.includes("general-colour") ? no : {}));
  const ruler = o.mute ? checkerOn(() => "") : rulerOn();
  const calls = () => [writer, checker, ruler].map((s) => s.calls.length);
  const go = () => marketingFloorGuidelines({ root, writer, checker,
    ruler, partsDir: parts, now: () => "2026-12-17T08:00:00Z" });
  return { go, calls };
}

const world = () => ({ root: floorRoot(),
  parts: mkdtempSync(path.join(tmpdir(), "floor-parts-")) });
const filed = (parts: string) => (JSON.parse(readFileSync(
  path.join(parts, "talks.json"), "utf8")) as { state: string }[])
  .map((t) => t.state);

describe("a re-run resumes the floor's talks", () => {
  it("asks the silent checker again, and its yes closes the talk",
    async () => {
      const w = world();
      const first = run(w.root, w.parts, { quiet: 1 });
      expect((await first.go()).status).toBe("held");
      expect(filed(w.parts)).toEqual(["answered"]);
      const again = run(w.root, w.parts);
      expect((await again.go()).status).toBe("accepted");
      expect(again.calls()).toEqual([0, 1, 0]);
      expect(filed(w.parts)).toEqual(["confirmed"]);
    });
  it("asks a checker still silent only once a run, and holds", async () => {
    const w = world();
    await run(w.root, w.parts, { quiet: 1 }).go();
    const again = run(w.root, w.parts, { quiet: 0 });
    expect((await again.go()).status).toBe("held");
    // one asking, no repair turn; nothing else is bought
    expect(again.calls()).toEqual([0, 1, 0]);
  });
  it("asks the silent manager again, who rules, and it closes",
    async () => {
      const w = world();
      const first = run(w.root, w.parts, { never: true, mute: true });
      expect((await first.go()).status).toBe("held");
      expect(filed(w.parts)).toEqual(["open"]);
      const again = run(w.root, w.parts, { never: true });
      expect((await again.go()).status).toBe("accepted");
      // nothing redrafted: the ruling, and each side's one word on it
      expect(again.calls()).toEqual([1, 1, 1]);
      expect(filed(w.parts)).toEqual(["confirmed"]);
    });
});
