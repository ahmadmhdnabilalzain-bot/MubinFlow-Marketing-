// What the host itself bars on a way back, said before or after the call:
// a Netlify lock on our release, and how far back Vercel's plan goes.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere } from "../src";
import type { Http } from "../src/http";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN } from "./launch-kit";
import { order, type Release } from "./mends-kit";

const world = async (kind: Release, ...titles: string[]) => {
  const host = fakePlatform(kind, DOMAIN), o = order(kind);
  const calls: string[] = [];
  const http: Http = (r) => {
    calls.push(r.url);
    return host.http(r);
  };
  for (const t of titles) {
    expect(await goLiveElsewhere(o.input(http, t)))
      .toMatchObject({ ok: true });
  }
  calls.length = 0;
  return { host, o, http, calls };
};
const backs = (calls: string[]) =>
  calls.filter((u) => /\/restore|\/rollback\//.test(u));

describe("netlify: the client locked our release", () => {
  it("stops an asked way back before anything is changed", async () => {
    const { host, o, http, calls } = await world("netlify", "v1");
    const ours = host.state.live;
    host.state.locked = true;
    expect(await rollbackElsewhere(o.input(http))).toMatchObject({
      ok: false, code: "locked", next: "triage" });
    expect(backs(calls)).toEqual([]);
    expect(host.state.live).toBe(ours);
    expect(o.kept.state.live?.deployId).toBe(ours);
  });

  it("put on as we called, and the call did nothing: said", async () => {
    const { host, o } = await world("netlify", "v1");
    const ours = host.state.live;
    const http: Http = async (r) => {
      if (!r.url.includes("/restore")) return host.http(r);
      host.state.locked = true;
      return { status: 201, headers: {}, body: new Uint8Array() };
    };
    expect(await rollbackElsewhere(o.input(http)))
      .toMatchObject({ ok: false, code: "locked" });
    expect(o.kept.state.live?.deployId).toBe(ours);
  });
});

describe("vercel: after a way back their pushes wait for a promote", () => {
  it("is noted at a way back, and cleared by a later launch", async () => {
    const { host, o, http } = await world("vercel", "v1");
    expect(o.kept.state.release?.stopped).toBeUndefined();
    await rollbackElsewhere(o.input(http));
    expect(o.kept.state.release?.stopped).toBe(true);
    host.state.autoAssign = true;
    await goLiveElsewhere(o.input(http, "v2"));
    expect(o.kept.state.release?.stopped).toBeUndefined();
  });

  it("is noted when a failed release is taken back", async () => {
    const { host, o, http } = await world("vercel");
    host.state.stale = true;
    expect(await goLiveElsewhere(o.input(http)))
      .toMatchObject({ code: "rolled-back" });
    expect(o.kept.state.release?.stopped).toBe(true);
  });

  it("netlify has no such state", async () => {
    const { o, http } = await world("netlify", "v1");
    await rollbackElsewhere(o.input(http));
    expect(o.kept.state.release?.stopped).toBeUndefined();
  });
});

describe.each(["hobby", "pro"] as const)("vercel, %s plan", (plan) => {
  it("goes back twice only where the plan reaches", async () => {
    const { host, o, http, calls } = await world("vercel");
    host.state.plan = plan;
    await goLiveElsewhere(o.input(http, "v1"));
    host.state.autoAssign = true;
    await goLiveElsewhere(o.input(http, "v2"));
    expect(await rollbackElsewhere(o.input(http)))
      .toMatchObject({ ok: true });
    const now = host.state.live;
    calls.length = 0;
    const second = await rollbackElsewhere(o.input(http));
    if (plan === "pro") return expect(second).toMatchObject({ ok: true });
    expect(second).toMatchObject({ ok: false, code: "too-far-back",
      next: "triage" });
    expect(backs(calls)).toEqual([]);
    expect(host.state.live).toBe(now);
    expect(o.kept.state.live?.deployId).toBe(now);
  });
});
