// The knowledge door takes a roster agent only: there is no nickname
// left to resolve, so a paid call that names anything else is refused.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const ROLE = /(?:\brole|MF_USAGE_ROLE):\s*["']([a-z-]+)["']/g;

it("the live image scripts and spend tests name roster agents", () => {
  const files = execFileSync("git", ["ls-files", "packages/*/live/*",
    "packages/*/tests/round2-spend.test.ts"],
  { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
  const wrong: string[] = [];
  for (const f of files) {
    const text = fs.readFileSync(path.join(root, f), "utf8");
    for (const m of text.matchAll(ROLE)) {
      const agent = path.join(root, "agents", m[1] as string, "agent.md");
      if (!fs.existsSync(agent)) wrong.push(`${f}: ${m[1]}`);
    }
  }
  expect(wrong).toEqual([]);
});
