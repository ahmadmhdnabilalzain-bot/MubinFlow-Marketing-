// cm-ss-picture-pipe (LEDGER 4vy): the people port keeps one character
// across a set, refuses a real person, the look port runs a named look
// fast on a 540 px frame, and with both ports off an order is exactly
// what it was.
import { describe, expect, it } from "vitest";
import {
  characterOf, makePeopleSet, peoplePrompt, sceneFaults,
} from "../../../tools/lib/social-people.mjs";
import {
  applyLook, lookPort, type PicturePipe,
} from "../src/social-look";
import {
  marketingFromRgba8, marketingPng,
} from "../../image-effects/src/index";
import { rig, stub } from "./social-order-kit";
import type { SocialPiece } from "../src/social-order-types";

const png = (n: number) => new Uint8Array([137, 80, 78, 71, n]);
const SCENES = ["Baker lifts a tray of loaves in a bright Dubai shop",
  "Same baker smiles at the counter beside the pastries",
  "Same baker hands a paper bag across the counter"];

async function three() {
  const c = characterOf({ business: "Kestrel Bakery", order: "o1" });
  if (!c.ok) throw new Error(c.why);
  const calls = { make: 0, edit: 0, refs: [] as number[] };
  const set = await makePeopleSet({ character: c.character, scenes: SCENES,
    make: async () => { calls.make++; return { bytes: png(1) }; },
    edit: async (i) => { calls.edit++; calls.refs.push(i.refs?.length ?? 0);
      return { bytes: png(2) }; } });
  return { set, calls };
}

describe("one character across a set of three", () => {
  it("keeps one character id and edits from the first frame", async () => {
    const { set, calls } = await three();
    if (!set.ok) throw new Error(set.why);
    expect(set.frames).toHaveLength(3);
    expect(new Set(set.frames.map((f) => f.characterId)).size).toBe(1);
    expect(calls).toEqual({ make: 1, edit: 2, refs: [1, 1] });
  });
  it("is the same character again for the same order", () => {
    const a = characterOf({ business: "Kestrel Bakery", order: "o1" });
    const b = characterOf({ business: "Kestrel Bakery", order: "o1" });
    expect(a).toEqual(b);
  });
  it("makes later frames stand-ins when the first is a stand-in",
    async () => {
      const c = characterOf({ business: "x", order: "y" });
      if (!c.ok) throw new Error(c.why);
      const s = await makePeopleSet({ character: c.character,
        scenes: SCENES, make: async () => { throw new Error("no key"); },
        edit: async () => { throw new Error("not called"); } });
      if (!s.ok) throw new Error(s.why);
      expect(s.frames.every((f) => f.standIn)).toBe(true);
    });
});

describe("no real person, face and dress rules", () => {
  it("refuses a named person, a likeness and a photograph", () => {
    expect(sceneFaults("a baker named Sara Khan")).not.toEqual([]);
    expect(sceneFaults("a man who looks like a famous singer"))
      .not.toEqual([]);
    expect(characterOf({ business: "b", person: "Sara Khan" }).ok)
      .toBe(false);
    expect(characterOf({ business: "b", photo: "owner.jpg" }).ok)
      .toBe(false);
  });
  it("refuses children, officials and immodest dress", () => {
    expect(sceneFaults("a girl eats a cake")).not.toEqual([]);
    expect(sceneFaults("a police officer buys bread")).not.toEqual([]);
    expect(sceneFaults("a woman in a bikini")).not.toEqual([]);
  });
  it("refuses an unknown dress and lets a plain scene through", () => {
    expect(characterOf({ business: "b", dress: "swimwear" }).ok)
      .toBe(false);
    expect(sceneFaults("a baker by Dubai Marina")).toEqual([]);
  });
  it("makes nothing when one scene of the set is refused", async () => {
    const c = characterOf({ business: "b", order: "o" });
    if (!c.ok) throw new Error(c.why);
    let made = 0;
    const s = await makePeopleSet({ character: c.character,
      scenes: [SCENES[0]!, "a baker named Sara Khan"],
      make: async () => { made++; return { bytes: png(1) }; },
      edit: async () => { made++; return { bytes: png(1) }; } });
    expect(s.ok).toBe(false);
    expect(made).toBe(0);
  });
  it("tells later frames to keep the person of the reference", () => {
    const c = characterOf({ business: "b", order: "o" });
    if (!c.ok) throw new Error(c.why);
    const p = peoplePrompt({ character: c.character, scene: SCENES[1]!,
      frame: 1 });
    expect(p.ok && p.prompt).toContain("Keep the same person");
  });
});

describe("a look on a 540 px frame", () => {
  const W = 540;
  const px = new Uint8Array(W * W * 4);
  for (let i = 0; i < px.length; i += 4) {
    const x = (i / 4) % W, y = Math.floor(i / 4 / W);
    px[i] = (x * 255) / W; px[i + 1] = (y * 255) / W;
    px[i + 2] = 120; px[i + 3] = 255;
  }
  const src = marketingFromRgba8(W, W, px);
  it("runs in under a second", () => {
    applyLook(src, "halftone-generator");
    // the processor time the look itself takes: a busy machine stretches
    // the clock, not this
    const from = process.cpuUsage();
    const a = applyLook(src, "halftone-generator");
    const used = process.cpuUsage(from);
    expect(a.ok).toBe(true);
    expect((used.user + used.system) / 1000).toBeLessThan(1000);
  });
  it("refuses a look that is not in the set", () => {
    expect(applyLook(src, "no-such-look").ok).toBe(false);
  });
  it("writes the looked picture back and skips a stand-in", async () => {
    const files = new Map<string, Uint8Array>([["a.png", marketingPng(src)],
      ["b.png", marketingPng(src)]]);
    const before = new Map(files);
    const port = lookPort("halftone-generator", {
      read: async (f) => files.get(f)!,
      write: async (f, b) => { files.set(f, b); } }, 270)!;
    const mk = (id: string, standIn: boolean): SocialPiece => ({ id,
      kind: "post", platform: "instagram", day: "2026-12-23",
      caption: { en: "x", ar: "y" }, files: [`${id}.png`], standIn });
    await port([mk("a", false), mk("b", true)]);
    expect(files.get("a.png")).not.toEqual(before.get("a.png"));
    expect(files.get("b.png")).toEqual(before.get("b.png"));
  });
});

describe("the ports are off unless the order carries them", () => {
  const run = async (pipe?: PicturePipe) => {
    const s = stub();
    if (pipe) (s.ports as { pipe?: PicturePipe }).pipe = pipe;
    const r = rig(s);
    await r.tick();
    return { state: await r.state(), keys: await r.keys() };
  };
  it("leaves today's output byte-identical when off", async () => {
    const off = await run();
    const empty = await run({});
    expect(JSON.stringify(empty)).toBe(JSON.stringify(off));
  });
  it("calls each port once, people first, when on", async () => {
    const order: string[] = [];
    const tag = (n: string) => async (p: SocialPiece[]) => {
      order.push(n); return p.map((x) => ({ ...x, files: x.files })); };
    await run({ people: tag("people"), look: tag("look") });
    expect(order).toEqual(["people", "look"]);
  });
});
