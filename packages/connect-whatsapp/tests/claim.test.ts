// Each recipient is claimed in the ledger before the message goes, and
// a repeat never drops a person that no run has a record of.
import { describe, expect, it } from "vitest";
import { memoryLedger } from "../src";
import type { Http } from "../src";
import {
  CLIENT, healthy, input, json, person, rig, scripted, sends,
} from "./kit";

const P = ["+971500000001", "+971500000002"];
const two = () => input({ recipients: P.map((p) => person(p)) });

/** Holds the first message until `go`, then Meta refuses it. */
function held() {
  const s = scripted(...healthy);
  let go!: () => void, seen!: () => void, first = true;
  const gate = new Promise<void>((r) => { go = r; });
  const waiting = new Promise<void>((r) => { seen = r; });
  const http: Http = async (r) => {
    if (first && r.method === "POST") {
      first = false; seen(); await gate;
      return json(429, { error: { code: 130429, message: "slow" } });
    }
    return s.http(r);
  };
  return { http, go, waiting };
}

describe("two runs sharing one ledger", () => {
  it("do not lose a person the first run then lets go", async () => {
    const ledger = memoryLedger(), h = held();
    const one = await rig(healthy, { ledger, http: h.http });
    const other = await rig(healthy, { ledger });
    const a = one.wa.send(one.cap, CLIENT, two());
    await h.waiting;
    const b: any = await other.wa.send(other.cap, CLIENT, two());
    expect(b.unknown).toEqual([{ phone: P[0] }]);
    h.go();
    await a;
    const last: any = await other.wa.send(other.cap, CLIENT, two());
    expect(last.sent.map((x: any) => x.phone).sort()).toEqual(P);
    expect(sends(other.seen)).toHaveLength(2);
  });
});

describe("an answer Meta never gave", () => {
  it("is final: the repeat replays it and sends nothing", async () => {
    const lost = (r: any) => r.method === "POST"
      ? json(503, { error: { message: "down" } }) : undefined;
    const r = await rig([healthy[0]!, lost, healthy[2]!]);
    await r.wa.send(r.cap, CLIENT, two());
    const b: any = await r.wa.send(r.cap, CLIENT, two());
    expect(b.replayed).toBe(true);
    expect(b.unknown).toHaveLength(2);
    expect(sends(r.seen)).toHaveLength(2);
  });
});
