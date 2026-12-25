// What the web developer may do with media_make and media_render:
// make only inside a website build, only the site's own piece, and
// never judge; render only the shot route, only in a website build.
import { describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { ask as askMake, judge, make, mkRig, SITE } from "./mk-kit";
import { ask, scene, t9Rig } from "./t9-kit";

const WEB = "web-developer";
const BUILD = "website-build";
const shot = (extra: Record<string, unknown> = {}) => scene({
  route: "shot", source: "{}", ...extra });

describe("media_make: the web developer", () => {
  it("passes the door in its own website build", async () => {
    const r = await mkRig();
    const h = await r.run(WEB, BUILD, null);
    const a = askMake(await h.call("media_make",
      make("still-one", "key-web-1", { piece: SITE })));
    expect(said(a)).not.toMatch(/^not-your-task/);
  });
  it("is refused in any other document's task", async () => {
    const r = await mkRig();
    for (const art of ["generation-plan", "video-deliverable",
      "design-deliverable", "qa-report", "website-launch"]) {
      const h = await r.run(WEB, art);
      expect(said(askMake(await h.call("media_make",
        make("still-one", "key-web-2")))), art).toMatch(/^not-your-task/);
    }
    expect(r.media.log).toHaveLength(0);
  });
  it("is refused for a piece that is not its own", async () => {
    const r = await mkRig();
    const h = await r.run(WEB, BUILD, "k2");
    expect(said(askMake(await h.call("media_make",
      make("still-one", "key-web-3"))))).toMatch(/^not-your-task/);
  });
  it("never judges, in a website build or anywhere", async () => {
    const r = await mkRig();
    for (const art of [BUILD, "generation-plan"]) {
      const h = await r.run(WEB, art);
      expect(said(askMake(await h.call("media_make",
        judge("still-one", 1, "accept")))), art)
        .toMatch(/^not-your-task/);
    }
  });
});

describe("media_render: the web developer", () => {
  it("renders the shot route in its website build", async () => {
    const r = await t9Rig();
    const { host } = await r.run(WEB, BUILD, null);
    const a = ask(await host.call("media_render",
      shot({ piece: SITE })));
    expect(said(a)).not.toMatch(/^not-your-task/);
  });
  it("is refused the scene and composition routes", async () => {
    const r = await t9Rig();
    const { host } = await r.run(WEB, BUILD, null);
    for (const route of ["scene", "composition"]) {
      expect(said(ask(await host.call("media_render",
        shot({ route, piece: SITE }))))).toMatch(/^not-your-task/);
    }
  });
  it("is refused in any other document's task", async () => {
    const r = await t9Rig();
    for (const art of ["qa-report", "website-launch",
      "generation-plan"]) {
      const { host } = await r.run(WEB, art);
      expect(said(ask(await host.call("media_render", shot()))), art)
        .toMatch(/^not-your-task/);
    }
  });
  it("is refused for a piece that is not its own", async () => {
    const r = await t9Rig();
    const { host } = await r.run(WEB, BUILD, null);
    expect(said(ask(await host.call("media_render",
      shot({ piece: "k2" }))))).toMatch(/^not-your-task/);
  });
});

import {
  marketingMakeRoute, MARKETING_MAKE_ROUTES,
} from "../../../src/marketing/services/make-routes";

describe("the picture routes", () => {
  const route = (need: string) => marketingMakeRoute(
    MARKETING_MAKE_ROUTES, "picture", need);
  it("have no fallback: every need is Nano Banana 3 (4pc)", () => {
    for (const need of ["site-imagery", "any", "people", "food"]) {
      expect(route(need)).toMatchObject({ provider: "fal",
        model: "nano_banana_3" });
      expect(route(need)).not.toHaveProperty("fallback");
    }
  });
});
