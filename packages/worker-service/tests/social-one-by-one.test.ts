// LEDGER 4wr: in the owner's social test order pieces are made one at a
// time; the next is not made until the owner approves or comments, and
// the comments feed it. Nothing is approved by silence.
import { describe, expect, it, vi } from "vitest";
import { openSocialOrder } from "../src/social-order-store";
import { memoryRecords } from "../src/records";
import {
  MIX1, monthPieces, monthRig, planPieces,
} from "./social-month-kit";

function rig(order?: string) {
  const r = monthRig({ mix: MIX1, ...(order ? { order } : {}) });
  r.facts.oneByOne = true;
  r.facts.count = 3;
  const asked: string[][] = [];
  r.ports.makeNext = async (_c, _o, n, _at, comments) => {
    asked.push(comments);
    return { ok: true, piece: monthPieces(MIX1)[n]! };
  };
  const pieces = async () => (await r.state())!.pieces;
  const say = (piece: string, text?: string) => r.acts.push({ piece,
    id: `a${r.acts.length}-${piece}-${text ?? "ok"}`, at: r.now(),
    ...(text ? { kind: "comment", text } : { kind: "approve" }) });
  return { ...r, asked, pieces, say };
}

describe("one piece at a time", () => {
  it("makes one, shows it, and waits, however long", async () => {
    const r = rig();
    await r.tick();
    r.hours(100);
    await r.tick();
    expect((await r.pieces()).map((p) => p.status)).toEqual(["waiting"]);
    expect(r.asked).toHaveLength(1);
    expect(r.calls.make).toBe(0);
  });
  it("makes the next on approval or comment, comments fed", async () => {
    const r = rig();
    await r.tick();
    r.say("p1", "warmer light");
    await r.tick();
    expect(r.asked[1]).toEqual(["warmer light"]);
    r.say("p2");
    await r.tick();
    expect(await r.pieces()).toHaveLength(3);
  });
  it("delivers only when every piece is made and approved", async () => {
    const r = rig();
    await r.tick();
    r.say("p1");
    await r.tick();
    expect((await r.state())!.delivered).toBeUndefined();
    r.say("p2");
    await r.tick();
    r.say("p3");
    await r.tick();
    expect((await r.state())!.delivered).toBe(true);
  });
  it("never makes the set in bulk without a one-piece maker", async () => {
    const r = rig();
    delete r.ports.makeNext;
    await r.tick();
    expect(r.calls.make).toBe(0);
    expect(await r.pieces()).toHaveLength(0);
  });
  it("is set when the order is opened", async () => {
    const records = memoryRecords();
    const f = await openSocialOrder(records, { client: "c", order: "o",
      business: "b", count: 12, regulated: false, oneByOne: true });
    expect(f.oneByOne).toBe(true);
  });
});

/** A one-at-a-time order whose first piece is a video (planPieces of
 * MIX1: index 8 is the first video). */
describe("our own order", () => {
  const run = async (order: string, flag: boolean) => {
    const r = rig(order);
    r.facts.paid = false;
    if (flag) r.facts.ownOrder = true;
    await r.tick();
    return r.asked.length;
  };
  it("is made with no payment when it is on the owner's list", async () => {
    expect(await run("mubinflow-social-1", true)).toBe(1);
  });
  it("planted: the flag alone pays for nothing", async () => {
    expect(await run("o1", true)).toBe(0);
    expect(await run("mubinflow-ae-site", true)).toBe(0);
    expect(await run("mubinflow-social-1", false)).toBe(0);
  });
});

function videoRig() {
  const r = monthRig({ mix: MIX1, plan: true });
  r.facts.oneByOne = true;
  r.facts.count = 1;
  r.ports.makeNext = async () => ({ ok: true,
    piece: { ...planPieces(MIX1)[8]!, id: "p1" } });
  const piece = async () => (await r.state())!.pieces[0]!;
  const act = (kind: "script-approve" | "script-edit" | "comment"
    | "approve", text?: string) => r.acts.push({ piece: "p1", kind,
    id: `v${r.acts.length}`, at: r.now(),
    ...(text ? { text } : {}) } as never);
  return { ...r, piece, act };
}

