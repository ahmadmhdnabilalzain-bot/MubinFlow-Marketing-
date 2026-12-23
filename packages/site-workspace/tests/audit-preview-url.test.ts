import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FakeRunner } from "../src/fake-runner";
import { PreviewStore } from "../src/previews";
import { SiteWorkspace } from "../src/service";

describe("whose preview an address is", () => {
  it("judges the address as a browser would open it", () => {
    const root = mkdtempSync(path.join(tmpdir(), "ws-"));
    const dist = path.join(root, "dist");
    mkdirSync(dist);
    writeFileSync(path.join(dist, "index.html"), "x");
    const previews = new PreviewStore({ root: path.join(root, "pv"),
      baseUrl: "http://preview.test" });
    const mine = previews.register("a", "t", dist);
    const theirs = previews.register("b", "t", dist);
    const ws = new SiteWorkspace({ root, runner: new FakeRunner(), previews,
      packs: { files: () => null, read: () => Buffer.alloc(0) },
      limits: { calls: 1, builds: 1, installs: 1, previews: 1 } });
    const own = `http://preview.test/${mine}/`;
    expect(ws.ownsUrl("a", "t", `${own}index.html`)).toBe(true);
    for (const up of ["..", "%2e%2e"]) {
      expect(ws.ownsUrl("a", "t", `${own}${up}/${theirs}/`)).toBe(false);
    }
  });
});
