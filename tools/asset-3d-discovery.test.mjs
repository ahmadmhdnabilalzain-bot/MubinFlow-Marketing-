import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isModelFile, MARKETING_ITEMS, MODEL_FILES } from
  "./lib/asset-3d/pipeline.mjs";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "lib",
  "asset-3d");

test("every models-*.mjs file of the folder is found", () => {
  const on = fs.readdirSync(dir).filter((f) => /^models-.*\.mjs$/.test(f));
  assert.deepEqual(MODEL_FILES, on.sort());
  assert.ok(MODEL_FILES.length >= 5);
});

test("every item of every model file is in the catalogue, once", async () => {
  const ids = new Set(MARKETING_ITEMS.map((i) => i.id));
  assert.equal(ids.size, MARKETING_ITEMS.length, "duplicate item id");
  for (const f of MODEL_FILES) {
    const m = await import(pathToFileURL(path.join(dir, f)).href);
    for (const item of Object.values(m).filter(Array.isArray).flat()) {
      assert.ok(ids.has(item.id), `${f}: ${item.id} not in the catalogue`);
    }
  }
});

test("planted: only models-<name>.mjs names are model files", () => {
  assert.equal(isModelFile("models-nature.mjs"), true);
  assert.equal(isModelFile("models-products-2.mjs"), true);
  for (const f of ["models.mjs", "model-nature.mjs", "models-x.test.mjs",
    "models-X.mjs", "xmodels-a.mjs", "models-a.mjs.bak"]) {
    assert.equal(isModelFile(f), false, f);
  }
});
