// Site pictures (LEDGER 4jk): GPT Image 2.6 first, people on Nano
// Banana 3, the studio GPU only as the fallback when the first
// adapter is not connected and the plan lists the fallback model.
import { describe, expect, it } from "vitest";
import { said, storeDoc, CLIENT } from "./m2a-kit";
import { ask, make, mkRig, planBody, type MkOptions } from "./mk-kit";
import {
  marketingMakeRoute, MARKETING_MAKE_ROUTES,
} from "../../../src/marketing/services/make-routes";

const OPENAI = "gpt-image-2.6-sunburst";
const STUDIO = "z-image-turbo";
const route = (need: string) => marketingMakeRoute(
  MARKETING_MAKE_ROUTES, "picture", need);

/** A rig whose plan asks `still-one` for a need, on a model. */
async function rig(need: string, model: string, o: MkOptions = {},
  fallbackModel?: string) {
  const r = await mkRig({ ...o, plan: "none" });
  await storeDoc(r, "generation-plan", 1, "signed-off",
    { signOff: { by: "creative-director", date: "2026-12-06" } },
    CLIENT, false, (b: any) => {
      const body = planBody(b);
      body.assets[0].model = model;
      if (fallbackModel) body.assets[0].fallbackModel = fallbackModel;
      body.assets[0].settings.push({ key: "need", value: need });
      return body;
    });
  const h = await r.run("web-developer", "landing-page-build");
  const go = async (key: string) =>
    ask(await h.call("media_make", make("still-one", key)));
  const used = () => r.media.log.map((l) => l.request.provider
    + ":" + l.request.model);
  return { r, go, used };
}

describe("the site picture route", () => {
  it("sends site imagery to openai, studio as fallback", () => {
    expect(route("site-imagery")).toMatchObject({ provider: "openai",
      model: OPENAI, makes: "image", dated: "2026-12-15",
      fallback: { provider: "runpod", model: STUDIO } });
    expect(route("site-imagery")?.reason).toContain("4jk");
  });
  it("sends people to google and keeps the other needs", () => {
    expect(route("people")).toMatchObject({ provider: "google" });
    expect(route("people")?.fallback).toBeUndefined();
    expect(route("any")?.fallback).toBeUndefined();
    expect(route("food")).toMatchObject({ provider: "openai" });
  });
});

describe("media_make: a site picture", () => {
  it("is made by openai when it is connected", async () => {
    const { go, used } = await rig("site-imagery", OPENAI);
    const a = await go("site-key-1");
    expect(a.ok).toBe(true);
    expect(a.output.fallback).toBeUndefined();
    expect(used()).toEqual([`openai:${OPENAI}`]);
  });
  it("is made by google for people", async () => {
    const { go, used } = await rig("people", "gemini-nano-banana-3");
    expect((await go("site-key-2")).ok).toBe(true);
    expect(used()).toEqual(["google:gemini-nano-banana-3"]);
  });
  it("falls back to the studio when openai is off and the asset "
    + "names the studio as its fallbackModel", async () => {
    const { r, go, used } = await rig("site-imagery", OPENAI,
      { notConnected: ["openai"] }, STUDIO);
    const a = await go("site-key-3");
    expect(a.ok).toBe(true);
    expect(a.output.fallback).toMatch(/fallback, runpod \(z-image-turbo\)/);
    expect(a.output.fallback).toContain("openai");
    expect(used()).toEqual([`runpod:${STUDIO}`]);
    const rows = await r.attempts.list(CLIENT, "k1");
    expect(rows[0]).toMatchObject({ provider: "runpod", model: STUDIO });
  });
  it("makes on openai, not the fallback, when openai is connected "
    + "and the asset names a fallbackModel", async () => {
    const { go, used } = await rig("site-imagery", OPENAI, {}, STUDIO);
    expect((await go("site-key-7")).ok).toBe(true);
    expect(used()).toEqual([`openai:${OPENAI}`]);
  });
  it("still refuses a fallbackModel that is not the route's", async () => {
    const { go, used } = await rig("site-imagery", OPENAI,
      { notConnected: ["openai"] }, "some-other-model");
    const a = await go("site-key-8");
    expect(said(a)).toMatch(/^plan-refused/);
    expect(said(a)).toContain("fallbackModel");
    expect(used()).toEqual([]);
  });
  it("refuses in words naming both models when the plan does not "
    + "allow the fallback", async () => {
    const { go, used } = await rig("site-imagery", OPENAI,
      { notConnected: ["openai"] });
    const a = await go("site-key-4");
    expect(said(a)).toMatch(/^plan-refused/);
    expect(said(a)).toContain(OPENAI);
    expect(said(a)).toContain(STUDIO);
    expect(used()).toEqual([]);
  });
  it("never uses the fallback when openai is connected", async () => {
    const { go, used } = await rig("site-imagery", STUDIO);
    expect(said(await go("site-key-5"))).toMatch(/^plan-refused/);
    expect(used()).toEqual([]);
  });
  it("does not fall back after a paid call failed", async () => {
    const { r, go, used } = await rig("site-imagery", OPENAI);
    const calls: string[] = [];
    r.media.media.generate = async (_c, q) => {
      calls.push(q.provider);
      return { ok: false, code: "make-refused", message: "boom",
        charged: { cost: 5 } } as never;
    };
    const a = await go("site-key-6");
    expect(a.ok).toBe(false);
    expect(calls).toEqual(["openai"]);
    expect(used()).toEqual([]);
  });
});
