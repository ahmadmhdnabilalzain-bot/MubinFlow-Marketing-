// A writer that is silent while it checks a client's edited script: the
// edit is not refused and not dropped. It waits, is checked again on the
// quiet clock, stands as one row from the third silence, is not passed by
// silence meanwhile, and is used once the writer answers.
import { describe, expect, it } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import type { ClientAct } from "../src/social-order-types";
import { monthRig, MIX1 } from "./social-month-kit";

// the store keeps each act until it is taken, oldest first
const stored = (r: ReturnType<typeof monthRig>) => {
  const acts: (ClientAct & { settled?: boolean })[] = [];
  r.ports.acts = async () => acts.filter((a) => !a.settled);
  r.ports.settle = async (_c, _o, id) => {
    acts.find((a) => a.id === id)!.settled = true;
  };
  return acts;
};

describe("a silent check of an edited script", () => {
  it("waits, one row, then the edit is used", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
    const real = r.ports.checkScript!;
    let down = true, asked = 0;
    r.ports.checkScript = async (...a) => {
      asked += 1;
      if (down) throw noAnswer("the writer gave no answer");
      return real(...a);
    };
    await r.tick();
    stored(r).push({ id: "e1", piece: "p11", kind: "script-edit",
      text: "Warm bread at dawn", at: r.now() });
    const matters = async () => (await r.rec.list<{ status: string;
      reasons: string[] }>("senior-queue")).filter((x) =>
      x.value.status === "open" && /writer/.test(x.value.reasons.join()));
    const piece = async () => (await r.state())!.pieces.find((x) =>
      x.id === "p11")!;
    for (let h = 0; h < 120; h++) { r.hours(1); await r.tick(); }
    expect(asked).toBeGreaterThan(15);
    expect(asked).toBeLessThan(30);
    expect(await matters()).toHaveLength(1);
    expect((await r.keys()).filter((k) => k.includes("words-being-read")))
      .toEqual(["p11/words-being-read/0"]);
    expect((await piece()).scripting!.status).toBe("open");
    expect(await r.keys()).not.toContain("p11/script-returned/e1");
    down = false;
    for (let h = 0; h < 7; h++) { r.hours(1); await r.tick(); }
    // words that waited are shown again before anything is made
    expect((await piece()).scripting).toMatchObject({ status: "open",
      edits: 1 });
    expect(await r.keys()).toContain("p11/script-ready-1");
    expect(r.calls.videoScripts["p11"]).toBeUndefined();
    expect(await matters()).toHaveLength(0);
  });

  it.each(["script-edit", "comment"] as const)(
    "a %s that waited is not approved by an earlier yes", async (kind) => {
      const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
      const real = r.ports.checkScript!;
      let down = true;
      r.ports.checkScript = async (...a) => {
        if (down) throw noAnswer("no answer");
        return real(...a);
      };
      const acts = stored(r);
      await r.tick();
      const piece = async () => (await r.state())!.pieces.find((x) =>
        x.id === "p11")!;
      const say = async (a: object) => {
        acts.push({ piece: "p11", at: r.now(), ...a } as never);
        r.hours(1);
        await r.tick();
      };
      await say({ id: "w1", kind, text: "Warm bread at dawn" });
      await say({ id: "a1", kind: "script-approve" });
      expect(acts.filter((a) => !a.settled)).toHaveLength(2);
      down = false;
      for (let h = 0; h < 7; h++) { r.hours(1); await r.tick(); }
      expect(acts.filter((a) => !a.settled)).toHaveLength(0);
      expect((await piece()).scripting).toMatchObject({ status: "open",
        edits: 1 });
      expect(await r.keys()).toContain("p11/script-ready-1");
      expect(r.calls.videoScripts["p11"]).toBeUndefined();
      // a yes given once the new words were shown does approve them
      await say({ id: "a2", kind: "script-approve" });
      expect((await piece()).scripting).toMatchObject({
        status: "approved", by: "client" });
    });
  it("an edit answered at once is approved as before", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
    const acts = stored(r);
    await r.tick();
    acts.push({ id: "e1", piece: "p11", kind: "script-edit",
      text: "Warm bread at dawn", at: r.now() } as never);
    r.hours(1); await r.tick();
    const p = (await r.state())!.pieces.find((x) => x.id === "p11")!;
    expect(p.scripting).toMatchObject({ status: "approved", by: "edited" });
  });
});

describe("a refused key on the check of an edit", () => {
  it("is the team's at once, as one row", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
    r.ports.checkScript = async () => {
      throw Object.assign(new Error("refused"), { account: true });
    };
    await r.tick();
    stored(r).push({ id: "e1", piece: "p11", kind: "script-edit",
      text: "Warm bread at dawn", at: r.now() });
    r.hours(1); await r.tick();
    const rows = (await r.rec.list<{ status: string; reasons: string[];
      seat?: string }>("senior-queue"))
      .filter((x) => x.value.status === "open");
    expect(rows.map((x) => x.value.reasons.join()))
      .toEqual([expect.stringContaining("was refused")]);
    // our own key is broken: not the agent whose check it was
    expect(rows[0]!.value.seat).toBe("operations-manager");
  });
});

describe("a video whose make throws", () => {
  it("keeps the reason on the piece until it is made", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
    await r.tick();
    const make = r.ports.makeVideo!;
    r.ports.makeVideo = async () => { throw new Error("no render"); };
    r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
    r.hours(2); await r.tick();
    const p9 = async () => (await r.state())!.pieces
      .find((p) => p.id === "p9")!;
    expect((await p9()).reasons).toEqual(["no render"]);
    r.ports.makeVideo = make;
    r.hours(24); await r.tick();
    expect((await p9()).scripting!.made).toBe(true);
    expect((await p9()).reasons).toBeUndefined();
  });
});
