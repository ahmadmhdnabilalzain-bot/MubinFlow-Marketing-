// W-GATES-REACH 1: the page checks run on what the build made.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingRunSiteGates } from
  "../../../src/marketing/services/toolhost-pack-gates";
import { readBuilt } from "../../../../site-workspace/src/built-files";

describe("reach 1: a built folder is read and checked", () => {
  it("reads pages, styles, scripts and headers, nothing else", async () => {
    const dist = mkdtempSync(path.join(os.tmpdir(), "dist-"));
    mkdirSync(path.join(dist, "assets"));
    writeFileSync(path.join(dist, "index.html"), "<html><body></body></html>");
    writeFileSync(path.join(dist, "assets", "a.js"), "let a");
    writeFileSync(path.join(dist, "assets", "a.png"), "x");
    writeFileSync(path.join(dist, "_headers"), "/*\n X-Frame: DENY\n");
    const files = readBuilt(dist);
    expect(files.map((f) => f.path).sort()).toEqual(["_headers",
      "assets/a.js", "index.html"]);
    const r = await marketingRunSiteGates(files);
    expect(r.faults.join()).toMatch(/no Content-Security-Policy/);
    expect(r.faults.join()).toMatch(/index\.html: no-title/);
  });
});
