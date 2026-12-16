// What the web developer may do with media_make and media_render:
// make only inside a landing page build, only its own piece, and never
// judge; render only the shot route, only in a landing page build.
import { describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { ask as askMake, judge, make, mkRig } from "./mk-kit";
import { ask, scene, t9Rig } from "./t9-kit";

const WEB = "web-developer";
const LPB = "landing-page-build";
const shot = (extra: Record<string, unknown> = {}) => scene({
  route: "shot", source: "{}", ...extra });

describe("media_make: the web developer", () => {
  it("passes the door in its own landing page build", async () => {
    const r = await mkRig();
    const h = await r.run(WEB, LPB);
    const a = askMake(await h.call("media_make",
      make("still-one", "key-web-1")));
    expect(said(a)).not.toMatch(/^not-your-task/);
  });
  it("is refused in any other document's task", async () => {
    const r = await mkRig();
    for (const art of ["generation-plan", "video-deliverable",
      "design-deliverable", "qa-report", "landing-page-spec"]) {
      const h = await r.run(WEB, art);
      expect(said(askMake(await h.call("media_make",
        make("still-one", "key-web-2")))), art).toMatch(/^not-your-task/);
    }
    expect(r.media.log).toHaveLength(0);
  });
  it("is refused for a piece that is not its own", async () => {
    const r = await mkRig();
    const h = await r.run(WEB, LPB, "k2");
    expect(said(askMake(await h.call("media_make",
      make("still-one", "key-web-3"))))).toMatch(/^not-your-task/);
  });
  it("never judges, in a landing page build or anywhere", async () => {
    const r = await mkRig();
    for (const art of [LPB, "generation-plan"]) {
      const h = await r.run(WEB, art);
      expect(said(askMake(await h.call("media_make",
        judge("still-one", 1, "accept")))), art)
        .toMatch(/^not-your-task/);
    }
  });
});

describe("media_render: the web developer", () => {
  it("renders the shot route in its landing page build", async () => {
    const r = await t9Rig();
    const { host } = await r.run(WEB, LPB);
    const a = ask(await host.call("media_render", shot()));
    expect(said(a)).not.toMatch(/^not-your-task/);
  });
  it("is refused the scene and composition routes", async () => {
    const r = await t9Rig();
    const { host } = await r.run(WEB, LPB);
    for (const route of ["scene", "composition"]) {
      expect(said(ask(await host.call("media_render",
        shot({ route }))))).toMatch(/^not-your-task/);
    }
  });
  it("is refused in any other document's task", async () => {
    const r = await t9Rig();
    for (const art of ["qa-report", "landing-page-spec",
      "generation-plan"]) {
      const { host } = await r.run(WEB, art);
      expect(said(ask(await host.call("media_render", shot()))), art)
        .toMatch(/^not-your-task/);
    }
  });
  it("is refused for a piece that is not its own", async () => {
    const r = await t9Rig();
    const { host } = await r.run(WEB, LPB);
    expect(said(ask(await host.call("media_render",
      shot({ piece: "k2" }))))).toMatch(/^not-your-task/);
  });
});

import {
  marketingMakeRoute, MARKETING_MAKE_ROUTES,
} from "../../../src/marketing/services/make-routes";

describe("the studio picture fallback", () => {
  const route = (need: string) => marketingMakeRoute(
    MARKETING_MAKE_ROUTES, "picture", need);
  it("is the fallback of site imagery, not its first route", () => {
    expect(route("site-imagery")).toMatchObject({ provider: "google",
      fallback: { provider: "runpod", model: "z-image-turbo" } });
  });
  it("leaves every other need on its own row", () => {
    expect(route("any")).toMatchObject({ provider: "openai" });
    expect(route("people")).toMatchObject({ provider: "google" });
    expect(route("food")).toMatchObject({ provider: "openai" });
  });
});
