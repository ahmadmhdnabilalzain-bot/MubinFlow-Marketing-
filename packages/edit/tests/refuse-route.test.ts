// The routed refusals: a need is refused in words unless the host says
// another tool does it, and then the answer names that tool.
import { describe, expect, it } from "vitest";
import {
  MARKETING_EDIT_NEEDS, marketingEditRouteRefusal,
} from "../src/index";
import { createEditService } from "../src/service";

const timeline = { canvas: { width: 480, height: 270, fps: 30 },
  sources: [{ id: "a1", path: "set/a1" }], tracks: [{ id: "v1",
    kind: "video", items: [{ id: "k1", source: "a1", in: 0, out: 2 }] }] };

describe("routed refusals", () => {
  it("refuses in words with nothing connected", () => {
    for (const k of MARKETING_EDIT_NEEDS) {
      expect(marketingEditRouteRefusal(k)).toMatchObject({ ok: false,
        code: "not-connected", kind: k });
    }
  });
  it("names the connected tool, only for the need it does", () => {
    const c = { cutout: "media_cutout" };
    expect(marketingEditRouteRefusal("cutout", c)).toMatchObject({
      ok: false, code: "use-tool", tool: "media_cutout" });
    expect((marketingEditRouteRefusal("cutout", c) as { message: string })
      .message).toContain("checks its price");
    expect(marketingEditRouteRefusal("relight", c)).toMatchObject(
      { code: "not-connected" });
  });
  it("offers no upscale, in-between or in-painting service", () => {
    const all = { enlarge: "up", newframes: "rife", removal: "fill" };
    for (const k of ["enlarge", "newframes", "removal"] as const) {
      const r = marketingEditRouteRefusal(k, all);
      expect(r).toMatchObject({ ok: false, code: "not-connected" });
      const words = JSON.stringify(r);
      expect(words).not.toMatch(/super-resolution|RIFE|inpainting model/i);
      expect(words).not.toMatch(/interpolation model|\(repeat\)/i);
      expect((r as { whatDoesIt: string }).whatDoesIt)
        .toMatch(/no service/i);
    }
  });
  it("reaches the agent through edit_try and edit_look", async () => {
    const svc = createEditService({ work: ".", files: {
      local: async () => null, keep: async () => "x" },
    connected: { cutout: "media_cutout" } });
    const a: any = await svc.try({ piece: "p1", timeline: timeline as any,
      op: { op: "refuse", need: "cutout" } });
    expect(a).toMatchObject({ ok: false, code: "use-tool" });
    const b: any = await svc.try({ piece: "p1", timeline: timeline as any,
      op: { op: "refuse", need: "enlarge" } });
    expect(b).toMatchObject({ ok: false, code: "not-connected",
      kind: "enlarge" });
  });
});
