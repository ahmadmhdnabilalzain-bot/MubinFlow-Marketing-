import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT } from "../src/chain";
import { findingsOf } from "../src/findings";
import { run, type Evidence } from "../src/run";

const FILE = path.join(ROOT, "packages/e2e-agency/FINDINGS.md");
let ev: Evidence;

describe("one invented client through the whole agency", () => {
  it("runs to its furthest reachable step", async () => {
    ev = await run();
    const reached = (n: string) => ev.c.trace.stages.find((s) =>
      s.name === n)?.reached;
    for (const n of ["site", "intake", "onboarding", "strategy",
      "calendar", "post", "post-made", "approval", "publish",
      "arabic-review", "report", "report-sent"]) {
      expect(reached(n), n).toBe(true);
    }
    expect(reached("post-production")).toBe(false);
    expect(ev.posts.map((p) => p.state)).toEqual(["public", "public"]);
    expect(ev.posts.every((p) => typeof p.platformPostId === "string"))
      .toBe(true);
  }, 900_000);

  it("names every break in FINDINGS.md, with a real file", () => {
    const found = findingsOf(ev);
    expect(found.length).toBeGreaterThanOrEqual(8);
    const text = readFileSync(FILE, "utf8");
    for (const f of found) {
      expect(existsSync(path.join(ROOT, f.file)), f.file).toBe(true);
      expect(text, f.id).toContain(`## ${f.id} `);
      expect(text, f.id).toContain(f.file);
    }
    const listed = [...text.matchAll(/^## (E2E-\d+) /gm)].map((m) => m[1]);
    expect(listed.sort()).toEqual(found.map((f) => f.id).sort());
  });

  it("uses no live model and no outside host", () => {
    const hosts = ev.c.trace.stages.map((s) => s.how);
    expect(hosts).not.toContain("live");
    expect(ev.c.site.startsWith("http://127.0.0.1:")).toBe(true);
  });
});
