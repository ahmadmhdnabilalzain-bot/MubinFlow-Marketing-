// Rules of an order that reads its words first: the record keeps the
// approved words, one piece's fault stops no other, only the words as
// they stand can be approved, and a closed order goes quiet.
import { describe, expect, it } from "vitest";
import { closeSocialOrder } from "../src/social-order-close";
import { recordsPorts, recordTeamRelease } from "../src/social-order-store";
import type { SocialOrderPorts, SocialPiece }
  from "../src/social-order-types";
import { act, piece, rig, stub } from "./social-order-kit";

const words = (id: string, more: Partial<SocialPiece> = {}) => ({
  ...piece(id), script: { en: `Caption (en): old ${id}`, ar: "x" },
  files: [], hashtags: ["#old"], ...more });

function order(more: Partial<SocialOrderPorts> = {}, count = 2) {
  const s = stub({}, { count, wordsFirst: true });
  const seen = { video: [] as string[], delivered: [] as SocialPiece[] };
  Object.assign(s.ports, {
    makeSet: async () => ({ ok: true as const, pieces: Array.from(
      { length: count }, (_x, i) => words(`p${i + 1}`)) }),
    checkScript: async (_c: string, _o: string, p: SocialPiece,
      text: string) => ({ ok: true as const, script: { en: text, ar: text },
      caption: { en: `new ${p.id}`, ar: "جديد" }, hashtags: ["#new"] }),
    makeVideo: async (_c: string, _o: string, p: SocialPiece) => {
      seen.video.push(p.id);
      return { ...p, caption: { en: `drawn ${p.id}`, ar: "ر" },
        hashtags: ["#drawn"], files: [`${p.id}.png`] };
    },
    deliver: async (_c: string, _o: string, ps: SocialPiece[]) => {
      seen.delivered = ps;
      return { ok: true as const, ref: "z", sha256: "a".repeat(64) };
    }, ...more });
  return { s, r: rig(s), seen };
}
const at = async (r: ReturnType<typeof rig>, id: string) =>
  (await r.state()).pieces.find((p: any) => p.id === id);

describe("the record keeps the approved words", () => {
  it("takes caption and hashtags from an edit and from the drawing",
    async () => {
      const { s, r } = order({}, 1);
      await r.tick();
      act(s, { piece: "p1", kind: "comment", text: "warmer" });
      r.hours(1); await r.tick();
      let p = await at(r, "p1");
      expect([p.caption.en, p.hashtags]).toEqual(["new p1", ["#new"]]);
      expect(p.scripting.status).toBe("open");
      act(s, { piece: "p1", kind: "script-approve", edits: 1 } as never);
      r.hours(1); await r.tick();
      p = await at(r, "p1");
      expect([p.caption.en, p.hashtags]).toEqual(["drawn p1", ["#drawn"]]);
    });
});

describe("an approval from an old screen", () => {
  it("approves nothing and says why", async () => {
    const { s, r, seen } = order({}, 1);
    await r.tick();
    act(s, { piece: "p1", kind: "comment", text: "warmer" });
    r.hours(1); await r.tick();
    act(s, { piece: "p1", kind: "script-approve" });
    s.acts[0]!.id = "from-a-page-with-no-version";
    r.hours(1); await r.tick();
    act(s, { piece: "p1", kind: "script-approve", edits: 0 } as never);
    r.hours(1); await r.tick();
    expect((await at(r, "p1")).scripting.status).toBe("open");
    expect(seen.video).toEqual([]);
    expect((await r.keys()).filter((k) => k.startsWith("p1/script-old")))
      .toHaveLength(2);
  });
});

