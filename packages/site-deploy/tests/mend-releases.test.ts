// On a host of releases, what is said and recorded is what the host
// serves; only a release of theirs that was really live is put back.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere, type ElsewhereInput }
  from "../src";
import type { Http, HttpRequest } from "../src/http";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN, inputOf, siteOf } from "./launch-kit";

type Kind = "netlify" | "vercel";
const goingLive = (kind: Kind, r: HttpRequest) => kind === "netlify"
  ? r.url.endsWith("/restore") : String(r.body).includes("deploymentId");

async function ok(i: ElsewhereInput) {
  const r = await goLiveElsewhere(i);
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
}
const two = (kind: Kind, http: Http, one: ElsewhereInput) =>
  inputOf(kind, http, { files: siteOf("Two"), state: one.state });

describe.each(["netlify", "vercel"] as const)("%s", (kind) => {
  const world = async () => {
    const host = fakePlatform(kind, DOMAIN);
    const one = inputOf(kind, host.http);
    await ok(one);
    return { host, one, first: host.state.live };
  };

  it("after a second release is put back, the first is still ours",
    async () => {
      const { host, one, first } = await world();
      const next = two(kind, host.http, one);
      host.state.stale = true;
      expect(await goLiveElsewhere(next))
        .toMatchObject({ code: "rolled-back" });
      host.state.stale = false;
      expect(host.state.live).toBe(first);
      expect(next.state.release?.live?.id).toBe(first);
      expect(await rollbackElsewhere(next)).toMatchObject({ ok: true });
      expect(host.state.live).toBe("old");
      expect(next.state.live).toBeUndefined();
    });

  it("a second way back really goes back, a third says it did not",
    async () => {
      const { host, one, first } = await world();
      const next = two(kind, host.http, one);
      await ok(next);
      expect(await rollbackElsewhere(next)).toMatchObject({ ok: true });
      expect([host.state.live, next.state.live?.deployId])
        .toEqual([first, first]);
      expect(await rollbackElsewhere(next)).toMatchObject({ ok: true });
      expect(host.state.live).toBe("old");
      expect(await rollbackElsewhere(next)).toMatchObject({ ok: false,
        code: "nothing-to-roll-back" });
    });

  it("puts back a release of theirs made as ours went live", async () => {
    const host = fakePlatform(kind, DOMAIN);
    let own = "";
    const i = inputOf(kind, async (r) => {
      if (!own && goingLive(kind, r)) {
        // after our last read, before our call takes effect
        own = host.byClient("<html>THEIRS");
      }
      return host.http(r);
    });
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
      code: "theirs-live" });
    expect(host.state.live).toBe(own);
  });

  it("a go-live call that fails: their site is said to be unchanged",
    async () => {
      const host = fakePlatform(kind, DOMAIN);
      const i = inputOf(kind, async (r) => goingLive(kind, r)
        ? { status: 500, headers: {}, body: new Uint8Array() }
        : host.http(r));
      expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
        code: "nothing-changed" });
      expect(host.state.live).toBe("old");
      expect(i.state.release?.pending).toBeUndefined();
    });
});

it("leaves a build of theirs that was never live where it is", async () => {
  const host = fakePlatform("vercel", DOMAIN);
  let own = "";
  const i = inputOf("vercel", async (r) => {
    // ready before ours is, so it is within the time that is looked at
    if (!own && goingLive("vercel", r)) {
      own = host.byClient("<html>STAGED", true);
    }
    return host.http(r);
  });
  await ok(i);
  expect(host.state.live).not.toBe(own);
  expect(host.live()).toContain("<title>Demo</title>");
});

it("keeps the reason of a hold at every later launch", async () => {
  const host = fakePlatform("vercel", DOMAIN);
  let done = false;
  const i = inputOf("vercel", async (r) => {
    if (!done && goingLive("vercel", r)) {
      done = true;
      host.byClient("<html>THEIRS");
    }
    return host.http(r);
  });
  for (let n = 0; n < 3; n++) {
    expect(await goLiveElsewhere(i))
      .toMatchObject({ code: "theirs-live" });
  }
  const next = { ...inputOf("vercel", host.http, { files: siteOf("Two"),
    state: i.state }) };
  expect(await goLiveElsewhere(next))
    .toMatchObject({ code: "theirs-live" });
});
