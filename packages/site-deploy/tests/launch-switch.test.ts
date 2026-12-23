// The launch on a client's own host, all three kinds, through the same
// door the order step uses.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { goLiveElsewhere, rollbackElsewhere } from "../src";
import { fakePlatform } from "./fake-platforms";
import { memoryBackups } from "./backups";
import { DOMAIN, inputOf, siteOf } from "./launch-kit";
import { clientHost, HTACCESS, theirs, type Host } from "./switch-kit";

let cp: Host;
beforeAll(async () => { cp = await clientHost(); });
afterAll(() => cp.close());
beforeEach(() => cp.reset());

describe("cPanel", () => {
  it("launches without asking for a backup, keeps their copy", async () => {
    const backups = memoryBackups(), was = theirs(cp);
    const i = inputOf("cpanel", cp.http, { backups });
    const r = await goLiveElsewhere(i);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect(theirs(cp)).toBe(was);
    expect(i.state.copy).toMatchObject({ taken: true });
    expect(backups.kept.get("demo-bakery/first-copy")?.files
      .map((f) => f.path)).toContain("about.html");
    expect(cp.state.refused).toEqual([]);
    expect(await rollbackElsewhere(i)).toMatchObject({ ok: true });
    expect(theirs(cp)).toBe(was);
    expect(i.state.live).toBeUndefined();
  });
  it("waits for a person after three failures of one build", async () => {
    cp.state.rewrites = false;
    const i = inputOf("cpanel", cp.http);
    for (let n = 0; n < 3; n++) {
      expect(await goLiveElsewhere(i))
        .toMatchObject({ code: "nothing-changed" });
    }
    const calls = cp.state.calls;
    expect(await goLiveElsewhere(i)).toMatchObject({ code: "held" });
    expect(cp.state.calls).toBeLessThan(calls + 3);
  });
  it("does not count a key that lapsed against the build", async () => {
    const i = inputOf("cpanel", async (r) => r.url.includes("/execute/")
      && r.url.includes("list_files")
      ? { status: 401, headers: {}, body: new Uint8Array() } : cp.http(r));
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
      code: "token-rejected", next: "client" });
    expect(i.state.failed).toBeUndefined();
  });
  it("says stuck, never put back, when the block cannot come out",
    async () => {
      const i = inputOf("cpanel", cp.http);
      await goLiveElsewhere(i);
      cp.put(HTACCESS, Buffer.from(cp.disk.get(HTACCESS)!.toString()
        .replace("# END MubinFlow\n", "")));
      expect(await rollbackElsewhere(i)).toMatchObject({ ok: false,
        code: "not-restored" });
      expect(i.state.live).toBeDefined();
    });
  it("changes nothing at a place other than the one written", async () => {
    const i = inputOf("cpanel", cp.http);
    await goLiveElsewhere(i);
    const writes = cp.state.writes;
    const moved = { ...i, host: { ...i.host, facts: { ...i.host.facts,
      docroot: "/elsewhere" } } };
    expect(await rollbackElsewhere(moved)).toMatchObject({ ok: false,
      code: "not-restored" });
    expect(cp.state.writes).toBe(writes);
  });
});

describe.each(["netlify", "vercel"] as const)("%s", (kind) => {
  const world = () => {
    const host = fakePlatform(kind, DOMAIN);
    return { host, i: inputOf(kind, host.http) };
  };
  it("uploads unseen, then makes it live in one call", async () => {
    const { host, i } = world();
    const r = await goLiveElsewhere(i);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect(host.live()).toContain("<title>Demo</title>");
    expect(host.state.refused).toEqual([]);
    expect(await rollbackElsewhere(i)).toMatchObject({ ok: true });
    expect(host.state.live).toBe("old");
  });
  it("goes back when the live address is wrong", async () => {
    const { host, i } = world();
    host.state.stale = true;
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
      code: "rolled-back" });
    expect(host.state.live).toBe("old");
  });
  it("leaves the client's own newer release", async () => {
    const { host, i } = world();
    await goLiveElsewhere(i);
    const own = host.byClient("<html>THEIRS");
    expect(await rollbackElsewhere(i)).toMatchObject({ ok: false,
      code: "not-restored" });
    expect(host.state.live).toBe(own);
  });
  it("does not go over a release made while ours was prepared",
    async () => {
      const host = fakePlatform(kind, DOMAIN);
      let own = "";
      const i = inputOf(kind, async (r) => {
        const res = await host.http(r);
        if (!own && r.url.includes("preview.example")) {
          own = host.byClient("<html>THEIRS");
        }
        return res;
      });
      expect(await goLiveElsewhere(i)).toMatchObject({ ok: false,
        code: "another-release" });
      expect(host.state.live).toBe(own);
    });
  it("says nothing was changed, not put back, when it was not", async () => {
    const { host, i } = world();
    host.state.domains = ["other.example"];
    expect(await goLiveElsewhere(i)).toMatchObject({
      code: "wrong-domain" });
    host.state.domains = [DOMAIN];
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: true });
  });
  it("accepts the host's word where the preview is behind its login",
    async () => {
      const { host, i } = world();
      host.state.guarded = true;
      expect(await goLiveElsewhere(i)).toMatchObject({ ok: true });
    });
  it("keeps the release before for the way back", async () => {
    const { host, i } = world();
    await goLiveElsewhere(i);
    const first = host.state.live;
    const two = inputOf(kind, host.http, { files: siteOf("Two"),
      state: i.state });
    expect(await goLiveElsewhere(two)).toMatchObject({ ok: true });
    expect(await rollbackElsewhere(two)).toMatchObject({ ok: true });
    expect(host.state.live).toBe(first);
  });
});
