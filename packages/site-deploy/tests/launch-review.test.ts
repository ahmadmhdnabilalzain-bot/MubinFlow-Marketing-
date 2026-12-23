// A restore goes only where its copy came from, the way back is the
// last publish that went live, and nothing is written where it must not.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import {
  fingerprintOf, goLiveElsewhere, hostBackupGate, rollbackElsewhere,
  type ElsewhereInput, type HostRef,
} from "../src";
import type { SiteFile } from "../src/adapter";
import type { LaunchState } from "../src/launch/state";
import { memoryBackups } from "./backups";
import { fakeCpanel, ROOT } from "./fake-cpanel";
import { fakePlatform } from "./fake-platforms";
import { CLIENT, file, hostRef as kitRef, KEY, opts } from "./kit";

const NOW = Date.parse("2026-12-23T08:00:00Z");
const page = (title: string, at: string, more = "") => `<html lang="en"${
  more}><title>${title}</title><link rel="canonical" `
  + `href="https://demo.example/${at}"></html>`;
const site = (title: string): SiteFile[] => [
  file("index.html", page(title, "")),
  file("en/index.html", page(`${title} en`, "en/")),
  file("ar/index.html", page(`${title} ar`, "ar/", ' dir="rtl"'))];
const cpRef = (docroot = ROOT): HostRef => ({ client: CLIENT,
  ref: "secret:site-host:abcd1234", type: "cpanel",
  facts: { host: "cp.demo.example", cpanelUser: "u", docroot } });
const vcRef: HostRef = { client: CLIENT, type: "vercel",
  ref: "secret:site-host:abcd1234",
  facts: { teamId: "t", projectName: "p" } };
type Web = ElsewhereInput["options"]["http"];

function input(host: HostRef, http: Web, title = "Demo",
  state: LaunchState = {}, backups = memoryBackups()): ElsewhereInput {
  const files = site(title);
  const print = fingerprintOf(files, null);
  state.staging = { fingerprint: print, stamp: print, url:
    "https://s.example", at: "t" };
  return { site: { job: "J-1", client: CLIENT, files, config: null },
    tools: { now: () => NOW }, stamp: print, options: opts(http), host,
    domain: "demo.example", approved: { fingerprint: print, at: "t" },
    gates: "g", state, save: () => {}, confirms: [],
    sleep: async () => {}, backups,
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
    refused: [], version: 140, parked: [], writes: 0,
    roots: { "demo.example": "/home/u/public_html/" } });
  cp.put(`${ROOT}/index.html`, Buffer.from("<html>OLD"));
});
const on = (p = "index.html") => cp.disk.get(`${ROOT}/${p}`)?.toString();

/** A publish whose process stops after its first write to the site. */
function stops(i: ElsewhereInput) {
  let dead = false;
  return { ...i, options: opts(async (r) => {
    if (dead) throw new Error("stopped");
    const res = await i.options.http(r);
    dead = on()?.includes("<title>") ?? false;
    if (dead) throw new Error("stopped");
    return res;
  }) };
}

describe("a restore goes only where its copy came from", () => {
  it("refuses a pending restore onto another folder", async () => {
    cp.dirs.add("/empty");
    cp.state.roots = { "demo.example": "/home/u/empty/" };
    const i = input(cpRef("/empty"), cp.http);
    let dead = false;
    await goLiveElsewhere({ ...i, options: opts(async (r) => {
      dead = dead || (r.method === "POST" && r.url.includes("upload")
        && i.state.restore !== undefined);
      if (dead) throw new Error("stopped");
      return cp.http(r);
    }) }).catch(() => undefined);
    expect(i.state.restore?.pending).toBe(true);
    cp.state.roots = { "demo.example": "/home/u/public_html/" };
    const fixed = { ...i, host: cpRef() };
    expect(await goLiveElsewhere(fixed)).toMatchObject({ ok: false,
      code: "not-restored", next: "triage" });
    expect(await rollbackElsewhere(fixed)).toMatchObject({ ok: false });
    expect(on()).toBe("<html>OLD");
  });
});

