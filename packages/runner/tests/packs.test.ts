import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PackAccess, globToRegExp } from "../src/packs";

function rig() {
  const d = mkdtempSync(path.join(tmpdir(), "packs-"));
  mkdirSync(path.join(d, "a/sub"), { recursive: true });
  mkdirSync(path.join(d, "b"));
  writeFileSync(path.join(d, "a/SKILL.md"), "one\ntwo\nthree");
  writeFileSync(path.join(d, "a/sub/x.md"), "alpha beta");
  writeFileSync(path.join(d, "b/y.md"), "secret of b");
  writeFileSync(path.join(d, "outside.md"), "outside");
  symlinkSync(path.join(d, "outside.md"), path.join(d, "a/link.md"));
  return new PackAccess([{ id: "a", dir: path.join(d, "a") }]);
}

describe("packs", () => {
  it("reads inside a pack and counts the file as read", () => {
    const p = rig();
    expect(p.read("a/SKILL.md")).toBe("one\ntwo\nthree");
    expect(p.read("a/SKILL.md", 2, 1)).toBe("two");
    expect(p.filesRead()).toEqual(["a/SKILL.md"]);
  });
  it("refuses another pack, a parent path and a symlink out", () => {
    const p = rig();
    expect(() => p.read("b/y.md")).toThrow(/no such pack/);
    expect(() => p.read("a/../b/y.md")).toThrow(/leaves/);
    expect(() => p.read("a/../outside.md")).toThrow(/leaves/);
    expect(() => p.read("a/link.md")).toThrow(/leaves/);
    expect(() => p.read("/etc/passwd")).toThrow(/no such pack/);
    expect(p.filesRead()).toEqual([]);
  });
  it("globs and greps inside the packs only", () => {
    const p = rig();
    expect(p.glob("a/**/*.md")).toEqual(["a/SKILL.md", "a/sub/x.md"]);
    expect(p.grep("alpha")).toEqual(["a/sub/x.md:1:alpha beta"]);
    expect(p.grep("secret")).toEqual([]);
  });
  it("takes a leading (?i) flag in a pattern", () => {
    expect(rig().grep("(?i)ALPHA")).toEqual(["a/sub/x.md:1:alpha beta"]);
  });
  it("turns globs into expressions", () => {
    expect(globToRegExp("a/*.md").test("a/b/c.md")).toBe(false);
    expect(globToRegExp("a/**/c.md").test("a/b/c.md")).toBe(true);
  });
});
