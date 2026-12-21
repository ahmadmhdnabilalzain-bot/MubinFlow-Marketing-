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
