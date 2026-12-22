// The campaign direction before anything is designed, and a comment
// answered in the same place (LEDGER 4zh).
import { describe, expect, it } from "vitest";
import { act, rig, stub } from "./social-order-kit";
import type {
  CommentPort, CommentRead, SocialOrderPorts,
} from "../src/social-order-types";

const DIR = { pick: 1, options: ["Ready for payday.", "Fewer late records.",
  "See your month."].map((say) => ({ say, why: "It suits them." })) };

function withDirections() {
  const s = stub();
  let asked = 0;
  (s.ports as SocialOrderPorts).directions = async () => {
    asked++; return structuredClone(DIR); };
  return { s, asked: () => asked };
}

describe("campaign direction", () => {
  it("waits for the client before making anything", async () => {
    const { s, asked } = withDirections();
    const r = rig(s);
    await r.tick(); await r.tick();
    expect(s.calls.make).toBe(0);
    expect(asked()).toBe(1);
    expect(await r.keys()).toContain("direction/choose");
  });

  it("makes the pieces on the idea the client taps", async () => {
    const { s } = withDirections();
    const r = rig(s);
    await r.tick();
    act(s, { kind: "direction", piece: "direction", text: "1" });
    await r.tick();
    expect((await r.state()).direction.chosen).toBe("Ready for payday.");
    expect((await r.state()).direction.by).toBe("client");
    const kept = await r.rec.list("shown-options");
    expect(kept.map((x: any) => [x.value.shown.length, x.value.picked]))
      .toEqual([[3, "idea-1"]]);
    expect(s.calls.make).toBe(1);
  });

  it("takes their own words as the direction", async () => {
    const { s } = withDirections();
    const r = rig(s);
    await r.tick();
    act(s, { kind: "direction", piece: "direction", text: "Talk to owners" });
    await r.tick();
    expect((await r.state()).direction.chosen).toBe("Talk to owners");
  });

  it("reminds once, then uses the recommended idea and says so", async () => {
    const { s } = withDirections();
    const r = rig(s);
    await r.tick();
    r.hours(25); await r.tick();
    r.hours(1); await r.tick();
    const keys = await r.keys();
    expect(keys.filter((k) => k === "direction/reminder")).toHaveLength(1);
    r.hours(30); await r.tick();
    expect((await r.state()).direction.by).toBe("silence");
    expect((await r.state()).direction.chosen).toBe("Fewer late records.");
    expect(s.calls.make).toBe(1);
  });
});

function withReader(answers: CommentRead["answers"], changes: boolean) {
  const s = stub();
  const filed: string[] = [];
  let pending: CommentRead[] = [];
  const comments: CommentPort = {
    file: async (row) => { filed.push(row.words);
      pending.push({ row: { ...row }, changesPiece: changes, answers }); },
    readAll: async () => { const out = pending; pending = []; return out; } };
  (s.ports as SocialOrderPorts).comments = comments;
  return { s, filed };
}

describe("a comment on a piece", () => {
  it("answers a question beside the piece without a revision", async () => {
    const { s, filed } = withReader(
      [{ id: "answer", vars: { answer: "We will change it." } }], false);
    const r = rig(s);
    await r.tick();
    act(s, { kind: "comment", piece: "p1", text: "Why the keys?" });
    await r.tick();
    expect(filed).toEqual(["Why the keys?"]);
    expect(s.calls.revise).toBe(0);
    const p1 = (await r.state()).pieces.find((p: any) => p.id === "p1");
    expect(p1.answers.map((x: any) => x.en)).toEqual(["We will change it."]);
  });

  it("still revises the piece when the comment asks a change", async () => {
    const { s } = withReader(
      [{ id: "wish-noted", vars: { wish: "Keep it calm." } }], true);
    const r = rig(s);
    await r.tick();
    act(s, { kind: "comment", piece: "p1", text: "Calmer please" });
    await r.tick();
    expect(s.calls.revise).toBe(1);
    expect((await r.keys()).join()).toContain("comment/");
  });
});

describe("campaign ideas that cannot be made", () => {
  it("are tried a few times, then the order goes on without them",
    async () => {
      const s = stub();
      let asked = 0;
      (s.ports as SocialOrderPorts).directions = async () => {
        asked++; throw new Error("not three directions"); };
      const r = rig(s);
      for (let i = 0; i < 6; i++) { await r.tick(); r.hours(24 * 8); }
      expect(asked).toBeLessThanOrEqual(3);
      expect(s.calls.make).toBe(1);
    });
});
