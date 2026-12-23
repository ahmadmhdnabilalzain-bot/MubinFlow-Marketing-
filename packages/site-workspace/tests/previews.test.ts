import {
  mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MARKETING_PREVIEW_ID } from "@payroll/contract";
import { previewServer, fileOf } from "../src/preview-server";
import { PreviewStore } from "../src/previews";

let dir: string;
let dist: string;
let store: PreviewStore;
let n = 0;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "sw-pv-"));
  dist = path.join(dir, "dist");
  mkdirSync(path.join(dist, "assets"), { recursive: true });
  writeFileSync(path.join(dist, "index.html"), "<p>home</p>");
  writeFileSync(path.join(dist, "assets/a.js"), "console.log(1)");
  writeFileSync(path.join(dir, "secret.txt"), "secret");
  store = new PreviewStore({ root: path.join(dir, "pv"),
    baseUrl: "http://127.0.0.1:9", newId: () =>
      (n++).toString(16).padStart(24, "0") });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("previews", () => {
  it("register a built site under an id that fits the contract", () => {
    const id = store.register("c1", "t1", dist);
    expect(id).toMatch(MARKETING_PREVIEW_ID);
    expect(store.resolve("c1", "t1", id)).toEqual({
      baseUrl: `http://127.0.0.1:9/${id}/` });
  });
  it("belong to their own client and task alone", () => {
    const id = store.register("c1", "t1", dist);
    expect(store.resolve("c2", "t1", id)).toBeNull();
    expect(store.resolve("c1", "t2", id)).toBeNull();
    expect(store.resolve("c1", "t1", "pv_" + "0".repeat(24))).toBeNull();
    expect(store.resolve("c1", "t1", "../x")).toBeNull();
  });
  it("are copies: a later build does not change them", () => {
    const id = store.register("c1", "t1", dist);
    writeFileSync(path.join(dist, "index.html"), "<p>changed</p>");
    const f = fileOf(store, `/${id}/`);
    expect("file" in f && readFileSync(f.file, "utf8")).toBe("<p>home</p>");
  });
  it("need a built index.html", () => {
    rmSync(path.join(dist, "index.html"));
    expect(() => store.register("c1", "t1", dist)).toThrow(/build first/);
  });
  it("leave a link out of the copy", () => {
    symlinkSync(path.join(dir, "secret.txt"), path.join(dist, "leak.txt"));
    const id = store.register("c1", "t1", dist);
    expect("status" in fileOf(store, `/${id}/leak.txt`)).toBe(true);
  });
  it("are pruned by age", () => {
    let t = 1000;
    const s = new PreviewStore({ root: path.join(dir, "pv2"),
      baseUrl: "http://x", now: () => t, newId: () => "a".repeat(24) });
    const id = s.register("c1", "t1", dist);
    t = 1500;
    expect(s.prune(1000)).toBe(0);
    t = 3000;
    expect(s.prune(1000)).toBe(1);
    expect(s.resolve("c1", "t1", id)).toBeNull();
  });
});

describe("the preview server", () => {
  it("serves files of a preview and nothing else", async () => {
    const id = store.register("c1", "t1", dist);
    const s = previewServer(store, "127.0.0.1", 0);
    const { port } = await s.listen();
    const get = (p: string, init?: RequestInit) =>
      fetch(`http://127.0.0.1:${port}${p}`, init);
    try {
      const home = await get(`/${id}/`);
      expect(home.status).toBe(200);
      expect(home.headers.get("content-type")).toMatch(/text\/html/);
      expect(await home.text()).toBe("<p>home</p>");
      expect((await get(`/${id}/assets/a.js`)).headers
        .get("content-type")).toMatch(/javascript/);
      expect((await get(`/${id}/assets/a.js`, { method: "HEAD" })).status)
        .toBe(200);
      expect((await get(`/${id}/assets/`)).status).toBe(404);
      expect((await get(`/${id}/nope`)).status).toBe(404);
      expect((await get(`/pv_${"1".repeat(24)}/`)).status).toBe(404);
      expect(fileOf(store, `/${id}/../../secret.txt`)).toEqual(
        { status: 400 });
      expect(fileOf(store, `/${id}/a%00b`)).toEqual({ status: 400 });
      expect((await get(`/${id}/..%2f..%2fsecret.txt`)).status).toBe(400);
      expect((await get(`/${id}/`, { method: "POST" })).status).toBe(405);
      expect((await get(`/`)).status).toBe(404);
      expect(home.headers.get("x-robots-tag")).toMatch(/noindex/);
    } finally { await s.close(); }
  });
});

describe("a built folder that is a link", () => {
  it("is refused, so no other folder is shown", () => {
    const other = path.join(dir, "other");
    mkdirSync(other);
    writeFileSync(path.join(other, "index.html"), "<p>not yours</p>");
    const link = path.join(dir, "linked");
    symlinkSync(other, link);
    expect(() => store.register("c1", "t1", link)).toThrow(/build first/);
  });
});
