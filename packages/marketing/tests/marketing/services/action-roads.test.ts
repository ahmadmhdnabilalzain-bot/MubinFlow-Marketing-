// Every road that queues an action, and whether it gives the order: the
// release gate's ruler reads that order's signed brief. A road without
// one queues only what belongs to no order or carries no words.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PACKAGES = path.resolve(import.meta.dirname, "../../../..");
const GIVES = [
  "marketing/src/marketing/services/toolhost-release.ts",
  "marketing/src/marketing/services/post-make.ts",
  "worker-service/src/approved-posts.ts",
];
const WITHOUT: Record<string, string> = {
  "marketing/src/marketing/services/given-back.ts":
    "asks again for the same action, copied whole with its job number",
  "marketing/src/marketing/services/sync-spend.ts":
    "a protective pause of a campaign: it carries no words to rule on",
  "road/src/pieces.ts":
    "the scripted road's own test entries, never a client's order",
  "road/src/steps-silence.ts":
    "the scripted road's own test entry: money, never released unasked",
};
const QUEUES = /create\(\s*[\w.]+,\s*"action"/;

const files = (dir: string): string[] => readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? e.name === "node_modules" ? [] : files(path.join(dir, e.name))
  : e.name.endsWith(".ts") ? [path.join(dir, e.name)] : []);

const roads = () => readdirSync(PACKAGES).flatMap((p) => {
  try { return files(path.join(PACKAGES, p, "src")); } catch { return []; }
}).filter((f) => QUEUES.test(readFileSync(f, "utf8")))
  .map((f) => path.relative(PACKAGES, f).split(path.sep).join("/"));

describe("the roads that queue an action", () => {
  it("are all listed, with whether each gives an order", () => {
    expect(roads().sort())
      .toEqual([...GIVES, ...Object.keys(WITHOUT)].sort());
  });
  it("set the order's job number where they know it", () => {
    for (const f of GIVES) {
      expect(readFileSync(path.join(PACKAGES, f), "utf8"), f)
        .toMatch(/jobNumber/);
    }
  });
});
