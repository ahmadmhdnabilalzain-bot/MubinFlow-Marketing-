// With Meta on from the start, the dossier is asked for what no source
// can read yet: the rule now says "figures not read: no source
// connected" instead of demanding figures. The sample dossier of the
// scripted agents says neither, so the study waits at the brief; a
// model that reads the refusal can write it. The road turns Meta on
// after the study (step 9) for this reason.
import { afterAll, describe, expect, it } from "vitest";
import { ROAD_WITH_META, openRoad, type Road } from "../src";
import { linkBySignIn, setUp, signUp } from "../src/steps-start";
import { openAndStudy } from "../src/steps-study";

describe("the study with Meta on from the start", () => {
  let r: Road;
  afterAll(async () => { await r?.stop(); });
  it("asks the dossier what no source reads", async () => {
    r = await openRoad(ROAD_WITH_META);
    await signUp(r); await setUp(r);
    await linkBySignIn(r, "x"); await linkBySignIn(r, "tiktok");
    await expect(openAndStudy(r)).rejects.toThrow();
    const asked = r.w.said.filter((x) => /no source reads instagram now/
      .test(x.text));
    expect(asked.length).toBeGreaterThan(0);
  }, 240_000);
});
