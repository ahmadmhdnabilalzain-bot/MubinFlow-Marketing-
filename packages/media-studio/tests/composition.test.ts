// The composition route: the studio's own components, rendered.
import { describe, expect, it } from "vitest";
import { expectRendered } from "./shape";
import {
  CLIENT, COMPOSITION, rig, skipReason, store, UNFINISHED,
} from "./kit";

const d = describe.skipIf(skipReason() !== null);

d("a composition on the studio", () => {
  it("renders stills, a draft and a final", async () => {
    const { media, files } = rig();
    const source = await store(files, "composition", COMPOSITION);
    const s = await media.renderPiece(CLIENT, { piece: "c1",
      route: "composition", source, mode: "stills", times: [0, 0.4] });
    const so = await expectRendered(files, s, "stills");
    expect(so.frames.map((f) => f.atMs)).toEqual([0, 400]);
    const draft = await media.renderPiece(CLIENT, { piece: "c1",
      route: "composition", source, mode: "draft" });
    const dr = await expectRendered(files, draft, "draft");
    const fin = await media.renderPiece(CLIENT, { piece: "c1",
      route: "composition", source, mode: "final" });
    const fo = await expectRendered(files, fin, "final");
    expect(fo.measures.lengthMs).toBeGreaterThan(500);
    expect(fo.measures.sizeBytes).toBeGreaterThan(0);
    expect(dr.measures.sizeBytes).toBeGreaterThan(0);
  }, 300_000);

  it("delivers only a finished piece: blur and depth of field", async () => {
    const { media, files } = rig();
    const source = await store(files, "composition", UNFINISHED);
    const r = await media.renderPiece(CLIENT, { piece: "c1",
      route: "composition", source, mode: "final" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe("render-refused");
      expect(r.message).toMatch(/no motion blur/);
      expect(r.message).toMatch(/no depth of field/);
    }
    // a draft and stills of the same piece are not delivery
    const draft = await media.renderPiece(CLIENT, { piece: "c1",
      route: "composition", source, mode: "draft" });
    expect(draft.ok).toBe(true);
  }, 120_000);

  it("refuses a composition in the studio's words", async () => {
    const { media, files } = rig();
    const bad = JSON.stringify({ ...JSON.parse(COMPOSITION), extra: 1 });
    const source = await store(files, "composition", bad);
    const r = await media.renderPiece(CLIENT, { piece: "c1",
      route: "composition", source, mode: "final" });
    expect(r.ok === false && r.code).toBe("render-refused");
  }, 60_000);

  it("never reads a file outside the studio's folders", async () => {
    const { media, files } = rig();
    const c = JSON.parse(COMPOSITION);
    c.sources[0].path = "/etc/hostname";
    const source = await store(files, "composition", JSON.stringify(c));
    const r = await media.renderPiece(CLIENT, { piece: "c1",
      route: "composition", source, mode: "final" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/outside/);
  }, 60_000);

  it("holds a composition to the caller's limits", async () => {
    const { media, files } = rig({ limits: { maxFrames: 5 } });
    const source = await store(files, "composition", COMPOSITION);
    const r = await media.renderPiece(CLIENT, { piece: "c1",
      route: "composition", source, mode: "final" });
    expect(r.ok === false && r.message).toMatch(/limit is/);
  }, 60_000);
});
