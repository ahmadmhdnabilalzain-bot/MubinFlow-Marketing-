import { describe, expect, it } from "vitest";
import { said, submission } from "./m2a-kit";
import { ask, maker, scene, t9Rig } from "./t9-kit";

describe("bad-input names what is wrong", () => {
  it("names the path of the one wrong field of a document", async () => {
    const r = await t9Rig();
    const { host } = await r.run("graphic-designer", "video-deliverable");
    const s = submission("video-deliverable", 1, "draft", "demo-bakery",
      true);
    (s.document.body as any).files[0].fileSizeKb = "big";
    const m = said(ask(await host.call("artifact_submit", s)));
    expect(m).toMatch(/^bad-input: the input is not in its shape: /);
    expect(m).toMatch(/document\.body\.files\.0\.fileSizeKb/);
    expect(m.length).toBeLessThan(1500);
  });
  it("names the allowed values of a wrong enum", async () => {
    const r = await t9Rig();
    const { host } = await r.run("graphic-designer", "video-deliverable");
    const m = said(ask(await host.call("task_update", { client:
      "demo-bakery", task: "t", status: "finished" })));
    expect(m).toMatch(/status: /);
    for (const v of ["started", "blocked", "done"]) expect(m).toContain(v);
  });
  it("covers the other tools, and the new ones", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    expect(said(ask(await host.call("media_render", scene({ mode: "x" })))))
      .toMatch(/mode: /);
    expect(said(ask(await host.call("intake_read", { part: "x" }))))
      .toMatch(/part: /);
  });
  it("stays under the bound, and never echoes a value", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    const bad = Object.fromEntries(Array.from({ length: 40 }, (_, i) =>
      [`k${i}`, "SECRET-VALUE"]));
    const m = said(ask(await host.call("media_render", bad)));
    expect(m.length).toBeLessThan(1700);
    const many = said(ask(await host.call("media_render", scene({
      times: Array.from({ length: 11 }, () => -1) }))));
    expect(many).toMatch(/times\.0: /);
    expect(many).toMatch(/and 3 more/);
    expect(many.length).toBeLessThan(1700);
    expect(m.length).toBeLessThan(1700);
    expect(m).not.toContain("SECRET-VALUE");
  });
});
