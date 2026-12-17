// Site pictures (LEDGER 4jk, 4jw): Nano Banana 3 first, the studio
// GPU only as the fallback when the first adapter is not connected and
// the plan lists the fallback model. 4jy: the picture plan check runs
// before any model is called.
import { describe, expect, it } from "vitest";
import { said, storeDoc, CLIENT } from "./m2a-kit";
import { ask, make, mkRig, planBody, type MkOptions } from "./mk-kit";
import {
  marketingMakeRoute, MARKETING_MAKE_ROUTES,
} from "../../../src/marketing/services/make-routes";

const NB3 = "gemini-nano-banana-3";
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
  it("names Nano Banana 3 for site imagery, studio as fallback", () => {
    expect(route("site-imagery")).toMatchObject({ provider: "google",
      model: NB3, makes: "image", dated: "2026-12-16",
      fallback: { provider: "runpod", model: STUDIO } });
    expect(route("site-imagery")?.reason).toContain("4jw");
  });
  it("names no other model on the site imagery row", () => {
    const r = route("site-imagery");
    expect(JSON.stringify(r)).not.toMatch(/gpt-image|openai/);
  });
  it("sends people to google and keeps the other needs", () => {
    expect(route("people")).toMatchObject({ provider: "google" });
    expect(route("people")?.fallback).toBeUndefined();
    expect(route("any")?.fallback).toBeUndefined();
    expect(route("food")).toMatchObject({ provider: "openai", model: OPENAI });
  });
});

/** A rig whose still-one has the prompt and size given. */
async function planned(prompt: string, size: string) {
  const r = await mkRig({ plan: "none" });
  await storeDoc(r, "generation-plan", 1, "signed-off",
    { signOff: { by: "creative-director", date: "2026-12-06" } },
    CLIENT, false, (b: any) => {
      const body = planBody(b);
      const a = body.assets[0];
      a.model = NB3; a.promptData = prompt;
      a.settings = a.settings.filter((x: any) => x.key !== "size");
      a.settings.push({ key: "need", value: "site-imagery" },
        { key: "size", value: size });
      return body;
    });
  const h = await r.run("web-developer", "landing-page-build");
  return { r, h, used: () => r.media.log.length };
}

describe("media_make: a site picture plan is checked first (4jy)", () => {
  it("refuses a prompt of negatives before any model call", async () => {
    const { h, used } = await planned(
      "No clutter, not busy, without noise, no glare.", "1080x1920");
    const a = ask(await h.call("media_make", make("still-one", "check-key-1")));
    expect(said(a)).toMatch(/^plan-refused: picture-plan-check/);
    expect(said(a)).toContain("negative");
    expect(used()).toBe(0);
  });
  it("refuses a size no ratio holds before any model call", async () => {
    const { h, used } = await planned("A glowing ring.", "9000x9000");
    const a = ask(await h.call("media_make", make("still-one", "check-key-2")));
    expect(said(a)).toMatch(/^plan-refused: picture-plan-check/);
    expect(said(a)).toContain("9000x9000");
    expect(used()).toBe(0);
  });
  it("makes a plan that passes the check", async () => {
    const { h, used } = await planned("A glowing ring on a dark floor.",
      "1080x1920");
    const a = ask(await h.call("media_make", make("still-one", "check-key-3")));
    expect(a.ok).toBe(true);
    expect(used()).toBe(1);
  });
});

describe("media_make: a site picture", () => {
  it("is made by google (Nano Banana 3) when it is connected", async () => {
    const { go, used } = await rig("site-imagery", NB3);
    const a = await go("site-key-1");
    expect(a.ok).toBe(true);
    expect(a.output.fallback).toBeUndefined();
    expect(used()).toEqual([`google:${NB3}`]);
  });
  it("is made by google for people", async () => {
    const { go, used } = await rig("people", "gemini-nano-banana-3");
    expect((await go("site-key-2")).ok).toBe(true);
    expect(used()).toEqual(["google:gemini-nano-banana-3"]);
  });
  it("falls back to the studio when google is off and the asset "
    + "names the studio as its fallbackModel", async () => {
    const { r, go, used } = await rig("site-imagery", NB3,
      { notConnected: ["google"] }, STUDIO);
    const a = await go("site-key-3");
    expect(a.ok).toBe(true);
    expect(a.output.fallback).toMatch(/fallback, runpod \(z-image-turbo\)/);
    expect(a.output.fallback).toContain("google");
    expect(used()).toEqual([`runpod:${STUDIO}`]);
    const rows = await r.attempts.list(CLIENT, "k1");
    expect(rows[0]).toMatchObject({ provider: "runpod", model: STUDIO });
  });
  it("makes on google, not the fallback, when it is connected "
    + "and the asset names a fallbackModel", async () => {
    const { go, used } = await rig("site-imagery", NB3, {}, STUDIO);
    expect((await go("site-key-7")).ok).toBe(true);
    expect(used()).toEqual([`google:${NB3}`]);
  });
  it("still refuses a fallbackModel that is not the route's", async () => {
    const { go, used } = await rig("site-imagery", NB3,
      { notConnected: ["google"] }, "some-other-model");
    const a = await go("site-key-8");
    expect(said(a)).toMatch(/^plan-refused/);
    expect(said(a)).toContain("fallbackModel");
    expect(used()).toEqual([]);
  });
  it("refuses in words naming both models when the plan does not "
    + "allow the fallback", async () => {
    const { go, used } = await rig("site-imagery", NB3,
      { notConnected: ["google"] });
    const a = await go("site-key-4");
    expect(said(a)).toMatch(/^plan-refused/);
    expect(said(a)).toContain(NB3);
    expect(said(a)).toContain(STUDIO);
    expect(used()).toEqual([]);
  });
  it("never uses the fallback when google is connected", async () => {
    const { go, used } = await rig("site-imagery", STUDIO);
    expect(said(await go("site-key-5"))).toMatch(/^plan-refused/);
    expect(used()).toEqual([]);
  });
  it("does not fall back after a paid call failed", async () => {
    const { r, go, used } = await rig("site-imagery", NB3);
    const calls: string[] = [];
    r.media.media.generate = async (_c, q) => {
      calls.push(q.provider);
      return { ok: false, code: "make-refused", message: "boom",
        charged: { cost: 5 } } as never;
    };
    const a = await go("site-key-6");
    expect(a.ok).toBe(false);
    expect(calls).toEqual(["google"]);
    expect(used()).toEqual([]);
  });
});
