// LEDGER 4ty: a 3D model of a product runs the five steps; the picture
// and the mesh come from the approved path, the pre-make gate asks first.
import test from "node:test";
import assert from "node:assert/strict";
import { openGate } from "./lib/pre-make.mjs";
import { makeModel3d } from "./lib/asset-3d/photo-model.mjs";
import { assetRecordOf } from "./lib/gen-loop.mjs";
import { config, fakeModel } from "./lib/gen-loop-testkit.mjs";

function seams(log) {
  return {
    call: async (model, input) => { log.push(`call:${model.split("/")[1]}`);
      return /nano/.test(model) ? { images: [{ url: "https://x/p.png" }] }
        : { model_glb: { url: "https://x/m.glb" } }; },
    get: async (url) => { log.push(`get:${url.split("/").pop()}`);
      return glb(url); },
  };
}

// turned (24 December): no draft is bought; one picture and one mesh
/** A whole model file, as far as its header says, ending in its name. */
function glb(name) {
  const head = Buffer.alloc(12);
  head.write("glTF");
  head.writeUInt32LE(12 + name.length, 8);
  return Buffer.concat([head, Buffer.from(name)]);
}

const views = async () => [{ name: "f1.png", bytes: Buffer.from("v") }];

test("sheet, review on Opus, adjusted, then one picture and mesh",
  async () => {
    const log = [];
    const asked = [];
    const model = fakeModel({}, asked);
    const ask = async (c) => model({ ...c, segments: [...String(
      c.carried).matchAll(/## segment (\S+)/g)].map((m) => ({
        id: m[1] })) });
    const r = await makeModel3d("a baby cot", "J-3d:1", {
    service: "website", ...seams(log), views,
      ask, config: config(false), premake: openGate() });
    assert.equal(r.held, false);
    assert.equal(r.record.status, "final");
    assert.deepEqual(asked.map((c) => c.step), ["draft", "review",
      "adjust", "confirm",
      "review"]);
    assert.equal(log.filter((x) => x.startsWith("call:nano")).length, 1);
    assert.equal(log.filter((x) => x.startsWith("call:hunyuan")).length, 1);
    const where = { client: "c", jobNumber: "J", path: "assets/cot.glb",
      at: "2026-12-20T10:00:00.000Z" };
    const rec = assetRecordOf({ content: r.content, record: r.record },
      where);
    assert.equal(rec.model, "hunyuan-3d-v3.1");
    assert.equal(rec.route, "fal");
  });

test("held (4ts): nothing is bought, no model is final",
  async () => {
    const log = [];
    const r = await makeModel3d("a baby cot", "J-3d:2", {
    service: "website", ...seams(log), views,
      ask: async (c) => fakeModel()({ ...c, segments: [] }),
      config: config(true), premake: openGate() });
    assert.equal(r.held, true);
    assert.equal(r.content, null);
    assert.deepEqual(log, []);
  });

test("the pre-make pause refuses before any render call", async () => {
  const log = [];
  await assert.rejects(() => makeModel3d("a baby cot", "J-3d:3", {
    service: "website",
    ...seams(log), views,
    ask: async (c) => fakeModel()({ ...c, segments: [] }),
    config: config(false),
    premake: { ...openGate(), visualMaking: { paused: true } } }),
  /paused/);
  assert.deepEqual(log, []);
});
