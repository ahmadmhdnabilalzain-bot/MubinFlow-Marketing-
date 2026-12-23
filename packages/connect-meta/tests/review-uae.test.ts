// Meta ad locations are the UAE only, as on the other ad platforms.
import { describe, expect, it } from "vitest";
import { targetingOf } from "../src/ads-target";
import { BoostMeta, MetaSettings } from "../src/ads-plan";

const aud = (locations: string[]) => ({ source: "targeting",
  targeting: { locations, languages: [], interests: [] } }) as never;
const ask = (l: string[]) => targetingOf({} as never, "c", "t", aud(l));

describe("meta locations", () => {
  it.each([[["SA"]], [["AE", "US"]], [["ae"]], [["Dubai"]], [[]]])(
    "refuses %j", async (l) => {
      const a: any = await ask(l);
      expect(a.ok).toBe(false);
      expect(a.message).toContain("only the UAE (AE)");
    });
  it("takes the UAE", async () => {
    expect(await ask(["AE"])).toMatchObject({ ok: true,
      spec: '{"geo_locations":{"countries":["AE"]}}' });
  });
  it.each([BoostMeta, MetaSettings])(
    "no setting names another country", (schema: any) => {
      const bad = schema.shape.countries ?? schema.shape
        .specialAdCategoryCountries;
      expect(bad.safeParse(["SA"]).success).toBe(false);
      expect(bad.safeParse(["AE"]).success).toBe(true);
    });
});
