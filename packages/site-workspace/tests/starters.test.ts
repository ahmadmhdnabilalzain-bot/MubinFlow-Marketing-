// Every starter in the packs seeds whole, and passes the allowlist.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { checkLockfile, checkManifest } from "../src/allowlist";
import { packSource } from "../src/pack-source";
import { DRAWN_STARTERS, seed } from "../src/seed";
import { WorkspaceTree } from "../src/tree";

const SKILL = path.resolve(__dirname, "../../../skills/web-developer");
const T = path.join(SKILL, "templates");
const all = existsSync(T) ? readdirSync(T).filter((n) =>
  n.endsWith("-starter")) : [];
const names = all.filter((n) => !DRAWN_STARTERS[n]);
const dir = mkdtempSync(path.join(tmpdir(), "sw-st-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe.skipIf(names.length === 0)("the starters of the packs", () => {
  const src = packSource([{ id: "web-developer", dir: SKILL }]);
  it.each(all.filter((n) => DRAWN_STARTERS[n]))("%s is refused", (n) => {
    const tree = new WorkspaceTree(path.join(dir, n));
    expect(() => seed(tree, src, `web-developer/templates/${n}`))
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
