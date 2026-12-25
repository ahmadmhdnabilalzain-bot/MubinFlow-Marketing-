// A website picture is Nano Banana 3 at the planner and runner doors
// (5cv); social keeps its choice (4zm). No call is made.
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { pictureModelFor } from "../src/gen-models";
import { CLIENT, falQueue, request, rig, sheet } from "./kit";

beforeAll(() => injectGate(openGate()));

const png = new Uint8Array([137, 80, 78, 71]);
const ask = async (service: string | undefined, model: string) => {
  const s = falQueue("image", png);
  const r = await rig({ http: s.http, mayLeave: async () => true });
  const ref = await sheet(r, { kind: "image", job: "people",
    prompt: "a baker at the counter", ...(service ? { service } : {}) });
  return await r.media.estimate(CLIENT, request("image", {
    requestSheet: ref, provider: "fal", model,
    asked: { width: 1024, height: 1024, format: "png" } })) as
    { ok: boolean; message?: string };
};

describe("a website picture has one maker", () => {
  it("is Nano Banana 3 for a portrait and for every other kind", () => {
    for (const job of ["people", "food", "interior", undefined]) {
      expect(pictureModelFor(job, {}, "website")).toBe("nano_banana_3");
    }
    expect(pictureModelFor("people", {}, "social")).toBe("muse_image_2");
    expect(pictureModelFor("people", {})).toBe("muse_image_2");
  });
  it("refuses a website request that names another maker", async () => {
    for (const model of ["flux_3_1", "muse_image_2"]) {
      const got = await ask("website", model);
      expect(got.ok, model).toBe(false);
      expect(got.message).toMatch(/Nano Banana 3 only.*5cv/);
    }
  });
  it("plans a website portrait and keeps social's choice", async () => {
    expect((await ask("website", "auto")).ok).toBe(true);
    expect((await ask("website", "nano_banana_3")).ok).toBe(true);
    expect((await ask("social", "muse_image_2")).ok).toBe(true);
  });
});
