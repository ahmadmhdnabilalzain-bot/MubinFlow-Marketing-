// The web developer's own path to a picture: a website build, a
// signed generation plan of the site's piece, then `media_make`
// act `make` by the web developer for one plan asset is accepted.
import { describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { ask, make, mkRig, SITE } from "./mk-kit";

const WEB = "web-developer";
const BUILD = "website-build";

describe("media_make: a website build with a generation plan", () => {
  it("makes one asset of the signed plan, not plan-refused", async () => {
    const r = await mkRig({ piece: SITE });
    const h = await r.run(WEB, BUILD, null);
    const a = ask(await h.call("media_make",
      make("still-one", "web-key-1", { piece: SITE })));
    expect(said(a)).not.toMatch(/^plan-refused/);
    expect(said(a)).not.toMatch(/^not-your-task/);
    expect(a.ok).toBe(true);
    expect(a.output).toMatchObject({ asset: "still-one", attempt: 1,
      state: "made", replayed: false });
    expect(r.media.log).toHaveLength(1);
  });
  it("is plan-refused when the piece has no plan, and spends nothing",
    async () => {
      const r = await mkRig({ plan: "none", piece: SITE });
      const h = await r.run(WEB, BUILD, null);
      const a = ask(await h.call("media_make",
        make("still-one", "web-key-2", { piece: SITE })));
      expect(said(a)).toMatch(/^plan-refused/);
      expect(r.media.log).toHaveLength(0);
    });
  it("is plan-refused while the plan is not signed", async () => {
    const r = await mkRig({ plan: "in-review", piece: SITE });
    const h = await r.run(WEB, BUILD, null);
    const a = ask(await h.call("media_make",
      make("still-one", "web-key-3", { piece: SITE })));
    expect(said(a)).toMatch(/^plan-refused/);
    expect(r.media.log).toHaveLength(0);
  });
});
