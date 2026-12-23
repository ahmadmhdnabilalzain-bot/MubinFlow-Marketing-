// Hosts that behave as real ones do: answers cut or cached, names that
// ignore capitals, a client at work while we switch.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import type { Http } from "../src/http";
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

describe("an answer cut short", () => {
  it("at any call never costs them a byte", async () => {
    let calls = 0;
    await publish(order()(host, async (r) => (calls++, host.http(r))),
      release("one"));
    for (let at = 1; at <= calls; at++) {
      host.reset();
      const was = theirs(host), open = order();
      let n = 0;
      const http: Http = async (r) => {
        const res = await host.http(r);
        return ++n === at ? { ...res, body: res.body.subarray(0,
          Math.floor(res.body.length / 2)) } : res;
      };
      await publish(open(host, http), release("one"));
      expect(theirs(host), `call ${at}`).toBe(was);
      await wayBack(open(host));
      expect(theirs(host), `call ${at}`).toBe(was);
    }
  }, 120_000);
});

describe("a client at work while we switch", () => {
  it("keeps a rule added just before the write", async () => {
    const open = order();
    const i = open(host);
    let added = false;
    // they save their file between our plan and our write
    const busy = { ...i, copies: { get: i.copies.get,
      put: async (k: string, f: Parameters<typeof i.copies.put>[1]) => {
        await i.copies.put(k, f);
        if (!added && k.endsWith("-write")) {
          added = true;
          host.put(HTACCESS, Buffer.from(`${rules()}# saved meanwhile\n`));
        }
      } } };
    expect(await publish(busy, release("one")))
      .toMatchObject({ code: "live" });
    expect(rules()).toContain("# saved meanwhile");
  });
});

describe("what the host shows is not what we wrote", () => {
  it("a cached old page: the block comes out again", async () => {
    const was = theirs(host);
    host.state.stale = false;
    const open = order();
    const r = await publish(open(host, async (q) => {
      const res = await host.http(q);
      return q.url.includes("/?mf=") ? { ...res,
        body: new TextEncoder().encode("yesterday") } : res;
    }), release("one"));
    expect(r).toMatchObject({ code: "put-back" });
    expect(theirs(host)).toBe(was);
    expect(rules()).not.toContain("MubinFlow");
  });
  it("capitals treated as equal: their other spelling is one file",
    async () => {
      host.reset(null);
      host.state.caseless = true;
      host.put(`${ROOT}/.HTaccess`, Buffer.from("# theirs\n"));
      await publish(order()(host), release("one"));
      const all = [...host.disk.keys()].filter((p) => p.toLowerCase()
        === HTACCESS.toLowerCase());
      expect(all).toHaveLength(1);
      expect(host.disk.get(all[0]!)!.toString()).toContain("# theirs");
    });
  it("a folder of ours that now holds something else stays", async () => {
    const open = order();
    await publish(open(host), release("one"));
    const first = /mf-[a-z0-9]{16}/.exec(rules())![0];
    host.put(`${ROOT}/${first}/mf-marker.txt`, Buffer.from("not ours"));
    host.put(`${ROOT}/${first}/keep.txt`, Buffer.from("theirs now"));
    await publish(open(host), release("two"));
    await publish(open(host), release("three"));
    expect(host.disk.has(`${ROOT}/${first}/keep.txt`)).toBe(true);
  });
});

describe("a write of their file breaks off and the process with it", () => {
  it.each([["publish", publish], ["way back", undefined]] as const)(
    "%s: the next run puts their file right", async (op) => {
      const was = theirs(host), open = order();
      if (op === "way back") await publish(open(host), release("one"));
      host.state.cut = { path: HTACCESS, bytes: 40 };
      let dead = false;
      const http: Http = async (r) => {
        if (dead) throw new Error("stopped");
        const res = await host.http(r);
        if (host.state.cut === undefined) {
          dead = true;
          throw new Error("stopped");
        }
        return res;
      };
      const i = open(host, http);
      const saved = i.save;
      const stopped = { ...i, save: () => { if (!dead) saved(); } };
      await (op === "way back" ? wayBack(stopped)
        : publish(stopped, release("one")));
      expect(rules().length).toBe(40);
      const next = await publish(open(host), release("one"));
      expect(next).toMatchObject({ code: expect.stringMatching(
        /live|already/) });
      expect(theirs(host)).toBe(was);
      expect(await host.on("/")).toContain("<title>one</title>");
    });
});