describe("the way back is the last publish that went live", () => {
  it("survives a later publish that was held or failed", async () => {
    const first = input(cpRef(), cp.http, "One");
    expect(await goLiveElsewhere(first)).toMatchObject({ ok: true });
    cp.state.stale = true;
    const second = input(cpRef(), cp.http, "Two", first.state,
      first.backups as ReturnType<typeof memoryBackups>);
    expect(await goLiveElsewhere(second)).toMatchObject({ ok: false });
    cp.state.stale = false;
    expect(on()).toContain("<title>One</title>");
    expect(await rollbackElsewhere(second)).toMatchObject({ ok: true });
    expect(on()).toBe("<html>OLD");
    expect(await rollbackElsewhere(second)).toMatchObject({ ok: false,
      code: "nothing-to-roll-back" });
  });
  it("undoes a first launch that stopped half way", async () => {
    const i = input(cpRef(), cp.http);
    await goLiveElsewhere(stops(i)).catch(() => undefined);
    expect(await rollbackElsewhere(i)).toMatchObject({ ok: true });
    expect(on()).toBe("<html>OLD");
  });
  it("stays pending when a write was followed by a host error",
    async () => {
      const i = input(cpRef(), cp.http);
      let broke = false;
      await goLiveElsewhere({ ...i, options: opts(async (r) => {
        const res = await cp.http(r);
        broke = broke || (on()?.includes("<title>") ?? false);
        return broke ? { ...res, status: 500 } : res;
      }) });
      expect(i.state.restore?.pending).toBe(true);
    });
});

describe("an upload that fails after the release was made", () => {
  it("is not known to have written nothing", async () => {
    const host = fakePlatform("netlify", "demo.example");
    const ref: HostRef = { ...vcRef, type: "netlify",
      facts: { siteId: "s" } };
    const i = input(ref, async (r) => r.method === "PUT"
      ? { status: 500, headers: {}, body: new Uint8Array() }
      : host.http(r));
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: false });
    expect(i.state.restore).toMatchObject({ pending: true,
      deployId: "dpl1" });
  });
});

describe("cPanel: nothing is written where it must not be", () => {
  it("publishes on a server without mkdir", async () => {
    cp.state.version = 136;
    expect(await goLiveElsewhere(input(cpRef(), cp.http)))
      .toMatchObject({ ok: true });
    expect(on("en/index.html")).toContain("Demo en");
  });
  it("writes nothing to a server that cannot remove a file", async () => {
    cp.state.version = 134;
    expect(await goLiveElsewhere(input(cpRef(), cp.http)))
      .toMatchObject({ ok: false, code: "host-too-old" });
    expect(cp.state.writes).toBe(0);
  });
  it("writes nothing to a folder the domain is not served from",
    async () => {
      for (const roots of [{ "demo.example": "/home/u/other/" }, {}]) {
        cp.state.roots = roots as Record<string, string>;
        expect(await goLiveElsewhere(input(cpRef(), cp.http)))
          .toMatchObject({ ok: false, code: "wrong-folder" });
      }
      expect(cp.state.writes).toBe(0);
    });
  it("reads an alias as its main domain", async () => {
    cp.state.main = "main.example";
    cp.state.parked = ["demo.example"];
    cp.state.roots = { "main.example": "/home/u/public_html/" };
    expect(await goLiveElsewhere(input(cpRef(), cp.http)))
      .toMatchObject({ ok: true });
  });
});

describe("Vercel", () => {
  it("cancels a queued build left by a stop", async () => {
    const host = fakePlatform("vercel", "demo.example");
    host.state.building = true;
    let dead = false;
    const i = input(vcRef, host.http);
    await goLiveElsewhere({ ...i, options: opts(async (r) => {
      if (dead) throw new Error("stopped");
      const res = await host.http(r);
      dead = r.method === "POST" && r.url.includes("/v13/");
      return res;
    }) }).catch(() => undefined);
    expect(i.state.restore?.deployId).toBe("dpl1");
    // one more the stopped run never heard of
    host.state.queued.add("dpl9");
    host.state.made.set("dpl9", 500);
    host.state.building = false;
    await rollbackElsewhere(i);
    expect(host.state.cancelled.sort()).toEqual(["dpl1", "dpl9"]);
  });
  it("holds a first launch that failed", async () => {
    const i = input(vcRef, async (r) => {
      const res = await host.http(r);
      return r.url.includes("/v9/projects/p?") ? { ...res,
        body: new TextEncoder().encode('{"id":"prj_1"}') } : res;
    });
    const host = fakePlatform("vercel", "demo.example");
    host.state.stale = true;
    host.deploys.get("old")!.clear();
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
      code: "no-earlier-version" });
    const made = host.state.n;
    const later = { ...i, tools: { now: () => NOW + 90 * 3_600_000 } };
    await goLiveElsewhere(later);
    expect(host.state.n).toBe(made);
  });
});

describe("a confirmation where the host gives no size or date", () => {
  it("counts for one attempt only", () => {
    const host = kitRef("cpanel");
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
