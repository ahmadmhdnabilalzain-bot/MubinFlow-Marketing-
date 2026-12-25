// Independent review of the launch: faults half way, repeats and the
// roll back, against the stand-in host. Nothing real is called.
import { describe, expect, test } from "vitest";
import { goLiveSite, rollbackSite, stageSite, type LiveInput,
  type Site } from "../src/launch";
import { account, ensureKeys } from "../src/launch/account";
import type { Http, HttpRequest } from "../src/http";
import { fakeCloudflare } from "./fake-cloudflare";
import { approvalOf, build, ORIGIN, STAGING_ENV, store, tools }
  from "./launch-site";
import { CLIENT, opts, OWN } from "./kit";

const first = build(), second = build("Second words"),
  third = build("Third words");

/** A host of its own with build 1 live. */
async function launched() {
  const cf = fakeCloudflare();
  cf.dns.add("www.demo.example");
  const kit = tools(), box = store();
  const lost: { on?: ((r: HttpRequest) => boolean) | undefined } = {};
  const drop: typeof lost = {};
  // `drop`: the call never arrives; `lost`: done, the answer is lost
  const http: Http = async (r) => {
    if (drop.on?.(r)) throw new Error("timed out");
    const out = await cf.http(r);
    if (lost.on?.(r)) throw new Error("timed out");
    return out;
  };
  const options = opts(http);
  const input = (site: Site, stamp: string): LiveInput => ({ site, stamp,
    tools: kit, options, host: { client: CLIENT,
      ref: "secret:site-host:abcd1234", accountId: "theirs" },
    own: OWN,
    domain: "demo.example", registrar: "Demo Names",
    inbox: "inbox@demo.example", mailSending: true,
    approved: approvalOf(site), gates: "build record 1 filed",
    state: box.state, save: (s) => { box.state = s; } });
  const go = async (site: Site, stamp: string) => {
    const s = await stageSite({ http, site, stamp, tools: kit,
      env: STAGING_ENV });
    if (!s.ok) throw new Error(s.message);
    box.state.staging = s.staged;
    return goLiveSite(input(site, stamp));
  };
  // waits for the domain, then for the hourly job, then goes live
  await go(first, "1");
  await goLiveSite(input(first, "1"));
  await cf.tick();
  const up = await goLiveSite(input(first, "1"));
  if (!up.ok) throw new Error(up.message);
  const read = async () => new TextDecoder().decode((await cf.http(
    { method: "GET", url: `${ORIGIN}/en/`, headers: {} })).body);
  const script = () => cf.scripts.get("mf-mf-demo-1-form")!.version;
  const back = () => rollbackSite({ options, job: first.job,
    host: input(first, "1").host, state: box.state,
    save: (s) => { box.state = s; } });
  return { cf, box, drop, lost, input, go, read, script, back, options };
}

const liveDeploy = (r: HttpRequest) => r.method === "POST"
  && r.url.includes("/theirs/pages/projects/")
  && r.url.endsWith("/deployments");

describe("a launch that fails half way", () => {
  test("a live read that throws puts the old version back", async () => {
    const h = await launched();
    h.drop.on = (r) => r.url === `${ORIGIN}/ar/contact/`;
    const r = await h.go(second, "2");
    expect(r).toMatchObject({ ok: false, code: "rolled-back" });
    expect(await h.read()).toContain("First words");
  });

  test("a form upload cut short leaves the old Worker", async () => {
    const h = await launched();
    const was = h.script();
    h.cf.fail.on = (r) => r.url.includes("/theirs/d1/database/")
      && r.url.endsWith("/query");
    expect(await h.go(second, "2")).toMatchObject({ ok: false });
    h.cf.fail.on = undefined;
    expect(h.script()).toBe(was);
  });

  test("a lost answer to the switch still restores the old version",
    async () => {
      const h = await launched();
      h.lost.on = liveDeploy;
      await h.go(second, "2");
      h.lost.on = undefined;
      h.cf.fail.on = (r) => r.url === `${ORIGIN}/ar/contact/`;
      expect(await goLiveSite(h.input(second, "2")))
        .toMatchObject({ code: "rolled-back" });
      expect(await h.read()).toContain("First words");
    });

  test("a build that keeps failing is not switched in every tick",
    async () => {
      const h = await launched();
      h.cf.fail.on = (r) => r.url === `${ORIGIN}/ar/contact/`;
      await h.go(second, "2");
      await goLiveSite(h.input(second, "2"));
      await goLiveSite(h.input(second, "2"));
      const before = h.cf.calls.length;
      expect(await goLiveSite(h.input(second, "2")))
        .toMatchObject({ ok: false, code: "held" });
      expect(h.cf.calls).toHaveLength(before);
      // another build is not held back by it
      h.cf.fail.on = undefined;
      expect(await h.go(third, "3")).toMatchObject({ ok: true });
    });
});

describe("repeats and the way back", () => {
  test("the same files built again count as that build", async () => {
    const h = await launched();
    expect(await goLiveSite(h.input(first, "2")))
      .toMatchObject({ ok: true, already: true });
    expect(h.box.state.live!.stamp).toBe("2");
  });

  test("a second roll back never puts the taken-down build up",
    async () => {
      const h = await launched();
      expect(await h.go(second, "2")).toMatchObject({ ok: true });
      expect(await h.back()).toMatchObject({ ok: true });
      expect(await h.back())
        .toMatchObject({ ok: false, code: "nothing-to-roll-back" });
      expect(await h.read()).toContain("First words");
    });

  test("the live release keeps its own form address", async () => {
    const h = await launched();
    expect(h.box.state.live!.action).toBe("/api/forms/contact");
  });

  test("a key store past the first page is found, not remade", async () => {
    const all = Array.from({ length: 101 }, (_, i) =>
      ({ id: `kv-${i}`, title: `t-${i}` }));
    const http: Http = async (r) => {
      expect(r.method).toBe("GET");
      const page = Number(new URL(r.url).searchParams.get("page") ?? 1);
      const result = all.slice((page - 1) * 100, page * 100);
      return { status: 200, headers: {}, body: new TextEncoder().encode(
        JSON.stringify({ success: true, result })) };
    };
    expect(await ensureKeys(account(http, "ours"), "t-100")).toBe("kv-100");
  });
});