describe("one piece at a time, a video", () => {
  it("shows the script and makes no video, however long", async () => {
    const r = videoRig();
    await r.tick();
    r.hours(500);
    await r.tick();
    expect(r.calls.video).toEqual([]);
    expect((await r.piece()).scripting?.status).toBe("open");
    const told = await r.msgs();
    expect(told.some((m) => m.key.endsWith("p1/script-ready"))).toBe(true);
  });
  it("makes the video once the owner approves the script", async () => {
    const r = videoRig();
    await r.tick();
    r.act("script-approve");
    await r.tick();
    expect(r.calls.video).toEqual(["p1"]);
    expect((await r.piece()).status).toBe("waiting");
    r.act("approve");
    await r.tick();
    expect((await r.state())!.delivered).toBe(true);
  });
  it("keeps a commented script open with the new words", async () => {
    const r = videoRig();
    await r.tick();
    r.act("comment", "calmer, and name us");
    await r.tick();
    expect(r.calls.video).toEqual([]);
    expect(r.calls.checked).toEqual(["p1:calmer, and name us"]);
    expect((await r.piece()).scripting?.status).toBe("open");
    r.act("script-approve");
    await r.tick();
    expect(r.calls.video).toEqual(["p1"]);
  });
});

describe("a video whose maker keeps failing", () => {
  it("is held on our side: the next piece is made meanwhile", async () => {
    const r = videoRig();
    r.facts.count = 2;
    r.ports.makeNext = async (_c, _o, n) => ({ ok: true,
      piece: { ...planPieces(MIX1)[n ? 0 : 8]!, id: `p${n + 1}` } });
    r.ports.makeVideo = async () => { throw new Error("no render"); };
    await r.tick();
    r.act("script-approve");
    for (let i = 0; i < 4; i++) {
      await r.tick();
      r.hours(2);
    }
    const now = (await r.state())!.pieces;
    expect(now.map((p: { id: string; status: string }) =>
      [p.id, p.status])).toEqual([["p1", "held"], ["p2", "waiting"]]);
  });
});

describe("a comment on a made video (4xa)", () => {
  const made = async (changes: boolean) => {
    const r = videoRig();
    r.ports.revise = async (_c, _o, p) => changes
      ? { ...p, rescript: { en: "new words", ar: "new words" } }
      : { ...p, files: ["p1-warmer.mp4"],
        film: { file: "p1-warmer.mp4" } };
    await r.tick();
    r.act("script-approve");
    await r.tick();
    r.act("comment", "change it");
    await r.tick();
    return r;
  };
  it("asks for the script again when the words change", async () => {
    const r = await made(true);
    const p = await r.piece();
    expect(p.scripting).toMatchObject({ status: "open",
      text: { en: "new words" } });
    expect(r.calls.video).toEqual(["p1"]);
    await r.tick();
    expect(r.calls.video).toEqual(["p1"]);
    r.act("script-approve");
    await r.tick();
    expect(r.calls.video).toEqual(["p1", "p1"]);
    expect(r.calls.videoScripts["p1"]).toBe("new words");
    expect((await r.piece()).status).toBe("waiting");
    const keys = (await r.msgs()).map((m) => m.key);
    expect(keys.some((k) => k.endsWith("p1/revised/first"))).toBe(true);
  });
  it("shows the new render at once for a colour change", async () => {
    const p = await (await made(false)).piece();
    expect(p.files).toEqual(["p1-warmer.mp4"]);
    expect(p.status).toBe("waiting");
    expect(p.scripting?.status).toBe("approved");
  });
});

describe("a change that cannot be made", () => {
  it("keeps the comment, says so, and tries again ever more slowly",
    async () => {
    const r = rig();
    let tries = 0;
    r.ports.revise = async () => {
      tries += 1;
      throw new Error("no real picture was made");
    };
    await r.tick();
    r.say("p1", "another view");
    for (let i = 0; i < 8; i++) {
      await r.tick();
      r.hours(24);
    }
    expect((await r.pieces())[0]).toMatchObject({ status: "revising",
      request: "another view" });
    // three tries, then one each after 1 hour, 4 hours and a day; from
    // there it spends nothing more until the code or the client's answer
    // has changed (4qp: it waits for nobody)
    expect(tries).toBe(6);
    expect((await r.msgs()).some((m) => m.key.includes("delay/"))).toBe(
      true);
    for (let i = 0; i < 14; i++) {
      await r.tick();
      r.hours(24);
    }
    expect(tries).toBe(6);
    vi.stubEnv("MARKETING_VERSION", "v2");
    for (let i = 0; i < 8; i++) {
      await r.tick();
      r.hours(24);
    }
    vi.unstubAllEnvs();
    expect(tries).toBe(7);
  });
});
