// Review of the starters: a scroll sequence is held until its frames are
// there, and a re-exported stand-in model is still refused.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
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
  home = mkdtempSync(path.join(tmpdir(), "review-starter-"));
  tree = new WorkspaceTree(path.join(home, "files"));
});
afterEach(() => rmSync(home, { recursive: true, force: true }));

/** A GLB of one mesh with `count` vertices, as another tool writes it. */
function glb(count: number): Buffer {
  const json = JSON.stringify({ asset: { version: "2.0",
    generator: "Some Exporter 4.2" },
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    accessors: [{ componentType: 5126, count, type: "VEC3" }] });
  const body = Buffer.from(json.padEnd(Math.ceil(json.length / 4) * 4));
  const head = Buffer.alloc(20);
  head.write("glTF", 0); head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + body.length, 8);
  head.writeUInt32LE(body.length, 12); head.write("JSON", 16);
  return Buffer.concat([head, body]);
}

function supplyModel(data: Buffer) {
  tree.writeBytes("public/models/product.glb", data);
  record(home, [shaOf(data)]);
}

const refusal = () => {
  try { lookBeforeBuild(tree, home); return ""; }
  catch (e) { return (e as Error).message; }
};

describe("the stand-in model", () => {
  it("is refused after a re-export that drops its mark", () => {
    supplyModel(glb(24));
    expect(refusal()).toMatch(/product\.glb: refused/);
  });
  it("lets a real model through", () => {
    supplyModel(glb(5000));
    expect(refusal()).toBe("");
  });
});

describe("the scroll sequence starter", () => {
  const from = "web-developer/templates/cap-scrollseq-starter";
  it("is held until every frame and still is supplied", () => {
    const got = seed(tree, packs, from);
    record(home, got.copied.map((p) =>
      shaOf(readFileSync(path.join(tree.root, p)))), { from, to: "" });
    const lacks = missingFor(tree.root, { from, to: "" });
    // 150 + 150 + 60 frames in two formats, and six stills
    expect(lacks).toHaveLength(726);
    expect(lacks).toContain("public/seq/desk-l/f149.avif");
    expect(lacks).toContain("public/seq/phone/f059.webp");
    expect(lacks).toContain("public/seq/still/phone-149.webp");
    expect(refusal()).toMatch(/needs files[\s\S]*and \d+ more/);
    expect(refusal().length).toBeLessThan(1000);
  });
});

describe("a starter with picture slots", () => {
  it.each([
    ["domgl-starter", 8, "assets/generated/work-08.jpg"],
    ["kinetic-starter", 2, "public/assets/generated/work-lead.jpg"],
    ["imagery-starter", 4, "assets/generated/hero.jpg"],
  ])("holds %s until its pictures are there", (name, count, one) => {
    const from = `web-developer/templates/${name}`;
    seed(tree, packs, from);
    const lacks = missingFor(tree.root, { from, to: "" });
    expect(lacks).toHaveLength(count);
    expect(lacks).toContain(one);
  });
});
