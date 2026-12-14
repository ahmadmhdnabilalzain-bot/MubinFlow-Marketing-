import {
  mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  FakeRunner, packSource, plainSite,
} from "@payroll/marketing-site-workspace";
import { parseWorkspaceConfig } from "../src/workspace-config";
import { workspacePart } from "../src/workspace-part";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "hp-ws-"));
  const pack = path.join(dir, "packs/web-developer");
  mkdirSync(path.join(pack, "templates/s/src"), { recursive: true });
  writeFileSync(path.join(pack, "templates/s/index.html"), "<p>x</p>");
  writeFileSync(path.join(pack, "templates/s/src/a.ts"), "export {}");
  writeFileSync(path.join(pack, "templates/s/logo.png"),
    Buffer.from([137, 80, 0, 255]));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const cfg = (extra: object = {}) => parseWorkspaceConfig({ on: true,
  root: path.join(dir, "ws"), previewRoot: path.join(dir, "pv"),
  previewPort: 18788, ...extra });

describe("the workspace configuration", () => {
  it("is off unless it is turned on, and has safe defaults", () => {
    const c = parseWorkspaceConfig(undefined);
    expect(c.on).toBe(false);
    expect(c.user).toBe("1000:1000");
    expect(c.previewHost).toBe("127.0.0.1");
    expect(c.image).toBe("node:22-slim");
  });
  it("refuses a root user, an unknown key and a bad port", () => {
    for (const bad of [{ user: "0:0" }, { user: "root" }, { x: 1 },
      { previewPort: 0 }, { registry: "not a url" }]) {
      expect(() => parseWorkspaceConfig(bad)).toThrow();
    }
  });
});

describe("the workspace part", () => {
  it("is nothing when off", () => {
    expect(workspacePart(parseWorkspaceConfig({}), {})).toBeNull();
  });
  it("seeds from the real packs, builds and serves a preview",
    async () => {
      const part = workspacePart(cfg(), { runner: new FakeRunner(plainSite()),
        packs: packSource([{ id: "web-developer",
          dir: path.join(dir, "packs/web-developer") }]) });
      const ctx = { client: "c1", task: "t1" };
      const h = part!.host;
      const s = await h.act(ctx, { act: "seed",
        from: "web-developer/templates/s" });
      expect(s).toMatchObject({ ok: true, data: { skipped: [] } });
      expect(readFileSync(path.join(dir, "ws/c1/t1/files/logo.png")))
        .toEqual(Buffer.from([137, 80, 0, 255]));
      await h.act(ctx, { act: "write", path: "package.json",
        content: "{}" });
      await h.act(ctx, { act: "install", packages: [] });
      expect(await h.act(ctx, { act: "build" })).toMatchObject({
        data: { status: "built" } });
      const p = await h.act(ctx, { act: "preview" });
      const id = (p.ok ? p.data.preview : "") as string;
      const r = await h.resolvePreview("c1", "t1", id);
      expect(r?.baseUrl).toBe(`http://127.0.0.1:18788/${id}/`);
      expect(await h.ownsUrl("c1", "t1", `${r!.baseUrl}x`)).toBe(true);
      expect(await h.ownsUrl("c2", "t1", `${r!.baseUrl}x`)).toBe(false);
      const run = await part!.start();
      try {
        const res = await fetch(`http://127.0.0.1:${run.port}/${id}/`);
        expect(res.status).toBe(200);
      } finally { await run.close(); }
    });
});
