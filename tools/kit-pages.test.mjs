import assert from "node:assert/strict";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { after, test } from "node:test";
import { buildKit, bundleBytes, KIT, kitBlocks, poolImports, ROOT }
  from "./lib/kit-pages.mjs";

const PACKAGE = path.join(ROOT, "packages/site-kit");
// two folders below the root, as the pages' build scripts expect
const OUT = path.join(ROOT, "packages/.kit-build");
after(() => rm(OUT, { recursive: true, force: true }));
const json = async (file) => JSON.parse(await readFile(file, "utf8"));

// rows of the form | `name` | version | ... | `package that locks it` |
async function listed() {
  const text = await readFile(path.join(KIT, "libraries.md"), "utf8");
  const row = /^\| `([^`]+)` \| ([\d.]+) \|.*\| `([\w-]+)` \|$/gm;
  return new Map([...text.matchAll(row)]
    .map(([, name, version, home]) => [name, { version, home }]));
}

test("every listed library is locked, installed and at that version",
  async () => {
    const rows = await listed();
    const ours = [...rows].filter(([, row]) => row.home === "site-kit");
    const kit = await json(path.join(PACKAGE, "package.json"));
    assert.deepEqual(ours.map(([name]) => name).sort(),
      Object.keys(kit.dependencies).sort());
    for (const [name, { version, home }] of rows) {
      const folder = path.join(ROOT, "packages", home);
      const locked = await json(path.join(folder, "package.json"));
      assert.equal(locked.dependencies[name], version, name);
      const found = await json(path.join(folder, "node_modules", name,
        "package.json"));
      assert.equal(found.version, version, name);
    }
  });

test("every listed library loads into a browser build", async () => {
  for (const [name, { home }] of await listed()) {
    assert.ok(await bundleBytes(name, home) > 1000, name);
  }
});

test("every import on any pool page is ours, the browser's or listed",
  async () => {
    const rows = await listed();
    for (const { page, from } of await poolImports()) {
      const name = from.startsWith("@")
        ? from.split("/").slice(0, 2).join("/") : from.split("/")[0];
      const ours = from.startsWith(".") || name === "packages"
        || name.startsWith("node:") || name.startsWith("@payroll/marketing-");
      assert.ok(ours || rows.has(name), `${page} imports ${from}`);
    }
  });

test("every script on a kit page runs or builds for a browser", async () => {
  const built = await buildKit(OUT);
  assert.ok(built.length >= 10, `only ${built.length} scripts`);
});

// a loop started by hand keeps drawing off screen and in a hidden tab
test("only the stage starts a three.js loop", async () => {
  for (const [file, { body }] of await kitBlocks()) {
    if (file === "stage.js") continue;
    assert.ok(!body.includes("setAnimationLoop"), `${file}: use run()`);
  }
});
