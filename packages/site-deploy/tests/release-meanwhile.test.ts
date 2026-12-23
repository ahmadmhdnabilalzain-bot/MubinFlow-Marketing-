// What the client releases while ours is building is never left under
// ours in silence, and a preview behind a login is proved by its files.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere } from "../src";
import type { Http } from "../src/http";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN, inputOf } from "./launch-kit";

const goingLive = (r: { body?: unknown }) =>
  String(r.body).includes("deploymentId");

describe("Vercel", () => {
  const world = (during: (host: ReturnType<typeof fakePlatform>) => void) => {
    const host = fakePlatform("vercel", DOMAIN);
    const http: Http = async (r) => {
      const res = await host.http(r);
      // theirs while ours is building; ours finishes after and is on top
      if (goingLive(r)) {
        const ours = host.state.live;
        during(host);
        host.state.live = ours;
        host.state.ready.set(ours, 100 + ++host.state.n);
      }
      return res;
    };
    return { host, i: inputOf("vercel", http) };
  };
  it("puts theirs back and says so", async () => {
    let own = "";
    const { host, i } = world((h) => { own = h.byClient("<html>THEIRS"); });
    const r = await goLiveElsewhere(i);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: false,
      code: "theirs-live", message: expect.stringContaining("theirs") });
    expect(host.state.live).toBe(own);
    // held with its own reason, and nothing goes over theirs again
    expect(await goLiveElsewhere(i)).toMatchObject({ code: "theirs-live" });
    expect(host.state.live).toBe(own);
    expect(i.state.live).toBeUndefined();
  });
  it("stops before the call when another release is live", async () => {
    const host = fakePlatform("vercel", DOMAIN);
    let own = "";
    const i = inputOf("vercel", async (r) => {
      const res = await host.http(r);
      if (!own && r.url.includes("preview.example")) {
        own = host.byClient("<html>THEIRS");
      }
      return res;
    });
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
      code: "another-release", next: "retry" });
    expect(host.state.live).toBe(own);
    expect(i.state.failed).toBeUndefined();
  });
  it("proves a preview behind the login by its file list", async () => {
    const host = fakePlatform("vercel", DOMAIN);
    host.state.guarded = true;
    const i = inputOf("vercel", host.http);
    const r = await goLiveElsewhere(i);
    expect(r).toMatchObject({ ok: true,
      note: expect.stringContaining("not read before going live") });
    expect(i.state.release?.live?.gap).toEqual(expect.any(Number));
    expect(host.state.listed).toBeGreaterThan(0);
  });
  it("does not go live when a listed file differs", async () => {
    const host = fakePlatform("vercel", DOMAIN);
    Object.assign(host.state, { guarded: true, altered: true });
    expect(await goLiveElsewhere(inputOf("vercel", host.http)))
      .toMatchObject({ ok: false, code: "nothing-changed" });
    expect(host.state.live).toBe("old");
  });
});
