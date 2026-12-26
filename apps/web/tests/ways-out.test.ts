// Every way out, each with the test that proves an open talk holds it, or
// why none is needed. A new send door or client route that is not here
// fails.
import { existsSync, readdirSync, readFileSync, statSync }
  from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ASKS_ONLY, NO_WORK, PROVEN } from "./ways-out-list";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const files = (dir: string): string[] => {
  const at = path.join(ROOT, dir);
  return !existsSync(at) ? [] : readdirSync(at).flatMap((n) =>
    statSync(path.join(at, n)).isDirectory() ? files(`${dir}/${n}`)
      : [`${dir}/${n}`]);
};

/** A call that publishes, launches, sends, charges, replies, releases
 * or deploys. */
const SENDS = [/\.publish\(cap/, /\.createCampaign\(cap/,
  /channel\.send\(/, /payments\.charge\(/, /await runReplies\(/,
  /marketingApplyMove[\s\S]*kind: "release"/,
  /kind: "release"[\s\S]*marketingApplyMove\(/, /await stageSite\(/];

const doors = [...readdirSync(path.join(ROOT, "packages"))
  .flatMap((p) => files(`packages/${p}/src`)), ...files("tools/lib")]
  .filter((f) => /\.(ts|mjs)$/.test(f) && !f.includes(".test.")
    && SENDS.some((s) => s.test(read(f))));
const routes = files("apps/web/src/app").filter((f) =>
  /app\/(client|api)\/(.*\/)?(page\.tsx|route\.ts)$/.test(f));

const listed: Record<string, unknown> = { ...PROVEN, ...NO_WORK,
  ...ASKS_ONLY };

describe("the ways out", () => {
  it.each([...doors, ...routes])("%s is in the table", (way) => {
    expect(listed[way], way).toBeDefined();
  });
  it.each(Object.keys(listed))("%s still exists", (way) => {
    expect(existsSync(path.join(ROOT, way))).toBe(true);
  });
  it.each(Object.entries(PROVEN))("%s has its proof",
    (_way, [file, title]) => {
      expect(read(file)).toContain(title);
    });
});
