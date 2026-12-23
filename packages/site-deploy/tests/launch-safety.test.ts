// A client's live site is never lost: the three hosts, as their
// specifications have them.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import {
  fingerprintOf, goLiveElsewhere, rollbackElsewhere,
  type ElsewhereInput, type HostRef,
} from "../src";
import type { SiteFile } from "../src/adapter";
import { following } from "../src/launch/follow";
import type { LaunchState } from "../src/launch/state";
import { fakeCpanel, ROOT } from "./fake-cpanel";
import { fakePlatform } from "./fake-platforms";
import { memoryBackups } from "./backups";
import { CLIENT, file, KEY, opts } from "./kit";

const NOW = Date.parse("2026-12-23T08:00:00Z");
const page = (title: string, at: string) => `<html lang="en"><title>${
  title}</title><link rel="canonical" href="https://demo.example/${at}">`
  + "</html>";
const site = (title: string): SiteFile[] => [
  file("index.html", page(title, "")),
  file("en/index.html", page(`${title} en`, "en/")),
  file("assets/app 1.css", "body{}"),
  file("assets/صورة.svg", "<svg/>"),
  file("ar/index.html", page(`${title} ar`, "ar/")
    .replace('lang="en"', 'lang="ar" dir="rtl"')),
  file(".htaccess", "Header set X-Ours 1\n")];
const FACTS = { cpanel: { host: "cp.demo.example", cpanelUser: "u",
  docroot: ROOT }, netlify: { siteId: "s" },
vercel: { teamId: "t", projectName: "p" } };
const hostRef = (type: keyof typeof FACTS): HostRef => ({ client: CLIENT,
  ref: "secret:site-host:abcd1234", type, facts: FACTS[type] });

type Web = ElsewhereInput["options"]["http"];
function input(type: keyof typeof FACTS, http: Web, files = site("Demo"),
  state: LaunchState = {}):
  ElsewhereInput {
  const print = fingerprintOf(files, null);
  state.staging = { fingerprint: print, stamp: print,
    url: "https://s.example", at: "t" };
  return { site: { job: "J-1", client: CLIENT, files, config: null },
    tools: { now: () => NOW }, stamp: print, options: opts(http),
    host: hostRef(type), domain: "demo.example",
    approved: { fingerprint: print, at: "t" }, gates: "g", state,
    save: () => {}, confirms: [], sleep: async () => {},
    backups: memoryBackups(),
    receive: async (f) => ({ ok: true, files: f }) };
}

let cp: Awaited<ReturnType<typeof fakeCpanel>>;
beforeAll(async () => { cp = await fakeCpanel(KEY); });
afterAll(() => cp.close());
beforeEach(() => {
  cp.disk.clear();
  cp.dirs.clear();
  cp.dirs.add(ROOT);
  Object.assign(cp.state, { stale: false, failAfter: Infinity,
    refused: [] });
  cp.put(`${ROOT}/index.html`, Buffer.from("<html>OLD"));
  cp.put(`${ROOT}/.htaccess`, Buffer.from("Redirect /a /b\n"));
});
const on = (p: string) => cp.disk.get(`${ROOT}/${p}`)?.toString();

describe("cPanel", () => {
  it("is not stopped by a large page or an odd file name", async () => {
    const big = `<html lang="en"><title>Big</title>${"x".repeat(2_500_000)}`;
    cp.put(`${ROOT}/big #1.html`, Buffer.from(big));
    const files = [...site("Demo"), file("big #1.html", `${big}<p>new`)];
    const r = await goLiveElsewhere(input("cpanel", cp.http, files));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect(on("big #1.html")).toContain("<p>new");
  });
  it("publishes with published calls only, folders and all", async () => {
    const r = await goLiveElsewhere(input("cpanel", cp.http));
    expect(r, JSON.stringify([r, cp.state.refused])).toMatchObject(
      { ok: true });
    expect(cp.state.refused).toEqual([]);
    expect(on("assets/صورة.svg")).toBe("<svg/>");
    expect(on("assets/app 1.css")).toBe("body{}");
    expect(on(".htaccess")).toContain("Redirect /a /b");
    expect(on(".htaccess")).toContain("Header set X-Ours 1");
  });
  it("puts back the very files after a stop part way, from the kept "
    + "copy", async () => {
    const i = input("cpanel", cp.http);
    // the process stops once the old front page is written over: no call
    // leaves it after that, so nothing is put back in that run
    let dead = false;
    const dies = { ...i, options: opts(async (r) => {
      if (dead) throw new Stop();
      const res = await cp.http(r);
      dead = on("index.html")?.includes("Demo") ?? false;
      if (dead) throw new Stop();
      return res;
    }) };
    await goLiveElsewhere(dies).catch(() => undefined);
    expect(i.state.restore).toMatchObject({ pending: true });
    cp.state.stale = true;
    await goLiveElsewhere({ ...i, state: i.state });
    expect(on("index.html")).toBe("<html>OLD");
    expect(on(".htaccess")).toBe("Redirect /a /b\n");
  });
  it("goes back after a good launch when asked", async () => {
    const i = input("cpanel", cp.http);
    await goLiveElsewhere(i);
    const back = await rollbackElsewhere(i);
    expect(back).toMatchObject({ ok: true });
    expect(on("index.html")).toBe("<html>OLD");
    expect(on("en/index.html")).toBeUndefined();
    expect(i.state.live).toBeUndefined();
  });
});
class Stop extends Error {}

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
    }, "demo.example");
    const get = (url: string) => http({ method: "GET", url, headers: {} });
    expect((await get("https://demo.example/")).status).toBe(200);
    expect((await get("https://demo.example/away")).status).toBe(301);
    expect(seen).not.toContain("https://elsewhere.example/");
  });
});

describe.each(["netlify", "vercel"] as const)("%s", (kind) => {
  it("publishes with published calls only", async () => {
    const host = fakePlatform(kind, "demo.example");
    const i = input(kind, host.http);
    const r = await goLiveElsewhere(i);
    expect(r, JSON.stringify([r, host.state.refused])).toMatchObject(
      { ok: true });
    expect(host.state.refused).toEqual([]);
    expect(host.live("assets/صورة.svg")).toBe("<svg/>");
    expect(await rollbackElsewhere(i)).toMatchObject({ ok: true });
    expect(host.state.live).toBe("old");
    expect(host.state.refused).toEqual([]);
  });
  it("writes nothing to a site that does not serve the domain",
    async () => {
      const host = fakePlatform(kind, "other.example");
      const r = await goLiveElsewhere(input(kind, host.http));
      expect(r).toMatchObject({ ok: false, code: "wrong-domain",
        next: "client" });
      expect(host.deploys.size).toBe(1);
    });
  it("restores the deployment that was current, and cancels one still "
    + "queued", async () => {
    const host = fakePlatform(kind, "demo.example");
    host.state.building = true;
    const r = await goLiveElsewhere(input(kind, host.http));
    expect(r).toMatchObject({ ok: false, code: "rolled-back" });
    expect(host.state.cancelled).toEqual(["dpl1"]);
    expect(host.state.live).toBe("old");
  });
  it("says so when the old site is not restored", async () => {
    const host = fakePlatform(kind, "demo.example");
    Object.assign(host.state, { stale: true, promoteFails: true });
    const r = await goLiveElsewhere(input(kind, host.http));
    expect(r).toMatchObject({ ok: false, code: "not-restored",
      next: "triage" });
    expect(r.ok ? "" : r.message).not.toContain("was put back");
  });
});
