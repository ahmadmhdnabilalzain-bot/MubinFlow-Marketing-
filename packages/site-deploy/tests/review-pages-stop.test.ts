// Cloudflare Pages: a launch stopped more than once never takes its own
// unread release for the one to go back to.
import { expect, test } from "vitest";
import type { Http } from "../src/http";
import { goLiveSite, stageSite, type LiveInput, type Site }
  from "../src/launch";
import type { LaunchState } from "../src/launch/state";
import { fakeCloudflare } from "./fake-cloudflare";
import { approvalOf, build, STAGING_ENV, store, tools }
  from "./launch-site";
import { CLIENT, opts, OWN } from "./kit";

test("stopped after the deploy, then before the next one", async () => {
  const cf = fakeCloudflare(), kit = tools(), box = store();
  const host = { client: CLIENT, ref: "secret:site-host:abcd1234",
    accountId: "theirs" };
  const input = (site: Site, stamp: string, http: Http,
    state: LaunchState = box.state,
    save = (s: LaunchState) => { box.state = structuredClone(s); }):
    LiveInput => ({ own: OWN, site, stamp, tools: kit,
    options: opts(http), host,
    domain: "demo.example", registrar: "Demo Names",
    inbox: "inbox@demo.example", mailSending: true,
    approved: approvalOf(site), gates: "g",
    state: structuredClone(state), save });
  const staged = async (site: Site, stamp: string) => {
    const r = await stageSite({ http: cf.http, site, stamp, tools: kit,
      env: STAGING_ENV });
    if (!r.ok) throw new Error(r.message);
    box.state.staging = r.staged;
  };
  const shows = async () => Buffer.from((await cf.http({ method: "GET",
    url: "https://www.demo.example/en/", headers: {} })).body).toString();
  cf.dns.add("www.demo.example");
  const first = build();
  await staged(first, "1");
  await goLiveSite(input(first, "1", cf.http));
  await goLiveSite(input(first, "1", cf.http));
  await cf.tick();
  expect(await goLiveSite(input(first, "1", cf.http)))
    .toMatchObject({ ok: true });
  const two = build("Second words");
  await staged(two, "2");
  const deploys = (url: string, method: string) =>
    method === "POST" && url.endsWith("/mf-mf-demo-1/deployments");
  /** A run that stops at the live deploy, `sent` or not. */
  const stops = async (sent: boolean) => {
    let dead = false;
    const http: Http = async (r) => {
      if (dead) throw new Error("stopped");
      const hit = deploys(r.url, r.method);
      if (hit && !sent) { dead = true; throw new Error("stopped"); }
      const res = await cf.http(r);
      if (hit) { dead = true; throw new Error("stopped"); }
      return res;
    };
    await goLiveSite(input(two, "2", http, box.state, (s) => {
      if (!dead) box.state = structuredClone(s);
    }));
    expect(dead).toBe(true);
  };
  await stops(true);
  await stops(false);
  // the next full run reads an inner page that is at fault
  const faulty: Http = async (r) => {
    const res = await cf.http(r);
    return r.method === "GET" && r.url.endsWith("/en/")
      && Buffer.from(res.body).toString().includes("Second words")
      ? { ...res, status: 500 } : res;
  };
  expect(await goLiveSite(input(two, "2", faulty)))
    .toMatchObject({ ok: false, code: "rolled-back" });
  expect(await shows()).toContain("First words");
});
