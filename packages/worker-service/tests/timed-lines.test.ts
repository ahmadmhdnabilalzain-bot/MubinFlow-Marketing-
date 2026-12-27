// No line that names an approval by time is sent without the one question
// "does silence approve this now?" (the posting gate's own answer).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(import.meta.dirname, "../src");
const TIMED = "preview|revised|reminder|month-ready|month-reminder";

// the direction question is about ideas: no post, so no posting gate
const files = readdirSync(SRC).filter((f) => f.startsWith("social-")
  && f !== "social-direction.ts")
  .map((f) => [f, readFileSync(path.join(SRC, f), "utf8")] as const);

describe("lines that name an approval by time", () => {
  it("are never written past the window's own helper", () => {
    const past = files.filter(([, s]) => new RegExp(
      `socialLine\\(\\s*["'](${TIMED})["']`).test(s))
      .map(([f]) => f);
    expect(past).toEqual([]);
  });
  it("name hours only in the helper that asks the gate", () => {
    const calls = files.filter(([f]) => f !== "social-film-watch.ts")
      .flatMap(([f, s]) => [...s.matchAll(
        /(?<!const )\blineFor\(([^,]*),/g)].map((m) => `${f}: ${m[1]}`));
    expect(calls.length).toBeGreaterThan(1);
    expect(calls.filter((c) => !c.endsWith(": null"))).toEqual([]);
  });
});
