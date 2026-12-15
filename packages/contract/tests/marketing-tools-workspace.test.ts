// The `import` act of `site_workspace`: its shape in the flat input
// the agents see, and the limits it carries.
import { describe, expect, it } from "vitest";
import {
  MARKETING_IMPORT_EXTENSIONS, MARKETING_WORKSPACE_LIMITS,
  MarketingWorkspaceInput,
} from "../src";

const parse = (v: unknown) => MarketingWorkspaceInput.safeParse(v);

describe("site_workspace import", () => {
  it("takes a ref and a path", () => {
    const r = parse({ act: "import", ref: "c1/media/a.png",
      path: "public/a.png" });
    expect(r.success).toBe(true);
    expect(r.data).toEqual({ act: "import", ref: "c1/media/a.png",
      path: "public/a.png" });
  });
  it.each([
    [{ act: "import", path: "a.png" }],
    [{ act: "import", ref: "c1/media/a.png" }],
    [{ act: "import", ref: "/etc/passwd", path: "a.png" }],
    [{ act: "import", ref: "c1/../x.png", path: "a.png" }],
    [{ act: "import", ref: "https://x.example/a.png", path: "a.png" }],
    [{ act: "import", ref: "c1/a.png", path: "a.png", content: "x" }],
  ])("refuses %j", (v) => {
    expect(parse(v).success).toBe(false);
  });
  it("keeps the other acts free of a ref", () => {
    expect(parse({ act: "read", path: "a", ref: "c1/a.png" }).success)
      .toBe(false);
  });
  it("names its limits and its file types", () => {
    expect(MARKETING_WORKSPACE_LIMITS.importsPerTask).toBe(60);
    expect(MARKETING_WORKSPACE_LIMITS.maxImportBytes).toBe(25_000_000);
    expect([...MARKETING_IMPORT_EXTENSIONS]).toEqual(["png", "jpg",
      "jpeg", "webp", "avif", "svg", "mp4", "webm", "glb", "gltf", "bin",
      "ktx2", "hdr", "exr", "ogg", "mp3", "wav", "json"]);
  });
});
