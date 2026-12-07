// Where the study cannot finish: with Meta on, the research dossier is
// asked for the leaders' figures, which nothing can read yet.
import { afterAll, describe, expect, it } from "vitest";
import { ROAD_WITH_META, openRoad, type Road } from "../src";
import { linkBySignIn, setUp, signUp } from "../src/steps-start";
import { openAndStudy } from "../src/steps-study";

describe("the study with Meta on from the start", () => {
  let r: Road;
  afterAll(async () => { await r?.stop(); });
  it("cannot make the dossier", async () => {
    r = await openRoad(ROAD_WITH_META);
    await signUp(r); await setUp(r);
    await linkBySignIn(r, "x"); await linkBySignIn(r, "tiktok");
    await expect(openAndStudy(r)).rejects.toThrow();
    const refused = r.w.said.filter((x) => /leaders of the client/
      .test(x.text));
    expect(refused.length).toBeGreaterThan(0);
  }, 240_000);
});
