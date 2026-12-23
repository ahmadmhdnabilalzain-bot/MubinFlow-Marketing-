// A Google create with no clear answer: the account is searched for the
// campaign's name before anything is sent again.
import { describe, expect, it } from "vitest";
import { chosen, script, seen } from "./threads-google-kit";

const sends = () => seen.filter((x) => x.url.endsWith(":mutate")).length;
const searched = () => seen.some((x) => x.body.includes(
  "WHERE campaign.name = 'MubinFlow - Marketing "));

describe("after no clear answer", () => {
  it("takes the campaign Google holds and sends no second", async () => {
    const g = await chosen();
    script.lost = "made";
    expect(await g.build()).toMatchObject({ ok: false });
    script.lost = "";
    const made = await g.build();
    expect(made).toMatchObject({ ok: true, built: { campaignId: "9",
      status: "paused" } });
    expect(searched()).toBe(true);
    expect(sends()).toBe(1);
    // its ads are known, so an approved start turns them on too
    if (made.ok) await g.start(made);
    expect(seen.at(-1)!.body).toContain("adGroupAds/5~6");
  });

  it("sends again only when Google holds no such campaign", async () => {
    const g = await chosen();
    script.lost = "never";
    await g.build();
    Object.assign(script, { lost: "", found: false });
    expect(await g.build()).toMatchObject({ ok: true });
    expect(sends()).toBe(2);
  });

  it("holds while the search has no clear answer", async () => {
    const g = await chosen();
    script.lost = "made";
    await g.build();
    // found, but not paused as it was made
    Object.assign(script, { lost: "", status: "ENABLED" });
    expect(await g.build()).toMatchObject({ ok: false, mend: "unknown" });
    expect(sends()).toBe(1);
  });
});
