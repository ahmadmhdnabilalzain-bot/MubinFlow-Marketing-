// media_render in `model` mode: a GLB from a shot, for the web
// developer's landing page build. Counts and limits come from the
// exporter's facts; nothing is trusted that the file does not carry.
import { describe, expect, it } from "vitest";
import { MARKETING_RENDER_LIMITS, MarketingMediaRenderInput }
  from "@payroll/contract";
import { said } from "./m2a-kit";
import { ask, scene, t9Rig, type T9Options } from "./t9-kit";

const WEB = "web-developer";
const LPB = "landing-page-build";
const model = (extra: Record<string, unknown> = {}) => scene({
  route: "shot", source: "{}", mode: "model", times: undefined, ...extra });

async function web(o: T9Options = {}) {
  const r = await t9Rig(o);
  const { host } = await r.run(WEB, LPB);
  return { r, host };
}

describe("media_render: model mode", () => {
  it("answers a GLB by reference with its facts", async () => {
    const { host } = await web();
    const a = ask(await host.call("media_render", model()));
    expect(a.ok).toBe(true);
    expect(a.output.mode).toBe("model");
    expect(a.output.file).toMatch(/^demo-bakery\/media\/.+\.glb$/);
    expect(a.output.frames).toEqual([]);
    expect(a.output.measures.model).toMatchObject(
      { triangles: 12000, materials: 2, bytes: 90000 });
    expect(a.output.left.model).toBe(2);
  });
  it("is limited to three a task, nine a piece", async () => {
    expect(MARKETING_RENDER_LIMITS.perTask.model).toBe(3);
    expect(MARKETING_RENDER_LIMITS.perPiece.model).toBe(9);
    const { host } = await web();
    for (let i = 0; i < 3; i += 1) {
      expect(ask(await host.call("media_render", model())).ok).toBe(true);
    }
    expect(said(ask(await host.call("media_render", model()))))
      .toMatch(/^over-quota/);
  });
  it("refuses a model over 500,000 triangles, in words", async () => {
    const { r, host } = await web({ media: { model: {
      triangles: 500_001 } } });
    const a = ask(await host.call("media_render", model()));
    expect(said(a)).toMatch(/^render-refused.*500001 triangles.*500000/);
    expect(r.media.log).toHaveLength(1);
  });
  it("refuses a model over 20 MB, in words", async () => {
    const { host } = await web({ media: { model: {
      bytes: 20 * 1024 * 1024 + 1 } } });
    expect(said(ask(await host.call("media_render", model()))))
      .toMatch(/^render-refused.*20 MB/);
  });
  it("refuses a model that comes without its counts", async () => {
    const { host } = await web({ media: { model: { omit: true } } });
    expect(said(ask(await host.call("media_render", model()))))
      .toMatch(/^render-refused.*without its counts/);
  });
  it("counts a refused model against the bound, as any render",
    async () => {
      const { host } = await web({ media: { model: {
        triangles: 600_000 } } });
      for (let i = 0; i < 3; i += 1) {
        expect(said(ask(await host.call("media_render", model()))))
          .toMatch(/^render-refused/);
      }
      expect(said(ask(await host.call("media_render", model()))))
        .toMatch(/^over-quota/);
    });
  it("is refused for any route but the shot, and with times", async () => {
    const { r, host } = await web();
    for (const extra of [{ route: "scene" }, { route: "composition" },
      { times: [0] }]) {
      expect(said(ask(await host.call("media_render", model(extra)))))
        .toMatch(/^bad-input/);
    }
    expect(r.media.log).toHaveLength(0);
  });
  it("is allowed the film maker too, on the shot route", async () => {
    const r = await t9Rig();
    const { host } = await r.run("film-editor", "video-deliverable");
    expect(ask(await host.call("media_render", model())).ok).toBe(true);
  });
});

describe("the contract: model mode", () => {
  const base = { piece: "k1", route: "shot", source: "{}", mode: "model" };
  it("takes the shot route only", () => {
    expect(MarketingMediaRenderInput.safeParse(base).success).toBe(true);
    for (const route of ["scene", "composition"]) {
      expect(MarketingMediaRenderInput.safeParse(
        { ...base, route }).success).toBe(false);
    }
  });
});
