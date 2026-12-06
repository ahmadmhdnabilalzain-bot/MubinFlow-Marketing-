// The scene route, end to end: source in through Files, frames, a
// contact sheet and a file out by reference.
import { describe, expect, it } from "vitest";
import { expectRendered } from "./shape";
import { CLIENT, SCENE, rig, skipReason, store } from "./kit";

const d = describe.skipIf(skipReason() !== null);

d("a scene on the studio", () => {
  it("renders stills at the times asked", async () => {
    const { media, files } = rig();
    const source = await store(files, "scene", SCENE);
    const r = await media.renderPiece(CLIENT, { piece: "p1",
      route: "scene", source, mode: "stills", times: [0, 0.5, 0.9] });
    const o = await expectRendered(files, r, "stills");
    expect(o.frames.map((f) => f.atMs)).toEqual([0, 500, 900]);
    expect(o.measures.framesWritten).toBe(3);
  }, 120_000);

  it("renders a draft and a final with measures", async () => {
    const { media, files } = rig();
    const source = await store(files, "scene", SCENE);
    for (const mode of ["draft", "final"] as const) {
      const r = await media.renderPiece(CLIENT, { piece: "p1",
        route: "scene", source, mode });
      const o = await expectRendered(files, r, mode);
      expect(o.measures.framesWritten).toBeGreaterThanOrEqual(25);
      expect(o.measures.lengthMs).toBeGreaterThan(900);
      expect(o.measures.sizeBytes).toBeGreaterThan(0);
      expect(o.measures.frameRate).toBeGreaterThan(0);
      expect(o.measures.loudnessLufs).toBeUndefined();
    }
  }, 240_000);

  it("passes a refusal on in the renderer's own words", async () => {
    const { media, files } = rig();
    const bad = SCENE.replace("window.seek=", "window.nope=");
    const source = await store(files, "scene", bad);
    const r = await media.renderPiece(CLIENT, { piece: "p1",
      route: "scene", source, mode: "stills", times: [0] });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe("render-refused");
      expect(r.message).toMatch(/seek/);
    }
  }, 60_000);

  it("lists a request outside the folder in the refusal", async () => {
    const { media, files } = rig();
    const bad = SCENE.replace("</script>", "fetch('http://example.invalid"
      + "/x');</script>");
    const source = await store(files, "scene", bad);
    const r = await media.renderPiece(CLIENT, { piece: "p1",
      route: "scene", source, mode: "stills", times: [0] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/example\.invalid/);
  }, 60_000);

  it("holds a scene to the caller's limits", async () => {
    const { media, files } = rig({ limits: { maxSeconds: 0.5 } });
    const source = await store(files, "scene", SCENE);
    const r = await media.renderPiece(CLIENT, { piece: "p1",
      route: "scene", source, mode: "draft" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/limit-seconds/);
  }, 60_000);
});
