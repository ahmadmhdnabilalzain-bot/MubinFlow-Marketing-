// Review of the Google door: a campaign whose create got no answer and
// showed in the account only later must still be taken, not refused for
// ever as a duplicate of itself.
import { describe, expect, it } from "vitest";
import { chosen, script, seen } from "./threads-google-kit";

describe("a campaign that shows late", () => {
  it("is taken at the next build, and no second one is made", async () => {
    const g = await chosen();
    // made with no answer; the next search does not show it yet, and
    // Google refuses the second send as a duplicate name
    Object.assign(script, { lost: "made", found: false });
    expect(await g.build()).toMatchObject({ ok: false });
    script.lost = "";
    expect(await g.build()).toMatchObject({ ok: false });
    script.found = true;
    expect(await g.build()).toMatchObject({ ok: true,
      built: { campaignId: "9", status: "paused" } });
    expect(seen.filter((x) => x.url.endsWith(":mutate"))
      .length).toBeLessThanOrEqual(3);
  });
});
