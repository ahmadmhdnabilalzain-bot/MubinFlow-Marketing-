// Site pictures (LEDGER 4jw, 4pc): Nano Banana 3 only, with no
// fallback model. 4jy: the picture plan check runs
// before any model is called.
import { describe, expect, it } from "vitest";
import { said, storeDoc, CLIENT } from "./m2a-kit";
import { ask, make, mkRig, planBody, type MkOptions } from "./mk-kit";
import {
  marketingMakeRoute, MARKETING_MAKE_ROUTES,
} from "../../../src/marketing/services/make-routes";

const NB3 = "nano_banana_3";
const route = (need: string) => marketingMakeRoute(
  MARKETING_MAKE_ROUTES, "picture", need);

/** A rig whose plan asks `still-one` for a need, on a model. */
async function rig(need: string, model: string, o: MkOptions = {}) {
  const r = await mkRig({ ...o, plan: "none" });
  await storeDoc(r, "generation-plan", 1, "signed-off",
    { signOff: { by: "creative-director", date: "2026-12-06" } },
    CLIENT, false, (b: any) => {
      const body = planBody(b);
      body.assets[0].model = model;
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
  it("names Nano Banana 3 for site imagery, with no fallback", () => {
    expect(route("site-imagery")).toMatchObject({ provider: "fal",
      model: NB3, makes: "image", dated: "2026-12-18" });
    expect(route("site-imagery")).not.toHaveProperty("fallback");
    expect(route("site-imagery")?.reason).toContain("4pc");
  });
  it("names no other model on any picture row", () => {
    for (const need of ["any", "people", "food", "site-imagery"]) {
      expect(JSON.stringify(route(need)))
        .not.toMatch(/gpt-image|openai|runpod|z-image/);
      expect(route(need)).toMatchObject({ provider: "fal",
        model: NB3 });
    }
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
  it("is made by fal (Nano Banana 3) when it is connected", async () => {
    const { go, used } = await rig("site-imagery", NB3);
    const a = await go("site-key-1");
    expect(a.ok).toBe(true);
    expect(a.output.fallback).toBeUndefined();
    expect(used()).toEqual([`fal:${NB3}`]);
  });
  it("is made by fal for people", async () => {
    const { go, used } = await rig("people", NB3);
    expect((await go("site-key-2")).ok).toBe(true);
    expect(used()).toEqual([`fal:${NB3}`]);
  });
  it("is not made at all when fal is off: there is no fallback (4pc)",
    async () => {
      const { go, used } = await rig("site-imagery", NB3,
        { notConnected: ["fal"] });
      const a = await go("site-key-3");
      expect(said(a)).toMatch(/^not-connected: the adapter "fal"/);
      expect(used()).toEqual([]);
    });
  it("refuses a plan that names any other picture model", async () => {
    for (const model of ["z-image-turbo", "gpt-image-2.6-sunburst"]) {
      const { go, used } = await rig("site-imagery", model);
      expect(said(await go("site-key-5"))).toMatch(/^plan-refused/);
      expect(used()).toEqual([]);
    }
  });
  it("does not retry elsewhere after a paid call failed", async () => {
    const { r, go, used } = await rig("site-imagery", NB3);
    const calls: string[] = [];
    r.media.media.generate = async (_c, q) => {
      calls.push(q.provider);
      return { ok: false, code: "make-refused", message: "boom",
        charged: { cost: 5 } } as never;
    };
    const a = await go("site-key-6");
    expect(a.ok).toBe(false);
    expect(calls).toEqual(["fal"]);
    expect(used()).toEqual([]);
  });
});

describe("media_make: how a picture is asked (the owner: top quality)", () => {
  const asked = async (need: string, more: { key: string;
    value: string }[] = []) => {
    const r = await mkRig({ plan: "none" });
    await storeDoc(r, "generation-plan", 1, "signed-off",
      { signOff: { by: "creative-director", date: "2026-12-06" } },
      CLIENT, false, (b: any) => {
        const body = planBody(b);
        body.assets[0].settings.push({ key: "need", value: need },
          ...more);
        return body;
      });
    const h = await r.run("web-developer", "landing-page-build");
    expect(ask(await h.call("media_make",
      make("still-one", `asked-${need}-${more.length}`))).ok).toBe(true);
    return r.media.log[0]!.request;
  };

  it("thinks high for a site picture, medium for any other", async () => {
    expect((await asked("site-imagery")).thinking).toBe("high");
    expect((await asked("food")).thinking).toBe("medium");
  });
  it("orders a cut-out when the plan asks for one", async () => {
    expect((await asked("site-imagery")).background).toBeUndefined();
    expect((await asked("site-imagery",
      [{ key: "background", value: "transparent" }])).background)
      .toBe("transparent");
  });
});
