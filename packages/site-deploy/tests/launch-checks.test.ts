// What is checked on a client's host before and around the switch.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { goLiveElsewhere } from "../src";
import { hostBackupGate } from "../src/host-backup";
import { following } from "../src/launch/follow";
import { ROOT } from "./fake-cpanel";
import { fakePlatform } from "./fake-platforms";
import { CLIENT, file, hostRef } from "./kit";
import { DOMAIN, inputOf, siteOf } from "./launch-kit";
import { clientHost, type Host } from "./switch-kit";

let cp: Host;
beforeAll(async () => { cp = await clientHost(); });
afterAll(() => cp.close());
beforeEach(() => {
  cp.reset();
  Object.assign(cp.state, { version: 140, main: DOMAIN, parked: [],
    roots: { [DOMAIN]: "/home/u/public_html/" } });
});
const launch = (files = siteOf("Demo")) =>
  goLiveElsewhere(inputOf("cpanel", cp.http, { files }));

describe("cPanel", () => {
  it("is not stopped by a large page or an odd file name", async () => {
    const big = `<html lang="en"><title>Big</title>${"x".repeat(2_500_000)}`;
    cp.put(`${ROOT}/big #1.html`, Buffer.from(big));
    const r = await launch([...siteOf("Demo"),
      file("big #1.html", `${big}<p>new`), file("assets/صورة.svg", "<svg/>"),
      file("assets/app 1.css", "body{}")]);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect(cp.state.refused).toEqual([]);
  });
  it("publishes on a server without mkdir", async () => {
    cp.state.version = 136;
    expect(await launch()).toMatchObject({ ok: true });
  });
  it("writes nothing to a server that cannot remove a file", async () => {
    cp.state.version = 134;
    const writes = cp.state.writes;
    expect(await launch()).toMatchObject({ ok: false,
      code: "host-too-old" });
    expect(cp.state.writes).toBe(writes);
  });
  it("writes nothing to a folder the domain is not served from",
    async () => {
      const writes = cp.state.writes;
      for (const roots of [{ [DOMAIN]: "/home/u/other/" }, {}]) {
        cp.state.roots = roots as Record<string, string>;
        expect(await launch()).toMatchObject({ ok: false,
          code: "wrong-folder" });
      }
      expect(cp.state.writes).toBe(writes);
    });
  it("reads an alias as its main domain", async () => {
    Object.assign(cp.state, { main: "main.example", parked: [DOMAIN],
      roots: { "main.example": "/home/u/public_html/" } });
    expect(await launch()).toMatchObject({ ok: true });
  });
});

describe.each(["netlify", "vercel"] as const)("%s", (kind) => {
  it("writes nothing to a site that does not serve the domain",
    async () => {
      const host = fakePlatform(kind, "other.example");
      expect(await goLiveElsewhere(inputOf(kind, host.http)))
        .toMatchObject({ ok: false, code: "wrong-domain", next: "client" });
      expect(host.deploys.size).toBe(1);
    });
  it("says nothing changed when the upload never finishes", async () => {
    const host = fakePlatform(kind, DOMAIN);
    host.state.building = true;
    expect(await goLiveElsewhere(inputOf(kind, host.http)))
      .toMatchObject({ ok: false, code: "nothing-changed" });
    expect(host.state.live).toBe("old");
  });
});

describe("a production build that stays queued", () => {
  it("is cancelled, so it cannot go live later", async () => {
    const host = fakePlatform("vercel", DOMAIN);
    const i = inputOf("vercel", async (r) => {
      if (String(r.body).includes("deploymentId")) host.state.building = true;
      return host.http(r);
    });
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: false });
    expect(host.state.live).toBe("old");
    expect(host.state.queued.size).toBe(0);
    expect(host.state.cancelled).toHaveLength(1);
  });
});

describe("the client's own redirects", () => {
  it("are followed within the domain and no further", async () => {
    const seen: string[] = [];
    const http = following(async (r) => {
      seen.push(r.url);
      const to = r.url === "https://demo.example/" ? "https://www."
        + "demo.example/" : r.url.endsWith("/away")
        ? "https://elsewhere.example/" : "";
      return { status: to ? 301 : 200, body: new Uint8Array(),
        headers: to ? { location: to } : {} };
    }, DOMAIN);
    const get = (url: string) => http({ method: "GET", url, headers: {} });
    expect((await get("https://demo.example/")).status).toBe(200);
    expect((await get("https://demo.example/away")).status).toBe(301);
    expect(seen).not.toContain("https://elsewhere.example/");
  });
});

describe("a confirmation where the host gives no size or date", () => {
  it("counts for one attempt only", () => {
    const host = hostRef("cpanel");
    const given = { client: CLIENT, host: "", files: ["a.png"],
      by: { kind: "client" as const, id: "s" }, at: "t" };
    const gate = (attempt: string, c: object) => hostBackupGate({ host,
      attempt, files: [file("a.png", "x")], hostBackups: [c as never],
      backup: { files: [], uncopied: ["a.png"], notes: [], limits: [],
        stamps: { "a.png": "" } } });
    const refusal = gate("p:0", given) as unknown as { hostKey: string };
    const mine = { ...given, host: refusal.hostKey, attempt: "p:0" };
    expect(gate("p:0", mine).ok).toBe(true);
    expect(gate("p:1", mine).ok).toBe(false);
  });
});
