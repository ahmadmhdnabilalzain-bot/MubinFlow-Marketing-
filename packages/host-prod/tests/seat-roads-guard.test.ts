// A new road from the server to a seat is red until it is listed with a
// walk or a reason. A road is a server file that names a model door or
// loads a tool which, by its imports, reaches the model call.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SEAT_ROADS } from "./seat-roads-list";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const LIB = path.join(ROOT, "tools/lib");
const DOORS = ["claude-ask", "claudeAsk", "claude-seat",
  "claude-agent-sdk", "sdkSee", "sdkSession", "doorSession",
  "createRunner", "askOf\\(", "readerOf\\(", "decideOf\\(",
  "panelRuler", "asIntake", "runnerIntake", "runnerConsentReader",
  "runnerMailReader", "claudeSeatDrafter", "claudeWatchAfter"];

/** The tools whose imports lead to the model call. */
function reaching() {
  const imports = new Map(readdirSync(LIB)
    .filter((f) => f.endsWith(".mjs") && !/test|cases/.test(f))
    .map((f) => [f, [...readFileSync(path.join(LIB, f), "utf8").matchAll(
      /(?:from\s+|import\(\s*)['"]\.\/([\w.-]+\.mjs)['"]/g)]
      .map((m) => m[1]!)]));
  const reach = new Set(["claude-ask.mjs"]);
  for (let n = 0; n !== reach.size;) {
    n = reach.size;
    for (const [f, named] of imports) {
      if (named.some((x) => reach.has(x))) reach.add(f);
    }
  }
  return [...reach].map((f) => `[/"']${f.replaceAll(".", "\\.")}`);
}

const files = (d: string): string[] => readdirSync(d,
  { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? files(path.join(d, e.name)) : [path.join(d, e.name)]);

describe("the list of roads", () => {
  it("lists every file of the server that can reach a model", () => {
    const reaches = new RegExp([...DOORS, ...reaching()].join("|"));
    const found = ["host-prod", "worker-service", "runner", "arabic-gate"]
      .flatMap((p) => files(path.join(ROOT, "packages", p, "src")))
      .filter((f) => reaches.test(readFileSync(f, "utf8")))
      .map((f) => path.relative(path.join(ROOT, "packages"), f));
    expect(found.length).toBeGreaterThan(30);
    expect(found.filter((f) => !SEAT_ROADS[f])).toEqual([]);
  });
});
