// A writer that is silent while it checks a client's edited script: the
// edit is not refused and not dropped. It waits, is checked again on the
// quiet clock, stands as one row from the third silence, is not passed by
// silence meanwhile, and is used once the writer answers.
import { describe, expect, it } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import { monthRig, MIX1 } from "./social-month-kit";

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
    r.acts.push({ id: "e1", piece: "p11", kind: "script-edit",
      text: "Warm bread at dawn", at: "" });
    // the rig hands an act over once: the real store keeps it until taken
    const pending = r.acts.splice(0);
    r.ports.acts = async () => pending;
    const matters = async () => (await r.rec.list<{ status: string;
      reasons: string[] }>("senior-queue")).filter((x) =>
      x.value.status === "open" && /writer/.test(x.value.reasons.join()));
    const piece = async () => (await r.state())!.pieces.find((x) =>
      x.id === "p11")!;
    for (let h = 0; h < 120; h++) { r.hours(1); await r.tick(); }
    expect(asked).toBeGreaterThan(15);
    expect(asked).toBeLessThan(30);
    expect(await matters()).toHaveLength(1);
    expect((await piece()).scripting!.status).toBe("open");
    expect(await r.keys()).not.toContain("p11/script-returned/e1");
    down = false;
    for (let h = 0; h < 7; h++) { r.hours(1); await r.tick(); }
    expect(r.calls.videoScripts["p11"]).toBe("Warm bread at dawn");
    expect((await piece()).scripting).toMatchObject({ by: "edited",
      edits: 1 });
    expect(await matters()).toHaveLength(0);
  });

  it("an approval while the edit waits ends its row", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
    r.ports.checkScript = async () => { throw noAnswer("no answer"); };
    await r.tick();
    const acts = [{ id: "e1", piece: "p11", kind: "script-edit" as const,
      text: "Warm bread at dawn", at: "" }];
    r.ports.acts = async () => acts as never;
    const rows = async () => (await r.rec.list<{ status: string }>(
      "senior-queue")).filter((x) => x.value.status === "open").length;
    for (let h = 0; h < 12; h++) { r.hours(1); await r.tick(); }
    expect(await rows()).toBe(1);
    acts.splice(0, 1, { id: "a1", piece: "p11",
      kind: "script-approve" as never, text: "", at: "" });
    r.hours(1); await r.tick();
    const p = (await r.state())!.pieces.find((x) => x.id === "p11")!;
    expect(p.scripting).toMatchObject({ status: "approved", by: "client" });
    expect(p.scripting!.quiet).toBeUndefined();
    expect(await rows()).toBe(0);
  });
});
