// Every place that puts something out asks the one talk question: a new
// one that does not is found here.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../../..");
/** A call that publishes, launches, sends, charges, replies or releases. */
const OUT = [/\.publish\(cap/, /\.createCampaign\(cap/, /channel\.send\(/,
  /payments\.charge\(/, /await runReplies\(/,
  /marketingApplyMove[\s\S]*kind: "release"/,
  /kind: "release"[\s\S]*marketingApplyMove\(/];
const ASKS = /marketingTalkShut\(/;
/** Reached only through a door that has asked. */
const BEHIND = { "marketing/src/marketing/services/worker-carry.ts":
  "marketing/src/marketing/services/worker-one.ts" };

const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = path.join(dir, n);
  return statSync(p).isDirectory() ? files(p)
    : p.endsWith(".ts") && !p.endsWith(".test.ts") ? [p] : [];
});
const doors = readdirSync(ROOT).flatMap((pkg) => {
  const src = path.join(ROOT, pkg, "src");
  try { return files(src); } catch { return []; }
}).filter((f) => OUT.some((o) => o.test(readFileSync(f, "utf8"))))
  .map((f) => path.relative(ROOT, f));

it("finds the doors", () => {
  expect(doors.length).toBeGreaterThanOrEqual(8);
});

it.each(doors)("%s asks about talks", (door) => {
  const by = (BEHIND as Record<string, string>)[door] ?? door;
  expect(readFileSync(path.join(ROOT, by), "utf8")).toMatch(ASKS);
});
