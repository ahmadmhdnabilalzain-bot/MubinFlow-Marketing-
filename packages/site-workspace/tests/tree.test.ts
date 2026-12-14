import {
  mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { folderName, segmentsOf, WorkspaceRefusal } from "../src/confine";
import { WorkspaceTree } from "../src/tree";

let dir: string;
let outside: string;
let tree: WorkspaceTree;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "sw-tree-"));
  outside = mkdtempSync(path.join(tmpdir(), "sw-out-"));
  writeFileSync(path.join(outside, "secret.txt"), "secret");
  tree = new WorkspaceTree(path.join(dir, "files"));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
  rmSync(outside, { recursive: true, force: true });
});

const code = (f: () => unknown) => {
  try { f(); } catch (e) {
    return e instanceof WorkspaceRefusal ? e.code : "other";
  }
  return "none";
};

describe("paths are confined", () => {
  it.each(["../x", "a/../../x", "/etc/passwd", "C:/x", "a\\b", "a//b",
    "./a", "a/./b", "", "a\0b", ".npmrc", "src/.npmrc", ".git/config",
    "a b", "é.txt"])("refuses %j", (p) => {
    expect(code(() => segmentsOf(p))).toBe("bad-input");
  });
  it("accepts plain paths", () => {
    expect(segmentsOf("src/App.tsx")).toEqual(["src", "App.tsx"]);
    expect(segmentsOf("src/[id].tsx")).toEqual(["src", "[id].tsx"]);
  });
  it("refuses a path too deep", () => {
    expect(code(() => segmentsOf(Array(13).fill("a").join("/"))))
      .toBe("bad-input");
  });
  it("refuses ids that are not folder names", () => {
    for (const id of ["..", "a/b", "", ".hid", "a..b"]) {
      expect(code(() => folderName(id))).toBe("bad-input");
    }
    expect(folderName("task_01-a.b")).toBe("task_01-a.b");
  });
  it("refuses a link that leads out, to read, write or list", () => {
    symlinkSync(outside, path.join(tree.root, "out"));
    expect(code(() => tree.read("out/secret.txt"))).toBe("refused");
    expect(code(() => tree.write("out/new.txt", "x"))).toBe("refused");
    expect(code(() => tree.list("out"))).toBe("refused");
  });
  it("refuses a link as the file itself", () => {
    symlinkSync(path.join(outside, "secret.txt"),
      path.join(tree.root, "s.txt"));
    expect(code(() => tree.read("s.txt"))).toBe("refused");
    expect(code(() => tree.write("s.txt", "x"))).toBe("refused");
  });
});

describe("files", () => {
  it("writes, reads, lists, removes", () => {
    tree.write("src/a.ts", "export {}");
    tree.write("index.html", "<p>x</p>");
    expect(tree.read("src/a.ts")).toBe("export {}");
    expect(tree.list().files.map((f) => f.path))
      .toEqual(["index.html", "src/a.ts"]);
    expect(tree.list("src").files.map((f) => f.path)).toEqual(["src/a.ts"]);
    tree.remove("src");
    expect(tree.list().files).toHaveLength(1);
    expect(code(() => tree.read("src/a.ts"))).toBe("not-found");
    expect(code(() => tree.remove("nope.txt"))).toBe("not-found");
  });
  it("takes text only", () => {
    expect(code(() => tree.write("a.bin", "a\0b"))).toBe("bad-input");
    mkdirSync(path.join(tree.root, "x"));
    writeFileSync(path.join(tree.root, "x/b.bin"), Buffer.from([1, 0, 2]));
    expect(code(() => tree.read("x/b.bin"))).toBe("bad-input");
  });
  it("keeps the install's and the build's files out of hand", () => {
    for (const p of ["node_modules/a.js", "dist/a.html",
      "package-lock.json"]) {
      expect(code(() => tree.write(p, "x"))).toBe("refused");
      expect(code(() => tree.remove(p))).toBe("refused");
    }
    expect(code(() => tree.read("node_modules/x/y.js"))).not.toBe("none");
  });
  it("refuses a lockfile named in another spelling", () => {
    for (const p of ["./package-lock.json", "package-lock.json/",
      "a/../npm-shrinkwrap.json"]) {
      expect(code(() => tree.write(p, "x"))).not.toBe("none");
    }
  });
  it("holds a file count and a byte limit", () => {
    const t = new WorkspaceTree(path.join(dir, "small"),
      { maxBytes: 20, maxFiles: 2, maxFileBytes: 12,
        maxSegmentChars: 100, maxDistFiles: 1, maxDistBytes: 1,
        maxLogChars: 1, maxListed: 1 });
    t.write("a", "12345678");
    t.write("b", "12345678");
    expect(code(() => t.write("c", "1"))).toBe("over-size");
    expect(code(() => t.write("b", "1234567890123"))).toBe("over-size");
    t.write("a", "1");
    expect(code(() => t.write("b", "123456789012"))).toBe("none");
    expect(t.usage()).toEqual({ files: 2, bytes: 13 });
    expect(t.list().files).toHaveLength(1);
    expect(t.list().more).toBe(1);
  });
  it("writes a set whole or not at all", () => {
    const t = new WorkspaceTree(path.join(dir, "set"),
      { maxBytes: 100, maxFiles: 2, maxFileBytes: 100, maxDepth: 12,
        maxSegmentChars: 100, maxDistFiles: 1, maxDistBytes: 1,
        maxLogChars: 1, maxListed: 9 });
    const rows = ["a", "b", "c"].map((p) => ({ path: p, content: "x" }));
    expect(code(() => t.writeAll(rows))).toBe("over-size");
    expect(t.usage().files).toBe(0);
    t.writeAll(rows.slice(0, 2));
    expect(t.usage().files).toBe(2);
  });
  it("does not count node_modules or dist", () => {
    mkdirSync(path.join(tree.root, "node_modules/x"), { recursive: true });
    writeFileSync(path.join(tree.root, "node_modules/x/i.js"), "x");
    mkdirSync(path.join(tree.root, "dist"));
    writeFileSync(path.join(tree.root, "dist/index.html"), "x");
    expect(tree.usage().files).toBe(0);
    expect(tree.read("dist/index.html")).toBe("x");
  });
});
