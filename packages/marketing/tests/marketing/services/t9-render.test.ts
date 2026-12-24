import { describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { PIECE, ask, maker, scene, t9Rig } from "./t9-kit";

describe("media_render: who may call, and when", () => {
  it("answers the maker of the video deliverable with frames", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    const a = ask(await host.call("media_render", scene()));
    expect(a.ok).toBe(true);
    expect(a.output.asData).toBe(true);
    expect(a.output.frames.map((f: any) => f.atMs)).toEqual([0, 1000]);
    expect(a.output.left).toEqual({ stills: 199, draft: 100, final: 100,
      model: 100, frames: 100 });
    expect(a.output.notice).toMatch(/not checked/);
  });
  it("lets the maker of a design deliverable render too", async () => {
    const r = await t9Rig();
    const { host } = await r.run("graphic-designer", "design-deliverable");
    expect(ask(await host.call("media_render", scene())).ok).toBe(true);
  });
  it("refuses any other agent", async () => {
    const r = await t9Rig();
    for (const agent of ["social-media-manager", "creative-director",
      "copywriter"]) {
      const { host } = await r.run(agent, "video-deliverable");
      expect(said(ask(await host.call("media_render", scene()))))
        .toMatch(/^not-your-task/);
    }
  });
  it("refuses a task that is not for a deliverable of a piece",
    async () => {
      const r = await t9Rig();
      const { host } = await r.run("film-producer", "production-plan");
      expect(said(ask(await host.call("media_render", scene()))))
        .toMatch(/^not-your-task/);
    });
  it("refuses a piece other than the task's own", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    expect(said(ask(await host.call("media_render",
      scene({ piece: "k2" }))))).toMatch(/^not-your-task/);
  });
  it("refuses a task with no piece", async () => {
    const r = await t9Rig();
    const { host } = await maker(r, null);
    expect(said(ask(await host.call("media_render", scene()))))
      .toMatch(/^not-your-task/);
  });
  it("refuses a step that is not the maker's own", async () => {
    const r = await t9Rig();
    const { host } = await r.run("film-editor", "video-deliverable",
      PIECE, "review");
    expect(said(ask(await host.call("media_render", scene()))))
      .toMatch(/^not-your-task/);
  });
  it("refuses until the production plan is signed off", async () => {
    for (const plan of ["none", "in-review"] as const) {
      const r = await t9Rig({ plan });
      const { host } = await maker(r);
      expect(said(ask(await host.call("media_render", scene()))))
        .toMatch(/^not-ready/);
      expect(r.media.log).toHaveLength(0);
    }
  });
  it("is not connected when the port is off, and spends no bound",
    async () => {
      const r = await t9Rig({ media: { off: true }, renders: { stills: 1,
        draft: 1, final: 1 } });
      const { host } = await maker(r);
      for (let i = 0; i < 3; i += 1) {
        const a = ask(await host.call("media_render", scene()));
        expect(said(a)).toMatch(/^not-connected/);
      }
    });
});

describe("media_render: the input", () => {
  const bad = async (more: Record<string, unknown>) => {
    const r = await t9Rig();
    const { host } = await maker(r);
    const a = ask(await host.call("media_render", scene(more)));
    expect(said(a)).toMatch(/^bad-input/);
    expect(r.media.log).toHaveLength(0);
  };
  it("refuses stills without times, and times on a draft", async () => {
    await bad({ times: undefined });
    await bad({ times: [] });
    await bad({ mode: "draft" });
    await bad({ mode: "final" });
    await bad({ times: Array.from({ length: 13 }, (_, i) => i) });
    await bad({ times: [-1] });
  });
  it("refuses a source or files over the limits", async () => {
    await bad({ source: "x".repeat(60001) });
    await bad({ source: "" });
    await bad({ files: Array.from({ length: 13 }, (_, i) =>
      ({ path: `a${i}.js`, text: "1" })) });
    await bad({ files: [{ path: "a.js", text: "x".repeat(60001) }] });
    await bad({ source: "x".repeat(60000), files: [1, 2, 3, 4].map(
      (i) => ({ path: `a${i}.js`, text: "x".repeat(60000) })) });
  });
  it("refuses paths that leave the folder, repeats and index.html",
    async () => {
      await bad({ files: [{ path: "../a.js", text: "1" }] });
      await bad({ files: [{ path: "/a.js", text: "1" }] });
      await bad({ files: [{ path: "a//b.js", text: "1" }] });
      await bad({ files: [{ path: "a.js", text: "1" },
        { path: "a.js", text: "2" }] });
      await bad({ files: [{ path: "index.html", text: "1" }] });
    });
  it("refuses further files for a composition or a shot", async () => {
    await bad({ route: "composition", files: [{ path: "a.js", text: "1" }] });
    await bad({ route: "shot", files: [{ path: "a.js", text: "1" }] });
    await bad({ route: "page" });
  });
  it("refuses a source that could be a card number", async () => {
    await bad({ source: "pay with 4111 1111 1111 1111 now" });
    await bad({ files: [{ path: "a.js", text: "4111111111111111" }] });
  });
  it("refuses keys the input does not have", async () => {
    await bad({ client: "demo-bakery" });
    await bad({ cost: 5 });
  });
  it("stores the source, for the adapter to read through Files",
    async () => {
      const r = await t9Rig();
      const { host } = await maker(r);
      await host.call("media_render", scene({ files: [{ path: "a.js",
        text: "1" }] }));
      const req = r.media.log[0]!.request as { source: string;
        route: string; mode: string; piece: string };
      expect(req.route).toBe("scene");
      const f = await r.ports.files.read("demo-bakery", req.source);
      expect(f.ok).toBe(true);
      const body = JSON.parse(new TextDecoder().decode((f as any).bytes));
      expect(body.source).toBe("<html>seek</html>");
      expect(body.files).toEqual([{ path: "a.js", text: "1" }]);
    });
});
