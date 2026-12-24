// The client acts on their own host while, or after, we put a release
// there: their choice stays, and theirs is never called ours.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere, settleElsewhere }
  from "../src";
import type { HttpRequest } from "../src/http";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN } from "./launch-kit";
import { goingLive, order, type Release } from "./mends-kit";

const KINDS = ["netlify", "vercel"] as const;
const world = (kind: Release) =>
  ({ host: fakePlatform(kind, DOMAIN), o: order(kind) });
/** Our release has served and its time is on the order: the first read
 * of the live address. */
const firstLook = (r: HttpRequest) => new URL(r.url).hostname === DOMAIN;

describe.each(KINDS)("%s: the client publishes later", (kind) => {
  it("a newer one of theirs, then back to ours: not put over ours",
    async () => {
      const { host, o } = world(kind);
      await goLiveElsewhere(o.stops(host.http, firstLook))
        .catch(() => undefined);
      const ours = host.state.live;
      host.byClient("<html>THEIRS");
      host.byClientChoice(ours, "rollback");
      expect(await settleElsewhere(o.input(host.http)))
        .toMatchObject({ code: "live" });
      expect(host.state.live).toBe(ours);
    });

  it("a newer one of theirs that stays: left up, not called ours",
    async () => {
      const { host, o } = world(kind);
      await goLiveElsewhere(o.stops(host.http, firstLook))
        .catch(() => undefined);
      const own = host.byClient("<html>THEIRS");
      expect(await settleElsewhere(o.input(host.http)))
        .toMatchObject({ code: "theirs-live" });
      expect(host.state.live).toBe(own);
      expect(o.kept.state.live).toBeUndefined();
      expect(o.kept.state.release?.live).toBeUndefined();
      expect(await rollbackElsewhere(o.input(host.http)))
        .toMatchObject({ ok: false });
      expect(host.state.live).toBe(own);
    });

  it("promotes their own older build during our call: theirs stays",
    async () => {
      const { host, o } = world(kind);
      const own = host.byClient("<html>THEIRS", true);
      let done = false;
      const out = await goLiveElsewhere(o.input(async (r) => {
        if (!done && goingLive(kind, r)) {
          done = true;
          host.byClientChoice(own);
        }
        return host.http(r);
      }));
      expect(out).toMatchObject({ ok: false, code: "theirs-live" });
      expect(host.state.live).toBe(own);
      expect(o.kept.state.live).toBeUndefined();
    });
});

it("vercel: after their rollback nothing is built, and it is said",
  async () => {
    const { host, o } = world("vercel");
    host.byClientChoice("old", "rollback");
    const made = host.deploys.size;
    expect(await goLiveElsewhere(o.input(host.http))).toMatchObject({
      ok: false, code: "domains-not-assigned", next: "triage" });
    expect(host.deploys.size).toBe(made);
    expect(host.state.live).toBe("old");
    expect(o.kept.state.failed).toBeUndefined();
    // they promote a release there, which turns it on again
    host.byClientChoice("old");
    expect(await goLiveElsewhere(o.input(host.http)))
      .toMatchObject({ ok: true });
  });

describe.each(KINDS)("%s: a failed build", (kind) => {
  it("is not put up by itself after a way back", async () => {
    const { host, o } = world(kind);
    await goLiveElsewhere(o.input(host.http));
    host.state.stale = true;
    expect(await goLiveElsewhere(o.input(host.http, "Two")))
      .toMatchObject({ ok: false, code: "rolled-back" });
    host.state.stale = false;
    expect(await rollbackElsewhere(o.input(host.http)))
      .toMatchObject({ ok: true });
    expect(await goLiveElsewhere(o.input(host.http, "Two")))
      .toMatchObject({ ok: false, code: "held" });
    expect(host.state.live).toBe("old");
  });
});
