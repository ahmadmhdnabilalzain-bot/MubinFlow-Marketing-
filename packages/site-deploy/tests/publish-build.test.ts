// The finished build is put where the host serves and delivers it,
// whole: readers see the old build or the new one, never a part.
import {
  existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { publishBuild, readBuildFilesOf } from "../src";

const tmp = () => mkdtempSync(path.join(tmpdir(), "publish-"));
const built = (html: string, extra?: string) => {
  const dir = tmp();
  mkdirSync(path.join(dir, "img"));
  writeFileSync(path.join(dir, "index.html"), html);
  writeFileSync(path.join(dir, "img", extra ?? "a.png"), "x");
  return dir;
};
const names = (b: { root: string; name: string }) =>
  readBuildFilesOf(b).map((f) => f.path);

describe("publishBuild", () => {
  it("copies every file, then replaces an earlier build whole", () => {
    const b = { root: tmp(), name: "mf-1" };
    publishBuild(b, built("<h1>one</h1>", "old.png"));
    publishBuild(b, built("<h1>two</h1>", "new.png"));
    expect(names(b)).toEqual(["img/new.png", "index.html"]);
    // one served name and one kept copy: nothing staged or old is left
    expect(readdirSync(b.root).length).toBe(2);
  });

  it("replaces a plain folder left by an earlier write", () => {
    const b = { root: tmp(), name: "mf-2" };
    mkdirSync(path.join(b.root, b.name));
    writeFileSync(path.join(b.root, b.name, "stale.html"), "s");
    publishBuild(b, built("<h1>new</h1>"));
    expect(names(b)).toEqual(["img/a.png", "index.html"]);
  });

  it("keeps the old build when the new one has no page", () => {
    const b = { root: tmp(), name: "mf-3" };
    publishBuild(b, built("<h1>one</h1>"));
    expect(() => publishBuild(b, tmp())).toThrow(/no page/);
    expect(() => publishBuild(b, path.join(tmp(), "none"))).toThrow();
    expect(existsSync(path.join(b.root, b.name, "index.html"))).toBe(true);
  });
});
