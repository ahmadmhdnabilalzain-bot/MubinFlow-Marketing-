import { describe, expect, it } from "vitest";
import { makePeers, makeSender, ease } from "./peers";
import { newId, readMessage, roomOf } from "./protocol";
import { offReason } from "./mount";

const env = { reducedMotion: false, coarsePointer: false, saveData: false,
  webgl: true, lowMemory: false, width: 1440, dpr: 1 };
const nav = (o: object) => o as Navigator;

describe("protocol", () => {
  it("reads a move and drops every extra field", () => {
    const m = readMessage(JSON.stringify({ id: "abcd1234ef", x: 0.5,
      y: 0.25, name: "Sara", ua: "x" }));
    expect(m).toEqual({ id: "abcd1234ef", x: 0.5, y: 0.25 });
  });
  it("clamps to the box and rounds", () => {
    expect(readMessage('{"id":"abcd1234ef","x":2,"y":-1}'))
      .toEqual({ id: "abcd1234ef", x: 1, y: 0 });
    expect(readMessage('{"id":"abcd1234ef","x":0.123456,"y":0}'))
      .toEqual({ id: "abcd1234ef", x: 0.123, y: 0 });
  });
  it("refuses a bad id, a non-number, junk and a long text", () => {
    const long = `{"id":"abcd1234ef","pad":"${"z".repeat(200)}"}`;
    for (const t of ['{"id":"A","x":0,"y":0}',
      '{"id":"abcd1234ef","x":"1","y":0}', "nope", "null", long]) {
      expect(readMessage(t)).toBeNull();
    }
  });
  it("reads a goodbye", () => {
    expect(readMessage('{"id":"abcd1234ef","gone":true}'))
      .toEqual({ id: "abcd1234ef", gone: true });
  });
  it("makes a fresh id that passes its own check", () => {
    const a = newId(), b = newId();
    expect(a).not.toBe(b);
    expect(readMessage(JSON.stringify({ id: a, x: 0, y: 0 }))).not.toBeNull();
  });
  it("keeps no query or fragment in a room", () => {
    expect(roomOf("/Contact-Us/")).toBe("/contact-us/");
    expect(roomOf("/a b?x=1")).toBe("/a-b-x-1");
    expect(roomOf("")).toBe("/");
  });
});

describe("peers", () => {
  it("ignores its own id and forgets a peer that said goodbye", () => {
    const p = makePeers("me000000me");
    p.apply({ id: "me000000me", x: 0, y: 0 }, 0);
    expect(p.size()).toBe(0);
    p.apply({ id: "you00000you", x: 0.5, y: 0.5 }, 0);
    expect(p.size()).toBe(1);
    p.apply({ id: "you00000you", gone: true }, 1);
    expect(p.size()).toBe(0);
  });
  it("drops a silent peer after the time to live", () => {
    const p = makePeers("me000000me", 8, 1000);
    p.apply({ id: "you00000you", x: 0, y: 0 }, 0);
    expect(p.step(900, 16).size).toBe(1);
    expect(p.step(1100, 16).size).toBe(0);
  });
  it("keeps only the newest peers past the cap", () => {
    const p = makePeers("me000000me", 2);
    ["aaaaaaaa", "bbbbbbbb", "cccccccc"].forEach((id, i) =>
      p.apply({ id, x: 0, y: 0 }, i));
    const ids = [...p.step(3, 0).keys()];
    expect(ids).toEqual(["bbbbbbbb", "cccccccc"]);
  });
  it("glides: each step covers a share of the gap, never all of it", () => {
    const p = makePeers("me000000me");
    p.apply({ id: "you00000you", x: 0, y: 0 }, 0);
    p.apply({ id: "you00000you", x: 1, y: 1 }, 0);
    const a = p.step(10, 16).get("you00000you")!.x;
    const b = p.step(20, 16).get("you00000you")!.x;
    expect(a).toBeGreaterThan(0); expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(1);
    expect(ease(16)).toBeCloseTo(1 - Math.exp(-16 / 90), 6);
  });
  it("sends at most one move per gap and none for a tiny drift", () => {
    const s = makeSender("me000000me", 50, 0.01);
    expect(s.send(0.5, 0.5, 0)).not.toBeNull();
    expect(s.send(0.9, 0.9, 10)).toBeNull();
    expect(s.send(0.5001, 0.5, 100)).toBeNull();
    expect(s.send(0.6, 0.5, 120)).not.toBeNull();
  });
  it("keeps the place a fast move comes to rest and sends it later", () => {
    const s = makeSender("me000000me", 50, 0.01);
    s.send(0.1, 0.1, 0);
    expect(s.send(0.8, 0.8, 5)).toBeNull();
    expect(s.pending()).toBe(true);
    expect(s.flush(20)).toBeNull();
    expect(s.flush(60)).toEqual({ id: "me000000me", x: 0.8, y: 0.8 });
    expect(s.pending()).toBe(false);
    expect(s.flush(200)).toBeNull();
  });
});

describe("off", () => {
  it("is on for a mouse visitor who sent no signal", () => {
    expect(offReason(env, nav({ doNotTrack: null }))).toBe("");
  });
  it("is off for reduced motion, touch, a data saver and a privacy signal",
    () => {
      expect(offReason({ ...env, reducedMotion: true }, nav({})))
        .toBe("reduced motion");
      expect(offReason({ ...env, coarsePointer: true }, nav({})))
        .toBe("touch screen");
      expect(offReason({ ...env, saveData: true }, nav({})))
        .toBe("data saver");
      expect(offReason(env, nav({ doNotTrack: "1" })))
        .toBe("privacy signal");
      expect(offReason(env, nav({ globalPrivacyControl: true })))
        .toBe("privacy signal");
    });
});
