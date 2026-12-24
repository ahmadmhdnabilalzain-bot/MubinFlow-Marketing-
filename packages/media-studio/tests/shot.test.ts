// The shot route: the 3D package's Three.js engine.
import { describe, expect, it } from "vitest";
import { expectRendered } from "./shape";
import { CLIENT, SHOT, rig, skipReason, store } from "./kit";
import { makeGlb } from "../../studio/three-d/tests/glb-fixture";

const d = describe.skipIf(skipReason() !== null);

d("a shot on the studio", () => {
  it("renders stills, and a final", async () => {
    const { media, files } = rig();
    const source = await store(files, "shot", SHOT);
    const s = await media.renderPiece(CLIENT, { piece: "s1",
      route: "shot", source, mode: "stills", times: [0, 0.5] });
    await expectRendered(files, s, "stills");
    const f = await media.renderPiece(CLIENT, { piece: "s1",
      route: "shot", source, mode: "final" });
    const o = await expectRendered(files, f, "final");
    expect(o.measures.frameRate).toBeCloseTo(10, 0);
  }, 300_000);

  it("refuses a model the engine would draw from shapes", async () => {
    const { media, files } = rig();
    for (const model of [{ kind: "box", size: [4, 4, 4] },
      { kind: "can", radius: 3, height: 9 }, { kind: "bean" }]) {
      const shot = JSON.parse(SHOT);
      shot.objects[0].model = model;
      const source = await store(files, "shot", JSON.stringify(shot));
      const r = await media.renderPiece(CLIENT, { piece: "s1",
        route: "shot", source, mode: "final" });
      expect(r.ok === false && r.message).toContain("drawn from shapes");
    }
  }, 60_000);

  it("refuses a shot in the 3D package's words", async () => {
    const { media, files } = rig();
    const bad = JSON.stringify({ ...JSON.parse(SHOT), version: 2 });
    const source = await store(files, "shot", bad);
    const r = await media.renderPiece(CLIENT, { piece: "s1",
      route: "shot", source, mode: "final" });
    expect(r.ok === false && r.code).toBe("render-refused");
  }, 60_000);

  it("uses Blender only when the caller says it is installed", async () => {
    const { media, files } = rig({ shotEngine: "blender" });
    const source = await store(files, "shot", SHOT);
    const r = await media.renderPiece(CLIENT, { piece: "s1",
      route: "shot", source, mode: "stills", times: [0] });
    // blenderInstalled is not set: the Three.js engine is used.
    expect(r.ok).toBe(true);
  }, 120_000);
});

d("a supplied model from the order's files", () => {
  it("is shown with no folder given by the caller", async () => {
    const { media, files } = rig({ shotAssets: undefined });
    const put = await files.put(CLIENT, { purpose: "media",
      extension: "glb", bytes: new Uint8Array(makeGlb()) });
    if (!put.ok) throw new Error(put.message);
    const shot = JSON.parse(SHOT);
    shot.objects[0].model.file = put.ref;
    const source = await store(files, "shot", JSON.stringify(shot));
    const r = await media.renderPiece(CLIENT, { piece: "s1",
      route: "shot", source, mode: "stills", times: [0] });
    await expectRendered(files, r, "stills");
  }, 120_000);
});