describe("one piece's fault", () => {
  it("stops neither the client's word nor the other pieces", async () => {
    const { s, r, seen } = order({ missing: async (_c, _o, p) =>
      (p.id === "p1" ? ["p1.png"] : []),
    retake: async () => { throw new Error("no held file"); } });
    await r.tick();
    for (const id of ["p1", "p2"]) {
      act(s, { piece: id, kind: "script-approve" });
    }
    r.hours(1); await r.tick();
    r.hours(25); await r.tick();
    act(s, { piece: "p2", kind: "approve" });
    r.hours(1); await r.tick();
    expect(seen.video).toEqual(["p1", "p2"]);
    expect((await at(r, "p2")).status).toBe("approved");
  });

  it("is noticed after the piece was shown, before delivery", async () => {
    let lost = false;
    const { s, r, seen } = order({ missing: async (_c, _o, p) =>
      (lost && p.id === "p1" ? ["p1.png"] : []),
    retake: async (_c, _o, p) => { lost = false; return words(p.id,
      { script: undefined, files: ["p1.png"] }); } });
    await r.tick();
    for (const id of ["p1", "p2"]) {
      act(s, { piece: id, kind: "script-approve" });
      r.hours(1); await r.tick();
    }
    lost = true;
    act(s, { piece: "p2", kind: "approve" });
    r.hours(1); await r.tick();
    expect((await at(r, "p1")).status).toBe("held");
    expect(seen.delivered).toEqual([]);
    r.hours(1); await r.tick();
    expect((await at(r, "p1")).status).toBe("waiting");
  });

  it("keeps the planned day when a held piece comes back", async () => {
    const held = order({ makeSet: async () => ({ ok: true, pieces: [
      words("p1", { script: undefined, blocked: ["a figure"] })] }),
    retake: async (_c, _o, p) => words(p.id, { day: "2027-03-01" }) }, 1);
    await held.r.tick();
    const day = (await at(held.r, "p1")).day;
    held.r.hours(25); await held.r.tick();
    const p = await at(held.r, "p1");
    expect([p.blocked, p.day]).toEqual([undefined, day]);
  });
});

describe("a piece the buyer check holds", () => {
  it("is released by a recorded act of the team", async () => {
    const asked: unknown[] = [];
    const { s, r } = order({ makeSet: async () => ({ ok: true, pieces: [
      words("p1", { script: undefined, blocked: ["the buyer check"] })] }),
    retake: async (_c, _o, p, release) => { asked.push(release);
      return release ? words(p.id) : undefined; } }, 1);
    // the job reads the recorded acts, as it does in the product
    const real = recordsPorts(r.rec, {} as never);
    s.ports.acts = real.acts;
    s.ports.settle = real.settle;
    await r.tick();
    r.hours(25); await r.tick();
    expect((await at(r, "p1")).blocked).toBeTruthy();
    await recordTeamRelease(r.rec, "demo-bakery", "o1", "p1", "reem",
      r.now());
    r.hours(1); await r.tick();
    expect(asked.at(-1)).toBe("reem");
    expect((await at(r, "p1")).blocked).toBeUndefined();
  });
});

describe("returned words that were approved", () => {
  it("are not sent back to the writer", async () => {
    const { s, r } = order({ senior: async () => ({ ok: false,
      reasons: ["too flat"] }) }, 1);
    await r.tick();
    act(s, { piece: "p1", kind: "script-approve" });
    r.hours(1); await r.tick();
    expect(s.calls.repair).toBe(0);
    expect((await at(r, "p1")).check).toBe("returned");
  });
});

describe("a closed order", () => {
  it("is neither approved by silence nor delivered", async () => {
    let close = async () => {};
    const { s, r, seen } = order({ makeVideo: async (_c, _o, p) => {
      await close(); return { ...p, files: ["p1.png"] }; } }, 1);
    close = () => closeSocialOrder(r.rec, "demo-bakery", "o1", r.now());
    await r.tick();
    act(s, { piece: "p1", kind: "script-approve" });
    r.hours(1); await r.tick();
    r.hours(100); await r.tick();
    const p = await at(r, "p1");
    expect(p.status).not.toBe("approved");
    expect(p.shownAt).toBeUndefined();
    expect(seen.delivered).toEqual([]);
  });
});

describe("two ticks at once", () => {
  it("lose no word of the client", async () => {
    let go = () => {};
    const hold = new Promise<void>((done) => { go = done; });
    const { s, r } = order({ makeVideo: async (_c, _o, p) => {
      if (p.id === "p1") await hold;
      return { ...p, files: [`${p.id}.png`] }; } });
    // a real store hands out copies, never the one object
    const get = r.rec.get.bind(r.rec);
    r.rec.get = (async (c: string, k: string) =>
      structuredClone(await get(c, k))) as typeof r.rec.get;
    await r.tick();
    act(s, { piece: "p1", kind: "script-approve" });
    r.hours(1);
    const first = r.tick();
    await new Promise((done) => setTimeout(done, 30));
    // while the first tick draws, the client answers the second piece
    act(s, { piece: "p2", kind: "script-approve" });
    const second = r.tick();
    await new Promise((done) => setTimeout(done, 30));
    // one tick at a time on an order: the other leaves it to the first
    expect(s.acts).toHaveLength(1);
    go();
    await Promise.all([first, second]);
    r.hours(1); await r.tick();
    expect((await at(r, "p2")).scripting.status).toBe("approved");
    expect((await at(r, "p1")).scripting.status).toBe("approved");
  });
});
