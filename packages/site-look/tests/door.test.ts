import { afterEach, describe, expect, it } from "vitest";
import { startDoor, type Door } from "../src/proxy";
import {
  connectThrough, getThrough, judge, outer, pair, target, type Target,
} from "./door-kit";

const open: { close(): Promise<void> }[] = [];
afterEach(async () => {
  for (const x of open.splice(0)) await x.close();
});
const track = <T extends { close(): Promise<void> }>(x: T): T => {
  open.push(x); return x;
};
const pairs = async () => {
  const p = await pair();
  track(p.open); track(p.shut);
  return p;
};

describe("the door refuses what the contract refuses", () => {
  it("does not connect to a private address given as an address",
    async () => {
      const { shut } = await pairs();
      const why: string[] = [];
      const d = track(await startDoor({ isPrivate: judge,
        refused: (_h, w) => why.push(w) }));
      const r = await connectThrough(d.address, `127.0.0.1:${shut.port}`);
      expect(r.status).toMatch(/403/);
      expect(shut.connections).toBe(0);
      expect(why[0]).toMatch(/private or local/);
    });
  it("does not connect to a name that resolves to a private address",
    async () => {
      const { shut } = await pairs();
      const d = track(await startDoor({ isPrivate: judge,
        resolve: async () => ["127.0.0.1"] }));
      const r = await connectThrough(d.address,
        `site.example.com:${shut.port}`);
      expect(r.status).toMatch(/403/);
      expect(shut.connections).toBe(0);
    });
  it("does not connect when one of the answers is private", async () => {
    const { open: pub, shut } = await pairs();
    const d = track(await startDoor({ isPrivate: judge,
      resolve: async () => ["127.0.0.2", "127.0.0.1"] }));
    const r = await connectThrough(d.address,
      `site.example.com:${pub.port}`);
    expect(r.status).toMatch(/403/);
    expect(pub.connections + shut.connections).toBe(0);
  });
  it("does not connect to a local name, nor one that does not resolve",
    async () => {
      const { shut } = await pairs();
      const d = track(await startDoor({ isPrivate: judge,
        resolve: async (h) => { throw new Error(h); } }));
      for (const h of ["localhost", "printer.local", "intranet"]) {
        const r = await connectThrough(d.address, `${h}:${shut.port}`);
        expect(r.status).toMatch(/403/);
      }
      const gone = await connectThrough(d.address,
        `nowhere.example.com:${shut.port}`);
      expect(gone.status).toMatch(/403/);
      expect(shut.connections).toBe(0);
    });
  it("refuses a plain request to a private address too", async () => {
    const { shut } = await pairs();
    const d = track(await startDoor({ isPrivate: judge,
      resolve: async () => ["127.0.0.1"] }));
    const r = await getThrough(d.address,
      `http://site.example.com:${shut.port}/`);
    expect(r.status).toBe(403);
    expect(shut.connections).toBe(0);
  });
});

describe("the door connects to the address it judged", () => {
  it("resolves the name once and connects to that answer", async () => {
    const { open: pub, shut } = await pairs();
    const answers = [["127.0.0.2"], ["127.0.0.1"], ["127.0.0.1"]];
    let calls = 0;
    const d = track(await startDoor({ isPrivate: judge,
      resolve: async () => answers[calls++] ?? ["127.0.0.1"] }));
    const r = await getThrough(d.address,
      `http://site.example.com:${pub.port}/`);
    expect(r).toEqual({ status: 200, body: "hello" });
    expect(calls).toBe(1);
    expect(pub.hosts).toEqual([`site.example.com:${pub.port}`]);
    expect(shut.connections).toBe(0);
  });
  it("judges a second request afresh, so a name that changes is "
    + "refused", async () => {
    const { open: pub, shut } = await pairs();
    const answers = [["127.0.0.2"], ["127.0.0.1"]];
    let calls = 0;
    const d = track(await startDoor({ isPrivate: judge,
      resolve: async () => answers[calls++] ?? ["127.0.0.1"] }));
    const a = `http://site.example.com:${pub.port}/`;
    expect((await getThrough(d.address, a)).status).toBe(200);
    expect((await getThrough(d.address, a)).status).toBe(403);
    expect(shut.connections).toBe(0);
  });
  it("tunnels to the judged address", async () => {
    const { open: pub } = await pairs();
    const d = track(await startDoor({ isPrivate: judge,
      resolve: async () => ["127.0.0.2"] }));
    const r = await connectThrough(d.address,
      `site.example.com:${pub.port}`);
    expect(r.status).toMatch(/200/);
    r.socket.destroy();
    await new Promise((ok) => setTimeout(ok, 50));
    expect(pub.connections).toBe(1);
  });
});

describe("after a stop nothing leaves", () => {
  it("closes what is open and refuses what comes", async () => {
    const { open: pub } = await pairs();
    const d: Door = track(await startDoor({ isPrivate: judge,
      resolve: async () => ["127.0.0.2"] }));
    const live = await connectThrough(d.address,
      `site.example.com:${pub.port}`);
    expect(live.status).toMatch(/200/);
    const closed = new Promise<void>((ok) => live.socket.on("close",
      () => ok()));
    const before = pub.connections;
    d.stop();
    await closed;
    const later = await connectThrough(d.address,
      `site.example.com:${pub.port}`);
    expect(["error", "closed"].some((s) => later.status === s)
      || /403/.test(later.status)).toBe(true);
    const plain = await getThrough(d.address,
      `http://site.example.com:${pub.port}/`);
    expect(plain.status === 403 || plain.status === 0).toBe(true);
    expect(pub.connections).toBe(before);
  });
});

describe("with an outer proxy", () => {
  it("chains to it, and says the outer one resolved the names",
    async () => {
      const t: Target = track(await target("127.0.0.1"));
      const o = track(await outer());
      const d = track(await startDoor({ allowLocal: true,
        upstream: o.url }));
      expect(d.outer).toBe(true);
      const r = await getThrough(d.address,
        `http://127.0.0.1:${t.port}/`);
      expect(r.status).toBe(200);
      expect(o.asked).toEqual([`http://127.0.0.1:${t.port}/`]);
      const c = await connectThrough(d.address, `127.0.0.1:${t.port}`);
      expect(c.status).toMatch(/200/);
      c.socket.destroy();
      expect(o.asked).toContain(`CONNECT 127.0.0.1:${t.port}`);
    });
  it("still refuses a private address or a local name by its words, "
    + "before the outer one is asked", async () => {
    const o = track(await outer());
    const d = track(await startDoor({ upstream: o.url }));
    for (const h of ["127.0.0.1:80", "10.0.0.5:443", "localhost:80",
      "169.254.169.254:80", "db.internal:443"]) {
      expect((await connectThrough(d.address, h)).status).toMatch(/403/);
    }
    expect((await getThrough(d.address, "http://10.1.2.3/")).status)
      .toBe(403);
    expect(o.asked).toEqual([]);
  });
  it("has no outer one without it", async () => {
    const d = track(await startDoor({}));
    expect(d.outer).toBe(false);
  });
});
