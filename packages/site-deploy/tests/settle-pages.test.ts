// Cloudflare Pages: a run stopped after the deploy. The next run takes
// that release back first, even when it is itself blocked.
import { describe, expect, it } from "vitest";
import type { Http } from "../src/http";
import { goLiveSite, settlePages, stageSite, type LiveInput, type Site }
  from "../src/launch";
import type { LaunchState } from "../src/launch/state";
import { fakeCloudflare } from "./fake-cloudflare";
import { approvalOf, build, STAGING_ENV, store, tools }
  from "./launch-site";
import { CLIENT, opts, OWN } from "./kit";

const host = { client: CLIENT, ref: "secret:site-host:abcd1234",
  accountId: "theirs" };
const DEPLOY = "/mf-mf-demo-1/deployments";

/** Version 1 live; version 2's run stops right after its deploy. */
async function world() {
  const cf = fakeCloudflare(), kit = tools(), box = store();
  const input = (site: Site, stamp: string, http: Http,
    save = (s: LaunchState) => { box.state = structuredClone(s); }):
    LiveInput => ({ own: OWN, site, stamp, tools: kit,
    options: opts(http), host,
    domain: "demo.example", registrar: "Demo Names",
    inbox: "inbox@demo.example", mailSending: true,
    approved: approvalOf(site), gates: "g",
    state: structuredClone(box.state), save });
  const staged = async (site: Site, stamp: string) => {
    const r = await stageSite({ http: cf.http, site, stamp, tools: kit,
      env: STAGING_ENV });
    if (!r.ok) throw new Error(r.message);
    box.state.staging = r.staged;
  };
  const shows = async () => Buffer.from((await cf.http({ method: "GET",
    url: "https://www.demo.example/en/", headers: {} })).body).toString();
  cf.dns.add("www.demo.example");
  const one = build();
  await staged(one, "1");
  await goLiveSite(input(one, "1", cf.http));
  await goLiveSite(input(one, "1", cf.http));
  await cf.tick();
  expect(await goLiveSite(input(one, "1", cf.http)))
    .toMatchObject({ ok: true });
  const two = build("Second words");
  await staged(two, "2");
  let dead = false;
  const stopping: Http = async (r) => {
    if (dead) throw new Error("stopped");
    const res = await cf.http(r);
    if (r.method === "POST" && r.url.endsWith(DEPLOY)) {
      dead = true;
      throw new Error("stopped");
    }
    return res;
  };
  await goLiveSite(input(two, "2", stopping, (s) => {
    if (!dead) box.state = structuredClone(s);
  }));
  expect(await shows()).toContain("Second words");
  const settle = (http: Http) => settlePages({ options: opts(http),
    job: two.job, host, state: structuredClone(box.state),
    save: (s) => { box.state = structuredClone(s); } });
  return { cf, box, two, input, shows, settle };
}

describe("cloudflare: stopped after the deploy", () => {
  it("is on record as asked before the deploy", async () => {
    const { box } = await world();
    expect(box.state.asked).toMatchObject({ stamp: "2" });
  });

  it("is taken back even when the next run is blocked", async () => {
    const { cf, box, two, input, shows } = await world();
    const blocked = { ...input(two, "2", cf.http), approved: undefined };
    expect(await goLiveSite(blocked)).toMatchObject({ ok: false,
      code: "release-missing" });
    expect(await shows()).toContain("First words");
    expect(box.state.asked).toBeUndefined();
  });

  it("is the team's after three tries, and waits until then", async () => {
    const { cf, box, settle, shows } = await world();
    const broken: Http = async (r) => r.url.endsWith("/rollback")
      ? { status: 500, headers: {}, body: new Uint8Array() } : cf.http(r);
    for (const next of ["retry", "retry", "triage"]) {
      expect(await settle(broken)).toMatchObject({ ok: false, next });
    }
    expect(box.state.asked).toBeDefined();
    expect(await shows()).toContain("Second words");
    expect(await settle(cf.http)).toMatchObject({ ok: true });
    expect(await shows()).toContain("First words");
  });
});
