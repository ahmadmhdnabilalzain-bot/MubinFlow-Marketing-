import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { atPlace } from "./lib/paid-place.mjs";
import { exportGlb } from "./lib/asset-3d/glb.mjs";
import { box, group, mat, mesh } from "./lib/asset-3d/shapes.mjs";
import { finishProblems, groundGap } from "./lib/asset-3d/glb-check.mjs";
import { falCall, makeMesh, makePicture, productPrompt } from
  "./lib/asset-3d/photo-model.mjs";

const at = async (y, h = 0.2) => exportGlb(group(mesh(box(0.1, h, 0.1, 0.002,
  1), mat("#888888"), [0, y, 0])), {});

test("an object resting on the ground has no gap", async () => {
  const g = await at(0.1);
  assert.ok(Math.abs(groundGap(g)) < 1e-6);
  assert.deepEqual(finishProblems(g, { tris: 900 }), []);
});

test("planted: an object floating above the ground is named", async () => {
  const g = await at(0.15);
  assert.ok(groundGap(g) > 0.04);
  assert.match(finishProblems(g)[0], /gap under the object/);
});

test("planted: an object sunk into the ground is named", async () => {
  assert.match(finishProblems(await at(0.05))[0], /gap under the object/);
});

test("planted: a tiny object and too many triangles are named", async () => {
  assert.match(finishProblems(await at(0.002, 0.004))[0], /under 1 cm/);
  assert.match(finishProblems(await at(0.1), { tris: 90000 })[0],
    /triangles/);
});

test("the picture prompt asks for one object and no words", () => {
  const p = productPrompt("a perfume bottle");
  assert.match(p, /One single object/);
  assert.match(p, /No text, no logo/);
});

test("a picture and a mesh come from the call's answer", async () => {
  const seen = [];
  const call = async (m, input) => {
    seen.push([m, input]);
    return m.includes("hunyuan") ? { model_glb: { url: "https://x/m.glb" } }
      : { images: [{ url: "https://x/p.png" }] };
  };
  const pic = await makePicture("a watch", call);
  assert.equal(pic, "https://x/p.png");
  assert.equal(await makeMesh(pic, call), "https://x/m.glb");
  assert.equal(seen[1][1].input_image_url, "https://x/p.png");
  await assert.rejects(makeMesh("u", async () => ({})), /no model/);
});

test("a fal call submits, polls and reads through the gateway seam",
  async () => {
    const sent = [];
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "fal-"));
    // a paid ask names its jobs folder and its piece
    const out = await atPlace("glb-check", () => falCall("m/x", { a: 1 },
      { every: 1, jobs, fetchFn: async (u) => {
        sent.push(String(u));
        const body = String(u).endsWith("/status") ? { status: "COMPLETED" }
          : String(u).endsWith("/response") ? { ok: 1 }
            : { status_url: "https://q/status", response_url:
              "https://q/response" };
        return new Response(JSON.stringify(body), { status: 200 });
      } }));
    assert.deepEqual(out, { ok: 1 });
    assert.deepEqual(sent, ["https://queue.fal.run/m/x", "https://q/status",
      "https://q/response"]);
  });
