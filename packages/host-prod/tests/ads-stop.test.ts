// A stop holds on the host: a pause with no answer is told apart from a
// refused one, Google's kept mark of a pause says no more than it knows,
// and the client's own words pass the reader of claims.
import { describe, expect, it } from "vitest";
import {
  ADS_ORDER_STATE, AnswerLost, type AdsState,
} from "@payroll/marketing-worker-service";
import { adsFormStore } from "../src/ads-form";
import { editOver } from "../src/ads-edit";
import { zernioRunDoor, type ZernioRun } from "../src/ads-run-door";
import { pgRecords } from "../src/kv";
import { CLIENT } from "./kit";
import { chosen, FORM, script, world } from "./threads-google-kit";

const state = async () => ({ built: { meta: { campaignId: "c1" } } }) as
  never;

describe("a pause over the connect service", () => {
  const pause = (answer: () => Promise<boolean>) => zernioRunDoor(
    { pauseCampaign: answer } as unknown as ZernioRun, { state })
    .pause(CLIENT, "o1", "meta", "c1", "i1");
  it("says a lost answer as lost, a refusal as not", async () => {
    await expect(pause(async () => { throw new Error("no answer"); }))
      .rejects.toThrow(AnswerLost);
    await expect(pause(async () => false)).rejects.not.toThrow(AnswerLost);
  });
});

describe("Google's campaign with the sign-in dead", () => {
  const made = async () => {
    const g = await chosen();
    const built = await g.build();
    await g.held(built);
    const run = g.doors.ports.run;
    const status = () => run.status!(CLIENT, "o1", "google", "9");
    return { g, built, run, status };
  };
  it("is unknown when no pause was ever confirmed", async () => {
    const { g, built, status } = await made();
    await g.start(built);
    script.token = "invalid_grant";
    await g.renew();
    expect(await status()).toBe("unknown");
  });
  it("is paused after a confirmed pause, until started again", async () => {
    const { g, built, run, status } = await made();
    await g.start(built);
    await run.pause(CLIENT, "o1", "google", "9");
    script.token = "invalid_grant";
    await g.renew();
    expect(await status()).toBe("paused");
    script.token = "ok";
  });
  it("forgets the pause once it is started again", async () => {
    const { g, built, run, status } = await made();
    await run.pause(CLIENT, "o1", "google", "9");
    await g.start(built);
    script.token = "invalid_grant";
    await g.renew();
    expect(await status()).toBe("unknown");
  });
});

describe("the client's own change to the words", () => {
  async function edited(verdict: "clear" | "stop") {
    const { h } = await world();
    const rec = pgRecords(h.db, h.time.iso);
    await adsFormStore(h.db, h.time.iso).save(CLIENT, "o1", FORM);
    await rec.put("ads-order-config", `${CLIENT}/o1`, { paid: true,
      paidAt: h.time.iso() });
    await rec.put(ADS_ORDER_STATE, `${CLIENT}/o1`, { built: {},
      creatives: { "cr-meta": { creative: { platform: "meta" } } } } as
      unknown as AdsState);
    const edit = editOver(h, rec, async () => JSON.stringify({ verdict,
      why: verdict === "stop" ? "a claim" : "plain" }),
    async () => JSON.stringify({ verdict: "clear", why: "signed" }),
    async () => ({ business: "Demo", sector: "cafe", goals: "g",
      tone: "warm" }) as never);
    const r = await edit({ client: CLIENT, name: "Sara" }, "o1", "cr-meta",
      { en: "Fresh bread daily", ar: "خبز طازج كل يوم" });
    return { r, acts: await rec.list("ads-act-row", `${CLIENT}/o1/`) };
  }
  it("is refused when the reader of claims stops it", async () => {
    const { r, acts } = await edited("stop");
    expect(r).toMatchObject({ ok: false, why: "a claim" });
    expect(acts).toEqual([]);
  });
  it("is taken when the reader clears it", async () => {
    const { r, acts } = await edited("clear");
    expect(r).toMatchObject({ ok: true });
    expect(acts).toHaveLength(1);
  });
});
