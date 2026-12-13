import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadPack, setsOf } from "../src";

const rub = (t: string) => `## ${t}\n\n- 3: tells: names it; names two.\n`;

function made(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), "pack-"));
  const dir = path.join(root, "evals", "p");
  mkdirSync(dir, { recursive: true });
  for (const [f, t] of Object.entries(files)) {
    writeFileSync(path.join(dir, f), t);
  }
  return root;
}

const root = made({
  "scenarios.md": "## Scenario 1: one\nA\n## Scenario 10: ten\nB\n"
    + "## Scenario 2: two\nC\n",
  "rubric.md": rub("Scenario 1") + rub("Scenario 2")
    + rub("Scenario 10"),
  "scenarios-bar.md": "## Scenario B1: bar\nD\n## Scenario B2\nE\n",
  "rubric-bar.md": rub("Scenario B1"),
  "scenarios-stretch.md": "## Scenario 1: s\nF\n## S1: x\nG\n## CU-O1\nH\n",
  "rubric-stretch.md": rub("Scenario 1") + rub("S1") + rub("CU-O1"),
  "scenarios-orphan.md": "## Scenario Z1\nI\n",
});

describe("loadPack across files", () => {
  it("pairs each scenarios file with its rubric file", () => {
    const { scenarios, unrated } = loadPack(root, "p");
    expect(scenarios.map((s) => s.id)).toEqual(["1", "2", "10",
      "bar:B1", "stretch:1", "stretch:CU-O1", "stretch:S1"]);
    expect(unrated).toEqual(["bar:B2", "orphan:Z1"]);
    expect(scenarios.find((s) => s.id === "bar:B1")!.input).toBe("D");
  });
  it("keeps the same key apart in two sets", () => {
    const ids = loadPack(root, "p").scenarios.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("1");
    expect(ids).toContain("stretch:1");
  });
  it("picks one set", () => {
    expect(loadPack(root, "p", "stretch").scenarios
      .map((s) => s.id)).toEqual(["stretch:1", "stretch:CU-O1",
      "stretch:S1"]);
    expect(loadPack(root, "p", "").scenarios).toHaveLength(3);
    expect(() => loadPack(root, "p", "nope")).toThrow(/no set/);
    expect(setsOf(root, "p")).toEqual(["", "bar", "orphan", "stretch"]);
  });
});
