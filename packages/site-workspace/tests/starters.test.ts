// Every starter in the packs seeds whole, and passes the allowlist.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { checkLockfile, checkManifest } from "../src/allowlist";
import { packSource } from "../src/pack-source";
import { DRAWN_FILES, drawnFile, seed } from "../src/seed";
import { WorkspaceTree } from "../src/tree";

const SKILL = path.resolve(__dirname, "../../../skills/web-developer");
const T = path.join(SKILL, "templates");
// drawn whole, so no seed of it is made: its refusal is tested below
const CLOUD = "cap-gpgpu-starter";
const names = existsSync(T) ? readdirSync(T).filter((n) =>
  n.endsWith("-starter") && n !== CLOUD) : [];
const dir = mkdtempSync(path.join(tmpdir(), "sw-st-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe.skipIf(names.length === 0)("the starters of the packs", () => {
  const src = packSource([{ id: "web-developer", dir: SKILL }]);
  it("refuses the particle cloud starter whole (5bc)", () => {
    const tree = new WorkspaceTree(path.join(dir, "cloud"));
    expect(() => seed(tree, src,
      "web-developer/templates/cap-gpgpu-starter")).toThrow(/is refused/);
  });
  it.each(Object.keys(DRAWN_FILES).filter((n) => n !== CLOUD))(
    "%s leaves its drawn files", (n) => {
    const tree = new WorkspaceTree(path.join(dir, `drawn-${n}`));
    const r = seed(tree, src, `web-developer/templates/${n}`);
    expect(r.skipped.length).toBeGreaterThan(0);
    expect(r.copied.filter((f) => drawnFile(`${n}/${f}`))).toEqual([]);
  });
  it("refuses a folder that holds only drawn files", () => {
    const tree = new WorkspaceTree(path.join(dir, "only"));
    expect(() => seed(tree, src,
      "web-developer/templates/blender-products-starter/public/models"))
      .toThrow(/objects are never drawn in code/);
  });
  it.each(names)("%s seeds whole and passes the allowlist", (n) => {
    const tree = new WorkspaceTree(path.join(dir, n));
    const r = seed(tree, src, `web-developer/templates/${n}`);
    expect(r.copied.length).toBeGreaterThan(0);
    for (const f of r.copied) {
      expect(readFileSync(path.join(tree.root, f)).equals(
        readFileSync(path.join(T, n, f)))).toBe(true);
    }
    if (r.copied.includes("package.json")) {
      checkManifest(readFileSync(path.join(tree.root, "package.json"),
        "utf8"));
    }
    if (r.copied.includes("package-lock.json")) {
      checkLockfile(readFileSync(path.join(tree.root,
        "package-lock.json"), "utf8"));
    }
  });
});
