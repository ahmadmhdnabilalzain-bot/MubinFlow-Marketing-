// The client's approval covers the files and the contact form's server
// settings: either one changed afterwards is not put up. Stand-in host.
import { describe, expect, test } from "vitest";
import { goLiveSite, rollbackSite, stageSite, type LiveInput, type Site }
  from "../src/launch";
import { fingerprintOf, inboxPrint } from "../src/release";
import { fakeCloudflare } from "./fake-cloudflare";
import { approvalOf, build, STAGING_ENV, store, tools }
  from "./launch-site";
import { CLIENT, KEY, opts, OWN } from "./kit";

const cf = fakeCloudflare();
const kit = tools();
const box = store();
const options = opts(cf.http);
const host = { client: CLIENT, ref: "secret:site-host:abcd1234",
  accountId: "theirs" };
const input = (site: Site, stamp: string,
  over: Partial<LiveInput> = {}): LiveInput => ({ site, stamp, tools: kit,
  own: OWN,
  options, host, domain: "demo.example", registrar: "Demo Names",
  inbox: "inbox@demo.example", mailSending: true,
  approved: approvalOf(site), gates: "build record 1 filed",
  state: box.state, save: (s) => { box.state = s; }, ...over });
async function staged(site: Site, stamp: string) {
  const r = await stageSite({ http: cf.http, site, stamp, tools: kit,
    env: STAGING_ENV });
  if (!r.ok) throw new Error(r.message);
  box.state.staging = r.staged;
}
const liveWorker = () => cf.scripts.get("mf-mf-demo-1-form")!.code;
// the same pages throughout: only the form's settings differ
const first = build();
const changed = build("First words", "bread");

describe("an approval covers the form's settings", () => {
  test("settings changed after approval refuse the launch", async () => {
    cf.dns.add("www.demo.example");
    await staged(first, "1");
    const before = cf.calls.length;
    const r = await goLiveSite(input(changed, "1",
      { approved: approvalOf(first) }));
    expect(r).toMatchObject({ code: "release-missing", next: "client",
      message: expect.stringContaining("approve it again") });
    expect(cf.calls).toHaveLength(before);
  });

  test("an approval of the files alone is refused", async () => {
    const old = { fingerprint: "0".repeat(64), at: "2026-12-01T00:00:00Z" };
    expect(await goLiveSite(input(first, "1", { approved: old })))
      .toMatchObject({ code: "release-missing" });
  });

  test("unchanged settings launch", async () => {
    // the domain is attached, then the hourly job is waited for
    await goLiveSite(input(first, "1"));
    await goLiveSite(input(first, "1"));
    await cf.tick();
    expect(await goLiveSite(input(first, "1"))).toMatchObject({ url:
      "https://www.demo.example" });
  });

  test("a live site's changed settings are not 'already live'",
    async () => {
      expect(await goLiveSite(input(changed, "1",
        { approved: approvalOf(first) })))
        .toMatchObject({ code: "release-missing" });
      expect(liveWorker()).not.toContain("bread");
    });

  test("one step back restores that release's settings", async () => {
    await staged(changed, "2");
    expect(await goLiveSite(input(changed, "2")))
      .toMatchObject({ ok: true, already: false });
    expect(liveWorker()).toContain("bread");
    expect(await rollbackSite({ options, job: first.job, host,
      state: box.state, save: (s) => { box.state = s; } }))
      .toMatchObject({ ok: true });
    expect(liveWorker()).toContain("cakes");
    expect(liveWorker()).not.toContain("bread");
    expect(JSON.stringify(box.state)).not.toContain(KEY);
  });
});

// approved with one inbox named (or none), launched with another
const shownWith = (inbox: string | null) => ({
  fingerprint: fingerprintOf(first.files, first.config, inbox),
  inbox: inboxPrint(inbox), at: new Date().toISOString() });

describe("an approval covers the form's inbox", () => {
  test.each([["changed", "old@demo.example", /changed since/],
    ["unknown then", null, /not known when you approved/]])(
    "an inbox %s asks again, in words without the address",
    async (_n, then, words) => {
      const before = cf.calls.length;
      const r = await goLiveSite(input(first, "1",
        { approved: shownWith(then), inbox: "new@demo.example" }));
      expect(r).toMatchObject({ code: "release-missing", next: "client",
        message: expect.stringMatching(words) });
      expect(JSON.stringify(r)).not.toContain("@");
      expect(cf.calls).toHaveLength(before);
    });

  test("no inbox at approval or at launch waits and says so",
    async () => {
      expect(await goLiveSite(input(first, "1",
        { approved: shownWith(null), inbox: undefined, save: () => {},
          state: { staging: { stamp: "1", url: "u", at: "t", fingerprint:
            fingerprintOf(first.files, first.config) } } })))
        .toMatchObject({ code: "not-connected",
          message: expect.stringContaining("inbox is not set") });
    });

  test("the launch state holds no address", () => {
    expect(JSON.stringify(box.state)).not.toContain("@demo.example");
  });
});
