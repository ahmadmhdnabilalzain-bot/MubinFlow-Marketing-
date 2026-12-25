// Owner rule: no talk ends because a number was reached. A model run is
// not armed with a clock over its whole length: it is watched for
// silence (`quietWatch`), and its turns and seconds are expected
// figures. A new run clock fails here unless listed with its reason.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../../../..");

/** Files that may still arm one, and why. */
const LISTED: Record<string, string> = {
  "packages/eval-run/src/bare.ts": "an exam run, no talk",
  "packages/eval-run/src/judge.ts": "an exam run, no talk",
  "packages/eval-run/src/pairwise-judge.ts": "an exam run, no talk",
  "packages/eval-run/src/graded.ts": "an exam run, no talk",
  "packages/runner/src/council-member.ts": "council limits: not yet ruled",
};

const CLOCK = new RegExp("(setTimeout\\([^;]*abort[^;]*maxSeconds|"
  + "AbortSignal\\.timeout\\([^)]*maxSeconds)", "s");
export const armsClock = (text: string): boolean => CLOCK.test(text);

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) {
      return e.name === "node_modules" ? [] : sources(path);
    }
    return /\.tsx?$/.test(e.name) ? [path] : [];
  });
}

const FILES = readdirSync(join(ROOT, "packages"), { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .flatMap((e) => {
    try { return sources(join(ROOT, "packages", e.name, "src")); }
    catch { return []; }
  }).concat(sources(join(ROOT, "apps/web/src")));

describe("no run clock over a model run", () => {
  it("sees one armed either way", () => {
    expect(armsClock("setTimeout(() => ctl.abort(),\n  l.maxSeconds)"))
      .toBe(true);
    expect(armsClock("AbortSignal.timeout(o.maxSeconds * 1000)"))
      .toBe(true);
    expect(armsClock("setTimeout(() => ctl.abort(), w.timeoutMs);"))
      .toBe(false);
  });
  it("finds none beyond those listed", () => {
    const armed = FILES.filter((p) => armsClock(readFileSync(p, "utf8")))
      .map((p) => p.slice(ROOT.length + 1)).sort();
    expect(armed).toEqual(Object.keys(LISTED).sort());
  });
});
