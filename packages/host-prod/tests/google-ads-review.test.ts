// What a review found in the Google Ads path: figures from the built
// account, what ends a link, corrected words, the plan's own days and the
// account's time zone.
import { describe, expect, it } from "vitest";
import { creativesFrom } from "../src/ads-maker";
import { CLIENT } from "./kit";
import {
  chosen, connection, of, script, seen, SEARCH, signIn, world,
} from "./threads-google-kit";

describe("figures come from the account the campaign runs in", () => {
  it("keeps reading it, refuses a change, and never reads zero",
    async () => {
      const g = await chosen();
      const made = await g.build();
      await g.held(made);
      await g.start(made);
      expect(await g.pick("1111111111")).toMatchObject({ ok: false,
        message: expect.stringContaining("running") });
      // the account chosen by a fresh sign-in is another one
      script.reach = ["1111111111"];
      await (await signIn(g.h, "google-ads")).done();
      await expect(g.doors.ports.run.spend(CLIENT, "o1", "google", "9",
        "2026-12-08")).rejects.toThrow(/2222222222 cannot be read/);
      script.reach = ["1111111111", "2222222222"];
      await (await signIn(g.h, "google-ads")).done();
      seen.length = 0;
      await g.doors.ports.run.spend(CLIENT, "o1", "google", "9",
        "2026-12-08");
      expect(seen.filter((x) => x.url.includes("googleAds:search"))
        .every((x) => x.url.includes("/2222222222/"))).toBe(true);
    });
});

describe("a renewal", () => {
  it("ends the link only when Google says the grant is gone", async () => {
    const g = await chosen();
    for (const fault of ["down", "invalid_client"]) {
      script.token = fault;
      expect(await g.renew(), fault).toMatchObject({ ok: false,
        retryable: true });
      expect((await connection(g.h, "google-ads"))!.state).toBe("linked");
    }
    script.token = "invalid_grant";
    await g.renew();
    expect((await connection(g.h, "google-ads"))!.state).toBe("lapsed");
  });
});

describe("what the build and the start refuse", () => {
  it("takes corrected words after Google refused the first", async () => {
    const g = await chosen();
    script.refuseWords = true;
    expect(await g.build()).toMatchObject({ ok: false, mend: "refused" });
    script.refuseWords = false;
    expect(await g.build("2026-12-08", { ...SEARCH, headlines:
      ["New bread", "Baked at dawn", "Demo Bakery"] }))
      .toMatchObject({ ok: true });
  });
  it("ends on the plan's own day and will not start after it", async () => {
    const g = await chosen();
    const made = await g.build("2026-12-20");
    expect(seen.at(-1)!.body).toContain('"endDateTime":"2027-01-18');
    g.time.add(60 * 86_400_000);
    await expect(g.start(made)).rejects.toThrow(/has passed/);
  });
  it("refuses an account whose time zone is not Dubai", async () => {
    script.zone = "Europe/London";
    const { h } = await world();
    script.zone = "Europe/London";
    await (await signIn(h, "google-ads")).done();
    expect(await of(h, "google-ads").choose!(h.capabilities.link, CLIENT,
      "2222222222")).toMatchObject({
      ok: false, message: expect.stringContaining("time zone") });
  });
});

describe("the copywriter's search words", () => {
  const plan = { platforms: [{ platform: "google" }] } as never;
  const answer = (headlines: string[]) => JSON.stringify({ ads: [{
    platform: "google", en: "Fresh bread daily", ar: "خبز طازج كل يوم",
    keywords: ["fresh bread dubai"], headlines,
    descriptions: ["Bread baked daily.", "Come and see us."] }] });
  it("stand on the ad and pass the gates", () => {
    expect(creativesFrom(answer(["Fresh bread", "At dawn", "Demo"]), plan, [],
      ["en", "ar"]))
      .toMatchObject({ ok: true, creatives: [{ search: { keywords:
        ["fresh bread dubai"] } }] });
    expect(creativesFrom(answer(["Best bread", "At dawn", "Demo"]), plan, [],
      ["en", "ar"]))
      .toMatchObject({ ok: false, why: expect.stringContaining("claim") });
    expect(creativesFrom(answer(["One"]), plan, [],
      ["en", "ar"]))
      .toMatchObject({ ok: false });
  });
});
