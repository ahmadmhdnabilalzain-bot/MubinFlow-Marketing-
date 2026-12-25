// An approved build goes to staging, live, a second version and back,
// against the stand-in host. Nothing real is called.
import { beforeAll, describe, expect, test } from "vitest";
import { goLiveSite, rollbackSite, stageSite, type LiveInput, type Site }
  from "../src/launch";
import { fakeCloudflare } from "./fake-cloudflare";
import { approvalOf, build, ORIGIN, STAGING_ENV, store, tools }
  from "./launch-site";
import { CLIENT, KEY, opts, OWN } from "./kit";

const cf = fakeCloudflare();
const kit = tools();
const box = store();
const options = opts(cf.http);
const stage = (site: Site, stamp: string) => stageSite({ http: cf.http,
  site, stamp, tools: kit, env: STAGING_ENV });
const input = (site: Site, stamp: string,
  over: Partial<LiveInput> = {}): LiveInput => ({ site, stamp, tools: kit,
  options, host: { client: CLIENT, ref: "secret:site-host:abcd1234",
    accountId: "theirs" }, own: OWN, domain: "demo.example",
  registrar: "Demo Names",
  inbox: "inbox@demo.example", mailSending: true,
  approved: approvalOf(site), gates: "build record 1 filed",
  state: box.state, save: (s) => { box.state = s; }, ...over });
const writes = () => cf.calls.filter((c) => !c.startsWith("GET")).length;
const read = async (path: string) => new TextDecoder().decode((await cf.http(
  { method: "GET", url: ORIGIN + path, headers: {} })).body);
const first = build(), second = build("Second words");

async function staged(site: Site, stamp: string) {
  const r = await stage(site, stamp);
  if (!r.ok) throw new Error(r.message);
  box.state.staging = r.staged;
  return r.staged;
}

describe("a launch, step by step", () => {
  beforeAll(async () => { await staged(first, "1"); });

  test("staging is private, unindexed and mails nothing", async () => {
    const url = box.state.staging!.url;
    const anon = await cf.http({ method: "GET", url: `${url}/en/`,
      headers: {} });
    expect(anon.status).toBe(401);
    expect(cf.mailed).toEqual([]);
  });

  test("an unapproved or unstaged build stops before any call",
    async () => {
      const before = cf.calls.length;
      expect(await goLiveSite(input(first, "1", { approved: undefined })))
        .toMatchObject({ code: "release-missing" });
      expect(await goLiveSite(input(second, "2")))
        .toMatchObject({ code: "staging-not-proved" });
      expect(await goLiveSite(input(first, "1", { mailSending: false })))
        .toMatchObject({ code: "sending-off" });
      expect(cf.calls).toHaveLength(before);
    });

  test("waits for the domain with the client's own steps", async () => {
    const r = await goLiveSite(input(first, "1"));
    expect(r).toMatchObject({ code: "domain-waiting" });
    expect((r as { steps: string[] }).steps.join(" "))
      .toContain("CNAME www.demo.example -> mf-mf-demo-1.pages.dev");
    cf.dns.add("www.demo.example");
    expect(box.state.domain).toMatchObject({ host: "www.demo.example" });
    expect(box.state.domain?.target).toMatch(/\.pages\.dev$/);
    expect(box.state.domain?.seenAt).toBeUndefined();
  });

  test("waits for the hourly job before the first switch", async () => {
    expect(await goLiveSite(input(first, "1")))
      .toMatchObject({ code: "not-connected",
        message: expect.stringContaining("schedule") });
    expect(box.state.live).toBeUndefined();
    await cf.tick();
  });

  test("goes live, then a repeat changes nothing", async () => {
    expect(await goLiveSite(input(first, "1")))
      .toMatchObject({ ok: true, already: false });
    expect(await read("/en/")).toContain("First words");
    const before = writes();
    expect(await goLiveSite(input(first, "1")))
      .toMatchObject({ ok: true, already: true });
    expect(writes()).toBe(before);
    expect(cf.mailed).toEqual([]);
  });

  test("a failure half way leaves the old version serving", async () => {
    await staged(second, "2");
    cf.fail.on = (r) => r.url === `${ORIGIN}/ar/contact/`;
    const r = await goLiveSite(input(second, "2"));
    cf.fail.on = undefined;
    expect(r).toMatchObject({ ok: false, code: "rolled-back" });
    expect(await read("/en/")).toContain("First words");
    expect(box.state.live!.stamp).toBe("1");
  });

  test("a second version, then one step back", async () => {
    expect(await goLiveSite(input(second, "2")))
      .toMatchObject({ ok: true });
    expect(await read("/en/")).toContain("Second words");
    const back = await rollbackSite({ options, job: second.job,
      host: input(second, "2").host, state: box.state,
      save: (s) => { box.state = s; } });
    expect(back).toMatchObject({ ok: true });
    expect(await read("/en/")).toContain("First words");
    expect(box.state.rolledBack).toBe("2");
  });

  test("no answer and no state holds a token", () => {
    const seen = JSON.stringify([box.state, cf.calls]);
    expect(seen).not.toContain(KEY);
    expect(seen).not.toContain(STAGING_ENV.MARKETING_SITE_STAGING_TOKEN);
  });
});
