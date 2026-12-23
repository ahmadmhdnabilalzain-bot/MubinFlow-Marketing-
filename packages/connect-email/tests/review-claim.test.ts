// Each recipient is claimed in the ledger before the request goes: two
// runs never send twice, and a restart skips nobody without a record.
import { describe, expect, it } from "vitest";
import { memoryLedger } from "../src";
import {
  campaign, CLIENT, goodDomain, json, mailgun, person, rig, START,
} from "./kit";
import type { Http } from "../src";

const three = () => campaign({ weeklyCap: 5, recipients:
  [person("amal"), person("bader"), person("chitra")] });
const ids = (xs: any[]) => xs.map((x) => x.id).sort();
const world = () => mailgun({ domain: goodDomain(), lists: {},
  events: [] });

/** Holds the request to `name` until `go`, then answers `answer`. */
function held(name: string, answer?: ReturnType<typeof json>) {
  const m = world();
  let go!: () => void, seen!: () => void;
  const gate = new Promise<void>((r) => { go = r; });
  const waiting = new Promise<void>((r) => { seen = r; });
  const http: Http = async (r) => {
    const body = new TextDecoder().decode(r.body ?? new Uint8Array());
    if (r.method === "POST" && body.includes(`${name}@`)) {
      seen(); await gate;
      if (answer) return answer;
    }
    return m.http(r);
  };
  return { http, go, waiting, posts: m.posts };
}

describe("two runs sharing one ledger", () => {
  it("send to each person once, and a repeat lists all", async () => {
    const ledger = memoryLedger(), h = held("amal");
    const one = await rig({}, { ledger, http: h.http });
    const two = await rig({}, { ledger });
    const c = three();
    const a = one.email.send(one.cap, CLIENT, c);
    await h.waiting;
    const b: any = await two.email.send(two.cap, CLIENT, c);
    expect(b.unknown).toEqual(["amal"]);
    h.go();
    await a;
    expect(h.posts().length + two.posts().length).toBe(3);
    const last: any = await two.email.send(two.cap, CLIENT, c);
    expect(ids(last.sent)).toEqual(["amal", "bader", "chitra"]);
    expect(last.unknown).toEqual([]);
  });

  it("do not lose a person the first run then lets go", async () => {
    const ledger = memoryLedger();
    const h = held("amal", json(429, { message: "slow down" }));
    const one = await rig({}, { ledger, http: h.http });
    const two = await rig({}, { ledger });
    const c = three();
    const a = one.email.send(one.cap, CLIENT, c);
    await h.waiting;
    await two.email.send(two.cap, CLIENT, c);
    h.go();
    expect((await a as any).code).toBe("rate-limited");
    const last: any = await two.email.send(two.cap, CLIENT, c);
    expect(ids(last.sent)).toEqual(["amal", "bader", "chitra"]);
  });
});

describe("after a restart", () => {
  it("a send that stopped mid-request is unknown, not sent again",
    async () => {
      const inner = memoryLedger();
      let dead = false;
      const one = await rig({}, { ledger: { ...inner,
        setStep: async (c, k, n, v) => {
          if (dead) throw new Error("process died");
          dead = true;
          throw new Error("process died");
        } } });
      const c = three();
      await one.email.send(one.cap, CLIENT, c).catch(() => null);
      expect(one.posts()).toHaveLength(1);
      const two = await rig({}, { ledger: inner });
      const b: any = await two.email.send(two.cap, CLIENT, c);
      expect(b.unknown).toEqual(["amal"]);
      expect(ids(b.sent)).toEqual(["bader", "chitra"]);
      expect(two.posts()).toHaveLength(2);
    });

  it("a clock that failed part-way does not end the send", async () => {
    let down = false;
    const ledger = memoryLedger();
    const one = await rig({ post: () => { down = true; return undefined; } },
      { ledger, clock: { now: async () => down ? { ok: false }
        : { ok: true, instant: START } } } as never);
    const c = three();
    expect((await one.email.send(one.cap, CLIENT, c) as any).ok)
      .toBe(false);
    const two = await rig({}, { ledger });
    const b: any = await two.email.send(two.cap, CLIENT, c);
    expect(ids(b.sent)).toEqual(["amal", "bader", "chitra"]);
    expect(one.posts().length + two.posts().length).toBe(3);
  });
});
