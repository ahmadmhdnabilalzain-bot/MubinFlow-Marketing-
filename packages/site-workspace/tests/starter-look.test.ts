// Unchanged starters go through the same check as agent code (5ad). Every
// starter folder is seeded and looked at, so none that is offered is
// refused; only our stand-in model is, until it is replaced.
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { lookBeforeBuild, record, shaOf } from "../src/look";
import { missingFor } from "../src/needs";
import { packSource } from "../src/pack-source";
import { seed } from "../src/seed";
import { WorkspaceTree } from "../src/tree";

const SKILL = path.resolve(import.meta.dirname,
  "../../../skills/web-developer");
const packs = packSource([{ id: "web-developer", dir: SKILL }]);
let home: string;
let tree: WorkspaceTree;
beforeEach(() => {
  home = mkdtempSync(path.join(tmpdir(), "starter-look-"));
  tree = new WorkspaceTree(path.join(home, "files"));
});
afterEach(() => rmSync(home, { recursive: true, force: true }));

const STARTERS = readdirSync(path.join(SKILL, "templates"),
  { withFileTypes: true }).filter((e) => e.isDirectory())
  .map((e) => e.name);
const STAND_IN = "public/models/stand-in.glb";

function supply(file: string) {
  tree.write(file, "supplied");
  record(home, [shaOf(Buffer.from("supplied"))]);
}

/** Seeds as the service does, supplies what is lacking, and looks. */
function look(name: string, keepStandIn = false): string {
  const from = `web-developer/templates/${name}`;
  const got = seed(tree, packs, from);
  record(home, got.copied.map((p) =>
    shaOf(readFileSync(path.join(tree.root, p)))), { from, to: "" });
  for (const f of missingFor(tree.root, { from, to: "" })) supply(f);
  if (!keepStandIn && got.copied.includes(STAND_IN)) supply(STAND_IN);
  try { lookBeforeBuild(tree, home); return ""; }
  catch (e) { return (e as Error).message; }
}

describe("an unchanged starter at the build", () => {
  it.each(STARTERS.filter((n) => n !== "cap-gpgpu-starter"))(
    "builds %s", (name) => {
      expect(look(name)).toBe("");
    });
  it("refuses the particle cloud starter at the seed (5bc)", () => {
    expect(() => look("cap-gpgpu-starter")).toThrow(/is refused/);
  });
  it.each(["cap-physics-starter", "spatial-starter"])(
    "refuses %s while it holds the stand-in model", (name) => {
      expect(look(name, true)).toMatch(/stand-in\.glb: refused/);
    });
  it("still checks a starter file the agent changed", () => {
    look("cap-camera-starter");
    tree.write("src/rig/chrome.js",
      "c.getContext('2d').arc(0, 0, 9, 0, 6);\n");
    expect(() => lookBeforeBuild(tree, home)).toThrow(/2D canvas/);
  });
});

describe("a starter's modelling scripts", () => {
  it("copies no script that imports one left behind", () => {
    const got = seed(tree, packs,
      "web-developer/templates/blender-products-starter");
    const have = new Set(got.copied.map((f) => path.basename(f, ".py")));
    const gone = got.skipped.filter((f) => f.endsWith(".py"))
      .map((f) => path.basename(f, ".py"));
    const broken = got.copied.filter((f) => f.endsWith(".py"))
      .filter((f) => gone.some((m) => !have.has(m) && new RegExp(
        `^(from|import) ${m}\\b`, "m").test(
        readFileSync(path.join(tree.root, f), "utf8"))));
    expect(broken).toEqual([]);
  });
});

describe("a starter's drawings", () => {
  it("its only SVG files are film grain", async () => {
    const { globSync } = await import("node:fs");
    const found = globSync("templates/**/*.svg", { cwd: SKILL })
      .filter((f) => !f.includes("node_modules"));
    expect(found.length).toBeGreaterThan(0);
    for (const f of found) {
      const tags = readFileSync(path.join(SKILL, f), "utf8")
        .match(/<\w+/g)!.map((t) => t.slice(1));
      expect(tags.filter((t) => !["svg", "filter", "feTurbulence",
        "feColorMatrix", "rect"].includes(t)), f).toEqual([]);
    }
  });
});
