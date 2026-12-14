import {
  mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { packSource } from "../src/pack-source";

let dir: string;
const BIN = Buffer.from([0, 1, 255, 0, 7]);
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "sw-pack-"));
  const s = path.join(dir, "wd/templates/s");
  mkdirSync(path.join(s, "public/models"), { recursive: true });
  writeFileSync(path.join(s, "index.html"), "<p>x</p>");
  writeFileSync(path.join(s, "public/models/a.glb"), BIN);
  writeFileSync(path.join(dir, "secret.txt"), "secret");
  mkdirSync(path.join(dir, "other"));
  symlinkSync(path.join(dir, "secret.txt"), path.join(s, "leak.txt"));
  symlinkSync(path.join(dir, "other"), path.join(s, "out"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("the pack source", () => {
  const src = () => packSource([{ id: "wd", dir: path.join(dir, "wd") }]);
  it("lists the tree, nested, and leaves links out", () => {
    expect(src().files("wd/templates/s")).toEqual([
      { rel: "index.html", bytes: 8 },
      { rel: "public/models/a.glb", bytes: 5 }]);
  });
  it("reads binaries as they are", () => {
    expect(src().read("wd/templates/s", "public/models/a.glb"))
      .toEqual(BIN);
  });
  it("knows no other pack, nor a path that climbs", () => {
    for (const f of ["zz/templates/s", "wd", "wd/../secret.txt",
      "wd/templates/nope"]) {
      expect(src().files(f)).toBeNull();
    }
    expect(() => src().read("wd/templates/s", "../../../secret.txt"))
      .toThrow(/leaves/);
  });
  it("does not read a link", () => {
    expect(() => src().read("wd/templates/s", "leak.txt"))
      .toThrow(/leaves/);
  });
});
