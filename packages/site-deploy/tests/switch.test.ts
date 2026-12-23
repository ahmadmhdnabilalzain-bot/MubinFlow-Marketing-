// A site goes live on a client's own host by one switch, and every byte
// of theirs that is not our block stays as they left it.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { ROOT } from "./fake-cpanel";
import {
  clientHost, HTACCESS, order, publish, release, theirs, wayBack,
  type Host,
} from "./switch-kit";

let host: Host;
beforeAll(async () => { host = await clientHost(); });
afterAll(() => host.close());
beforeEach(() => host.reset());
const rules = () => host.disk.get(HTACCESS)!.toString();

describe("publish by one switch", () => {
  it("fills a folder of its own, then writes one block", async () => {
    const was = theirs(host);
    const open = order();
    const r = await publish(open(host), release("one"));
    expect(r, JSON.stringify(r)).toMatchObject({ code: "live" });
    expect(theirs(host)).toBe(was);
    expect(rules().startsWith("# BEGIN MubinFlow mf-")).toBe(true);
    expect(await host.on("/")).toContain("<title>one</title>");
    expect(await host.on("/en/")).toContain("one en/");
    expect(await host.on("/img/logo.png")).toBe("200 PNG one");
    // what is not ours goes on to what they have
    expect(await host.on("/about.html")).toBe("200 THEIR about");
    expect(await publish(open(host), release("one")))
      .toMatchObject({ code: "already" });
  });
  it("takes the block out and leaves what they changed since", async () => {
    const open = order();
    await publish(open(host), release("one"));
    host.put(HTACCESS, Buffer.from(`${rules()}# added later\n`));
    expect(await wayBack(open(host))).toMatchObject({ code: "put-back" });
    expect(rules()).toContain("# added later");
    expect(rules()).not.toContain("MubinFlow");
    expect(await host.on("/")).toBe("200 THEIR front page");
  });
  it("names the release before, and keeps the last two", async () => {
    const open = order();
    for (const w of ["one", "two", "three"]) {
      expect(await publish(open(host), release(w)))
        .toMatchObject({ code: "live" });
    }
    const folders = [...host.dirs].filter((d) => /\/mf-[a-z0-9]{16}$/
      .test(d));
    expect(folders).toHaveLength(2);
    expect(await wayBack(open(host))).toMatchObject({ code: "put-back" });
    expect(await host.on("/")).toContain("<title>two</title>");
  });
  it("leaves no file of ours where they had no .htaccess", async () => {
    host.reset(null);
    const open = order();
    await publish(open(host), release("one"));
    await wayBack(open(host));
    expect(host.disk.has(HTACCESS)).toBe(false);
  });
});

describe("what stops before anything of theirs is written", () => {
  const stops = async (spoil: () => void, words: RegExp) => {
    spoil();
    const was = theirs(host);
    const r = await publish(order()(host), release("one"));
    expect(r).toMatchObject({ code: "nothing-changed",
      why: expect.stringMatching(words) });
    expect(theirs(host)).toBe(was);
    expect(rules()).not.toContain("MubinFlow");
  };
  it("a host that does not follow rewrite rules", () =>
    stops(() => { host.state.rewrites = false; }, /rewrite rules/));
  it("a host that changes pictures", () =>
    stops(() => { host.state.mangle = true; }, /img\/logo\.png/));
  it("a full disk", () =>
    stops(() => { host.state.full = true; }, /did not save/));
  it("a host that is down: nothing was written, and it says so",
    async () => {
      host.state.down = true;
      expect(await publish(order()(host), release("one")))
        .toMatchObject({ code: "nothing-changed", host: "host-error" });
    });
});

describe("a write that breaks off", () => {
  it("of their .htaccess is put right from what was kept", async () => {
    const was = theirs(host);
    const open = order();
    host.state.cut = { path: HTACCESS, bytes: 40 };
    const r = await publish(open(host), release("one"));
    expect(r.code).toBe("nothing-changed");
    expect(theirs(host)).toBe(was);
    expect(rules()).not.toContain("MubinFlow");
  });
  it("of a file of ours is done again in the same folder", async () => {
    const open = order();
    host.state.failAfter = 3;
    expect((await publish(open(host), release("one"))).code)
      .toBe("nothing-changed");
    host.state.failAfter = Infinity;
    expect((await publish(open(host), release("one"))).code).toBe("live");
    expect([...host.dirs].filter((d) => /\/mf-[a-z0-9]{16}$/.test(d)))
      .toHaveLength(1);
  });
});
