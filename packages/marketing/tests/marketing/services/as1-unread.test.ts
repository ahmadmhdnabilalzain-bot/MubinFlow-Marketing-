// Round 34, AS1: with no survey of the client's site held, coverage
// rows written by hand are refused; the host's own numbers are the
// only ones that stand.
import { describe, expect, it } from "vitest";
import { said, submission } from "./m2a-kit";
import { ask, t9Rig } from "./t9-kit";

describe("coverage where the host holds no survey", () => {
  it("refuses rows an agent wrote by hand", async () => {
    const r = await t9Rig();
    const { host } = await r.run("social-media-manager",
      "assessment-social", null);
    const s = submission("assessment-social", 1, "draft");
    (s.document.body as any).coverage = [{ kind: "home", of: 2, read: 2 }];
    expect(said(ask(await host.call("artifact_submit", s))))
      .toMatch(/^not-ready: no survey of the client's site is held/);
  });
  it("takes the same assessment with no coverage rows", async () => {
    const r = await t9Rig();
    const { host } = await r.run("social-media-manager",
      "assessment-social", null);
    const s = submission("assessment-social", 1, "draft");
    delete (s.document.body as any).coverage;
    const a = ask(await host.call("artifact_submit", s));
    expect(a.ok, a.message).toBe(true);
  });
});
