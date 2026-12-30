// A client's own film ad needs their file beside the link, and their word
// that the two are the same film; without them the ad carries no file
// and waits. A file that comes later is picked up.
import { describe, expect, it } from "vitest";
import { adsMaker } from "../src/ads-maker";

const LINK = "https://youtube.com/watch?v=abcdefghijk";
const PLAN = { platforms: [{ platform: "youtube" }] } as never;

function maker(same: string | undefined) {
  const has = { file: undefined as string | undefined };
  const make = adsMaker({ form: async () => ({ client: "c",
    languages: ["english"], emirates: ["dubai"], goal: "visits",
    accounts: { "youtube-film": LINK,
      ...(same ? { "youtube-film-same": same } : {}) } }) as never,
  brief: async () => ({}) as never, film: async () => has.file,
  ask: async () => JSON.stringify({ ads: [{ platform: "youtube",
    en: "Warm bread today", ar: "" }] }) });
  const first = async () => (await make("c", "o", PLAN))[0]!;
  return { make, has, first };
}

describe("the client's own film", () => {
  it("carries the file they confirmed, and only then", async () => {
    const yes = maker("yes");
    yes.has.file = "c/ad-media/abc.mp4";
    expect(await yes.first()).toMatchObject({ film: LINK,
      filmFile: "c/ad-media/abc.mp4" });
    for (const same of ["no-file", undefined]) {
      const m = maker(same);
      m.has.file = "c/ad-media/abc.mp4";
      expect(await m.first()).not.toHaveProperty("filmFile");
    }
  });
  it("picks up a file that comes after the ad was made", async () => {
    const m = maker("yes"), ad = await m.first();
    expect(ad).not.toHaveProperty("filmFile");
    m.has.file = "c/ad-media/late.mp4";
    expect(await m.make.fresh!("c", "o", ad))
      .toMatchObject({ filmFile: "c/ad-media/late.mp4" });
  });
});
