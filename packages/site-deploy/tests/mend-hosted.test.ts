// On a host of releases: what a run that stopped, a way back that
// failed, or the client's own acts leave is read from the host, and
// nothing is said of it that the host does not show.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere, settleElsewhere }
  from "../src";
import type { HttpRequest } from "../src/http";
import { resultOf } from "../src/launch/elsewhere";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN } from "./launch-kit";
import { failsWhen, goingBack, goingLive, innerPage, order,
  type Release } from "./mends-kit";

const KINDS = ["netlify", "vercel"] as const;
const world = (kind: Release) =>
  ({ host: fakePlatform(kind, DOMAIN), o: order(kind) });

describe.each(KINDS)("%s: an inner page at fault", (kind) => {
  it("a run stopped just after go-live: never live, taken back",
    async () => {
      const { host, o } = world(kind);
      const http = failsWhen(host.http, innerPage);
      await goLiveElsewhere(o.stops(http, (r) => goingLive(kind, r)))
        .catch(() => undefined);
      expect(host.state.live).not.toBe("old");
      const out = await settleElsewhere(o.input(http));
      expect(out).toMatchObject({ code: "put-back" });
      expect(resultOf(out!)).toMatchObject({ ok: false,
        code: "rolled-back" });
      expect(host.state.live).toBe("old");
      expect(o.kept.state.live).toBeUndefined();
      expect(o.kept.state.release?.live).toBeUndefined();
      expect(o.kept.state.release?.pending).toBeUndefined();
    });

  it("a way back that fails is said, kept, and tried again", async () => {
    const { host, o } = world(kind);
    let down = true;
    const http = failsWhen(failsWhen(host.http, innerPage),
      (r: HttpRequest) => down && goingBack(kind, r));
    expect(await goLiveElsewhere(o.input(http)))
      .toMatchObject({ ok: false, code: "not-restored" });
    const ours = host.state.live;
    expect(ours).not.toBe("old");
    // the next tick, with the host still refusing
    expect(await settleElsewhere(o.input(http)))
      .toMatchObject({ code: "stuck" });
    expect(o.kept.state.live).toBeUndefined();
    expect(o.kept.state.release?.pending?.failed).toBeDefined();
    expect(o.kept.state.failed?.code).toBe("not-restored");
    expect(await goLiveElsewhere(o.input(http, "Two")))
      .toMatchObject({ ok: false, code: "not-restored" });
    expect(host.state.live).toBe(ours);
    down = false;
    expect(await settleElsewhere(o.input(http)))
      .toMatchObject({ code: "put-back" });
    expect(host.state.live).toBe("old");
    expect(o.kept.state.release?.pending).toBeUndefined();
    // still waits for a person, and no longer says it was not restored
    expect(o.kept.state.failed?.code).toBe("restored");
    expect(await goLiveElsewhere(o.input(http, "Two")))
      .toMatchObject({ ok: false, code: "restored" });
  });

  it("an asked way back that fails changes no record", async () => {
    const { host, o } = world(kind);
    let down = true;
    const http = failsWhen(host.http,
      (r) => down && goingBack(kind, r));
    await goLiveElsewhere(o.input(http));
    const was = structuredClone(o.kept.state);
    expect(await rollbackElsewhere(o.input(http)))
      .toMatchObject({ ok: false, code: "not-restored" });
    expect(o.kept.state.live).toEqual(was.live);
    expect(o.kept.state.release?.live).toEqual(was.release?.live);
    down = false;
    expect(await rollbackElsewhere(o.input(http)))
      .toMatchObject({ ok: true });
    expect(host.state.live).toBe("old");
    expect(o.kept.state.live).toBeUndefined();
  });
});
