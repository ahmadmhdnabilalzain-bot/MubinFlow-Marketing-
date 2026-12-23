// On a client's host we write over, remove, promote or cancel only what
// is provably what we ourselves last put there.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import {
  confirmHostBackup, goLiveElsewhere, hostBackups, hostKey,
  rollbackElsewhere, withHost,
} from "../src";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import type { Held } from "../src/launch/elsewhere";
import { memoryBackups } from "./backups";
import { fakeCpanel, ROOT } from "./fake-cpanel";
import { fakePlatform } from "./fake-platforms";
import {
  file, hostRef as kitRef, on as route, opts, reply, scripted,
} from "./kit";
import {
  inputOf, NOW, refOf, siteOf, stopping,
} from "./rule-kit";

let cp: Awaited<ReturnType<typeof fakeCpanel>>;
beforeAll(async () => { cp = await fakeCpanel("tok_demo_Z9y8x7w6v5u4t3s"
  + "2r1q0"); });
afterAll(() => cp.close());
const fresh = () => {
  cp.disk.clear();
  cp.dirs.clear();
  cp.dirs.add(ROOT);
  Object.assign(cp.state, { stale: false, failAfter: Infinity,
    refused: [], version: 140, parked: [], writes: 0,
    roots: { "demo.example": "/home/u/public_html/" } });
  cp.put(`${ROOT}/index.html`, Buffer.from("<html>OLD"));
};
beforeEach(fresh);
const on = (p = "index.html") => cp.disk.get(`${ROOT}/${p}`)?.toString();
/** A publish that stopped once our front page was on the host. */
async function halfDone() {
  const i = inputOf("cpanel", cp.http);
  let dead = false;
  await goLiveElsewhere({ ...i, options: { ...i.options,
    http: async (r) => {
      if (dead) throw new Error("stopped");
      const res = await cp.http(r);
      dead = on()?.includes("<title>") ?? false;
      if (dead) throw new Error("stopped");
      return res;
    } } }).catch(() => undefined);
  return i;
}

describe("1: a restore never writes over what is not ours", () => {
  it("leaves a page the client mended by hand", async () => {
    const i = await halfDone();
    cp.put(`${ROOT}/index.html`, Buffer.from("<html>MENDED BY HAND"));
    const r = await goLiveElsewhere(i) as Held;
    expect(r).toMatchObject({ ok: false, code: "not-restored",
      files: ["index.html"] });
    expect(on()).toBe("<html>MENDED BY HAND");
    expect(i.state.restore?.pending).toBe(true);
  });
  it("leaves a file made again where we had none", async () => {
    const i = inputOf("cpanel", cp.http);
    await goLiveElsewhere(i);
    cp.put(`${ROOT}/en/index.html`, Buffer.from("their own page"));
    const r = await rollbackElsewhere(i);
    expect(r).toMatchObject({ ok: false, code: "not-restored" });
    expect(on("en/index.html")).toBe("their own page");
    expect(on()).toContain("<title>Demo</title>");
  });
});

describe.each(["netlify", "vercel"] as const)("2: %s", (kind) => {
  it("leaves the client's own newer release and build", async () => {
    const host = fakePlatform(kind, "demo.example");
    const i = inputOf(kind, host.http);
    await goLiveElsewhere(i);
    const theirs = host.byClient("<html>THEIRS");
    host.state.queued.add("their-build");
    host.state.made.set("their-build", 900);
    const r = await rollbackElsewhere(i);
    expect(r).toMatchObject({ ok: false, code: "not-restored" });
    expect(host.state.live).toBe(theirs);
    expect(host.state.cancelled).not.toContain("their-build");
  });
});

describe("3: a first launch that died after going live", () => {
  it("is not called restored, and its record is kept", async () => {
    const host = fakePlatform("vercel", "demo.example");
    host.state.live = "";
    const i = inputOf("vercel", host.http);
    let dead = false;
    await goLiveElsewhere({ ...i, options: { ...i.options,
      http: async (r) => {
        if (dead) throw new Error("stopped");
        const res = await host.http(r);
        dead = host.state.live !== "";
        if (dead) throw new Error("stopped");
        return res;
      } } }).catch(() => undefined);
    for (const act of [goLiveElsewhere, rollbackElsewhere]) {
      expect(await act(i)).toMatchObject({ ok: false,
        code: "no-earlier-version" });
      expect(i.state.restore?.pending).toBe(true);
    }
  });
});

