// A picture is made with the model its plan names, with the plan's
// reason, out of the three allowed (LEDGER 4zm). Layered site pictures
// stay with Nano Banana 3 (4pc).
import { describe, expect, it } from "vitest";
import { said, storeDoc, CLIENT } from "./m2a-kit";
import { ask, make, mkRig, SITE, planBody } from "./mk-kit";

async function rig(need: string, model: string) {
  const r = await mkRig({ plan: "none", piece: SITE });
  await storeDoc(r, "generation-plan", 1, "signed-off",
    { signOff: { by: "creative-director", date: "2026-12-06" } },
    CLIENT, false, (b: any) => {
      const body = planBody(b);
      body.assets[0].model = model;
      body.assets[0].settings.push({ key: "need", value: need });
      return body;
    }, { key: SITE });
  const h = await r.run("web-developer", "website-build", null);
  const go = async () =>
    ask(await h.call("media_make",
      make("still-one", "choice-key-1", { piece: SITE })));
  const used = () => r.media.log.map((l) => l.request.model);
  return { go, used };
}

describe("media_make: the picture model", () => {
  it.each(["nano_banana_3", "flux_3_1", "muse_image_2"])(
    "is %s when the plan names it", async (model) => {
      const { go, used } = await rig("people", model);
      expect((await go()).ok).toBe(true);
      expect(used()).toEqual([model]);
    });
  it.each(["flux_3_1", "muse_image_2"])(
    "is never %s for a layered site picture", async (model) => {
      const { go, used } = await rig("site-imagery", model);
      expect(said(await go())).toMatch(/^plan-refused: .*Nano Banana 3/);
      expect(used()).toEqual([]);
    });
  it("is refused off the list, with the three named", async () => {
    const { go, used } = await rig("people", "z-image-turbo");
    expect(said(await go())).toMatch(
      /^plan-refused: .*nano_banana_3, flux_3_1, muse_image_2/);
    expect(used()).toEqual([]);
  });
});
