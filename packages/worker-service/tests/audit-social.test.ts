import { describe, expect, it } from "vitest";
import { monthRig, MIX1 } from "./social-month-kit";

describe("the client's word and the made videos are never lost", () => {
  it("an approval is kept when a later step of the same tick fails",
    async () => {
      const r = monthRig({ mix: MIX1 });
      await r.tick();
      const [a, b] = (await r.state())!.pieces;
      r.acts.push({ id: "a1", piece: a!.id, kind: "approve", at: r.now() },
        { id: "a2", piece: b!.id, kind: "approve", at: r.now() });
      let calls = 0;
      r.ports.settle = async () => {
        if (++calls === 2) throw new Error("records are down"); };
      await r.tick().catch(() => undefined);
      const after = (await r.state())!.pieces.find((p) => p.id === a!.id)!;
      expect(after.status).toBe("approved");
    });

  it("a video whose check failed after it was made is checked again",
    async () => {
      let failed = false;
      let video = "";
      const r = monthRig({ mix: MIX1, plan: true, held: (p) => {
        if (p.id === video && !failed) {
          failed = true; throw new Error("the seat is down"); }
        return []; } });
      await r.tick();
      video = (await r.state())!.pieces.find((p) => p.scripting)!.id;
      r.acts.push({ id: "s1", piece: video, kind: "script-approve",
        at: r.now() });
      for (let i = 0; i < 3; i++) { await r.tick(); r.hours(1); }
      expect(failed).toBe(true);
      const p = (await r.state())!.pieces.find((x) => x.id === video)!;
      expect(p.check).toBe("passed");
      expect(r.calls.video.filter((x) => x === video)).toHaveLength(1);
    });
});