describe("4: a file we replaced and hold no copy of", () => {
  it("is never counted as restored", async () => {
    cp.put(`${ROOT}/logo.png`, Buffer.from("their logo"));
    const files = [...siteOf("Demo"), file("logo.png", "our logo")];
    const i = inputOf("cpanel", cp.http, { files });
    const held = await goLiveElsewhere(i) as Held;
    const store = marketingMemoryStore();
    await confirmHostBackup(store, { host: refOf("cpanel"), now: NOW,
      files: held.files!, attempt: held.attempt, stamps: held.stamps,
      by: { kind: "client", id: "s" } });
    cp.state.stale = true;
    const r = await goLiveElsewhere({ ...i,
      confirms: await hostBackups(store, refOf("cpanel")) }) as Held;
    expect(r).toMatchObject({ ok: false, code: "not-restored",
      files: ["logo.png"] });
    expect(on()).toBe("<html>OLD");
  });
});

describe("5: a way back that stops half way", () => {
  it("stays pending and is finished later", async () => {
    const i = inputOf("cpanel", cp.http);
    await goLiveElsewhere(i);
    const stop = stopping(i, 6);
    await rollbackElsewhere(stop.run).catch(() => undefined);
    const later = { ...i, state: stop.left() };
    expect(later.state.restore?.pending).toBe(true);
    expect(await rollbackElsewhere(later)).toMatchObject({ ok: true });
    expect(on()).toBe("<html>OLD");
    expect(on("en/index.html")).toBeUndefined();
    expect(later.state.live).toBeUndefined();
  });
});

describe("7: a wait keeps one copy", () => {
  it("stores and rehearses once, however often it waits", async () => {
    cp.put(`${ROOT}/logo.png`, Buffer.from("their logo"));
    const files = [...siteOf("Demo"), file("logo.png", "our logo")];
    const backups = memoryBackups();
    const i = inputOf("cpanel", cp.http, { files, backups });
    await goLiveElsewhere(i);
    const once = cp.state.writes;
    for (let n = 0; n < 4; n++) await goLiveElsewhere(i);
    expect(backups.kept.size).toBe(1);
    expect(cp.state.writes).toBe(once);
  });
});

describe("8: the client's .htaccess, byte for byte", () => {
  it("keeps a byte that is not UTF-8", async () => {
    cp.put(`${ROOT}/.htaccess`, Buffer.from("Redirect /caf\u00e9 /b\n",
      "latin1"));
    const files = [...siteOf("Demo"), 
      file(".htaccess", "Header set X 1\n")];
    await goLiveElsewhere(inputOf("cpanel", cp.http, { files }));
    const got = cp.disk.get(`${ROOT}/.htaccess`)!;
    expect(got.includes(Buffer.from("/caf\u00e9 /b", "latin1")))
      .toBe(true);
    expect(got.toString()).toContain("Header set X 1");
  });
});

describe("9: a promote is done only when production says so", () => {
  it("waits for it, and says not yet when it does not come", async () => {
    for (const [delay, ok] of [[3, true], [-1, false]] as const) {
      const host = fakePlatform("vercel", "demo.example");
      const i = inputOf("vercel", host.http);
      await goLiveElsewhere(i);
      host.state.promoteDelay = delay;
      expect(await rollbackElsewhere(i)).toMatchObject({ ok });
      if (ok) expect(host.state.live).toBe("old");
    }
  });
});

describe("the other places the rule is kept", () => {
  it("leaves a Cloudflare deployment that is not ours", async () => {
    const { http, seen } = scripted(route("GET", "/pages/projects/demo-bakery",
      reply(200, { success: true, result:
        { canonical_deployment: { id: "theirs" } } })));
    const r = await withHost(opts(http), kitRef("cloudflare"), async (a) => {
      await a.rollback({ deployed: { id: "ours", url: "", target: "live",
        created: [] }, backup: { files: [], notes: [], limits: [],
        liveRef: "old" } });
      return {};
    });
    expect(r).toMatchObject({ ok: false, code: "not-restored",
      files: ["theirs"] });
    expect(seen.map((x) => x.method)).toEqual(["GET"]);
  });
  it("tells one SFTP folder or login from another", () => {
    const at = (folder: string, username: string) => hostKey({
      ...kitRef("sftp"), facts: { host: "h", folder, username } });
    expect(new Set([at("/a", "u"), at("/b", "u"), at("/a", "v")]).size)
      .toBe(3);
  });
});
