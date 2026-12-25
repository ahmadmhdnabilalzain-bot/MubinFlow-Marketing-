// Faults found in review: what a host's own documentation says of a lock
// and of a way back, and two stops between steps.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere, settleElsewhere }
  from "../src";
import type { Http } from "../src/http";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN } from "./launch-kit";
import { order } from "./mends-kit";
import { clientHost } from "./switch-kit";

describe("netlify: the client locked the published deploy", () => {
  const world = () => ({ host: fakePlatform("netlify", DOMAIN),
    o: order("netlify") });

  it("is not published over, and it is said", async () => {
    const { host, o } = world();
    host.state.locked = true;
    const made = host.deploys.size;
    expect(await goLiveElsewhere(o.input(host.http))).toMatchObject({
      ok: false, code: "locked", next: "triage" });
    expect(host.state.live).toBe("old");
    expect(host.deploys.size).toBe(made);
    expect(o.kept.state.failed).toBeUndefined();
    host.state.locked = false;
    expect(await goLiveElsewhere(o.input(host.http)))
      .toMatchObject({ ok: true });
  });

  it("locked while ours was uploading: not published over", async () => {
    const { host, o } = world();
    const http: Http = async (r) => {
      if (r.method === "PUT") host.state.locked = true;
      return host.http(r);
    };
    expect(await goLiveElsewhere(o.input(http)))
      .toMatchObject({ ok: false, code: "locked" });
    expect(host.state.live).toBe("old");
    expect(o.kept.state.release?.pending).toBeUndefined();
  });
});

describe("vercel: the way back to a release that served before", () => {
  const world = () => ({ host: fakePlatform("vercel", DOMAIN),
    o: order("vercel") });

  it("is a rollback there, as their documentation has it", async () => {
    const { host, o } = world();
    await goLiveElsewhere(o.input(host.http));
    expect(await rollbackElsewhere(o.input(host.http)))
      .toMatchObject({ ok: true });
    expect(host.state.live).toBe("old");
  });

  it("takes a failed release back", async () => {
    const { host, o } = world();
    host.state.stale = true;
    expect(await goLiveElsewhere(o.input(host.http)))
      .toMatchObject({ ok: false, code: "rolled-back" });
    expect(host.state.live).toBe("old");
  });
});

describe.each(["cpanel", "netlify", "vercel"] as const)(
  "%s: stopped after the switch, settled by a later run", (kind) => {
    it("is on record as live, and can be taken back", async () => {
      const cp = kind === "cpanel" ? await clientHost() : undefined;
      cp?.reset();
      const host = cp ?? fakePlatform(kind as "netlify", DOMAIN);
      const o = order(kind);
      // the process stops at its first read of the new live address
      await goLiveElsewhere(o.stops(host.http, (r) =>
        new URL(r.url).hostname === DOMAIN
        && new URL(r.url).pathname === "/mf-marker.txt"))
        .catch(() => undefined);
      expect(o.kept.state.live).toBeUndefined();
      expect(await settleElsewhere(o.input(host.http)))
        .toMatchObject({ code: "live" });
      expect(o.kept.state.live).toMatchObject({
        url: `https://${DOMAIN}` });
      expect(await rollbackElsewhere(o.input(host.http)))
        .toMatchObject({ ok: true });
      expect(o.kept.state.live).toBeUndefined();
      cp?.close();
    });
  });
