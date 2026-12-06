// What is refused before any renderer runs, and what is not made here.
import { describe, expect, it } from "vitest";
import { CLIENT, SCENE, rig, store } from "./kit";

describe("requests the adapter refuses", () => {
  const ask = async (over: Record<string, unknown>, route = "scene") => {
    const { media, files } = rig();
    const source = await store(files, route, SCENE);
    return media.renderPiece(CLIENT, { piece: "p1", route: "scene", source,
      mode: "stills", times: [0], ...over } as never);
  };

  it("refuses stills without times, and times without stills", async () => {
    expect((await ask({ times: undefined })).ok).toBe(false);
    expect((await ask({ mode: "draft", times: [0] })).ok).toBe(false);
  });

  it("refuses too many stills and times beyond the limit", async () => {
    const many = Array.from({ length: 13 }, (_, i) => i / 10);
    expect((await ask({ times: many })).ok).toBe(false);
    expect((await ask({ times: [601] })).ok).toBe(false);
  });

  it("refuses a bad piece key", async () => {
    const r = await ask({ piece: "../x" });
    expect(r.ok === false && r.code).toBe("invalid-input");
  });

  it("refuses a source stored for another route", async () => {
    const r = await ask({ route: "composition" });
    expect(r.ok === false && r.code).toBe("invalid-input");
  });

  it("refuses a source that is not there or is another client's", async () => {
    const { media, files } = rig();
    const source = await store(files, "scene", SCENE);
    const other = "00000000-0000-4000-8000-000000000002";
    const a = await media.renderPiece(other, { piece: "p1", route: "scene",
      source, mode: "stills", times: [0] });
    expect(a.ok === false && a.code).toBe("client-mismatch");
    const b = await media.renderPiece(CLIENT, { piece: "p1", route: "scene",
      source: `${CLIENT}/request-sheet/none.json`, mode: "stills",
      times: [0] });
    expect(b.ok === false && b.code).toBe("not-found");
  });

  it("estimates nothing for a render and refuses to generate", async () => {
    const { media } = rig();
    const e = await media.estimate(CLIENT, {} as never);
    expect(e).toEqual({ ok: true, estimate: 0 });
    const g = await media.generate(CLIENT, {} as never);
    expect(g.ok === false && g.code).toBe("not-connected");
  });
});
