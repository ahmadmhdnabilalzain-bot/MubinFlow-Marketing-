// Review of the script-first social flow (LEDGER 4xa, 4xb): a planted
// fault each, written to fail before the fix.
import { describe, expect, it } from "vitest";
import { MIX1, monthRig } from "./social-month-kit";

const rig = (o: Partial<Parameters<typeof monthRig>[0]> = {}) =>
  monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true, ...o });

describe("the 18-hour video alert", () => {
  it("is raised for a video approved whose maker keeps failing",
    async () => {
    const r = rig();
    await r.tick();
    // make the maker fail for p9 so it stays approved but not made
    r.ports.makeVideo = async () => { throw new Error("maker down"); };
    r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
    r.hours(1); await r.tick();
    r.hours(18); await r.tick();
    r.hours(5); await r.tick();
    const q = await r.rec.get<{ reasons: string[] }>("senior-queue",
      "demo-bakery/o1/p9/video-late");
    expect(q).toBeDefined();
  });
});

describe("a film refused for unprepared parts", () => {
  it("holds the piece with the parts named and asks no seat or writer",
    async () => {
    const r = rig();
    await r.tick();
    const error = "the film has no prepared list (beatSheet, story)";
    let made = 0, asked = 0;
    r.ports.makeVideo = async (_c, _o, p) => { made += +(p.id === "p9");
      return { ...p, files: ["p9.png"], film: { error,
        unprepared: true } }; };
    const senior = r.ports.senior, repair = r.ports.repair;
    r.ports.senior = async (...a) => { asked++; return senior(...a); };
    r.ports.repair = async (...a) => { asked++; return repair(...a); };
    r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
    r.hours(1); await r.tick();
    const before = asked;
    for (let i = 0; i < 4; i++) { r.hours(30); await r.tick(); }
    expect(made).toBe(1);
    expect(before).toBe(0);
    expect(asked).toBe(0);
    // the reason is on the piece and on the one row that takes an answer
    const p9 = (await r.state())!.pieces.find((p) => p.id === "p9")!;
    expect(p9.reasons).toEqual([error]);
    expect((await r.heldRow("p9")).figures).toContain(error);
  });
});
