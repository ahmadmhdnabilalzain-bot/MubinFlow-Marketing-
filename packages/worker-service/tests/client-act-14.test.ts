// The client's words on a script while its check waits for a silent
// writer: taken oldest first, none dropped. Stand-ins.
import { describe, expect, it } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import type { ClientAct } from "../src/social-order-types";
import { monthRig, MIX1 } from "./social-month-kit";

async function run(acts: ClientAct[]) {
  const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
  const real = r.ports.checkScript!;
  let down = true;
  r.ports.checkScript = async (...a) => {
    if (down) throw noAnswer("the writer gave no answer");
    return real(...a);
  };
  await r.tick();
  let pending = [...acts];
  r.ports.acts = async () => [...pending];
  r.ports.settle = async (_c, _o, id) => {
    pending = pending.filter((x) => x.id !== id);
  };
  const piece = async () => (await r.state())!.pieces.find((x) =>
    x.id === "p11")!;
  const go = async (hours: number) => {
    for (let h = 0; h < hours; h++) { r.hours(1); await r.tick(); }
  };
  await go(8);
  down = false;
  await go(14);
  return { r, piece, go, left: () => pending.map((x) => x.id) };
}
const edit: ClientAct = { id: "e1", piece: "p11", at: "",
  kind: "script-edit", text: "Warm bread at dawn" };

describe("words that follow an edit not yet checked", () => {
  it("an approval waits, and the client's words are what is approved",
    async () => {
      const w = await run([edit,
        { id: "a1", piece: "p11", at: "", kind: "script-approve" }]);
      expect((await w.piece()).scripting).toMatchObject({ by: "edited",
        text: { en: "Warm bread at dawn" } });
      expect(await w.r.keys()).toContain("p11/script-settled/a1");
      expect(w.left()).toEqual([]);
    });
  it("a comment is kept until the video is shown, then changes it",
    async () => {
      const w = await run([edit, { id: "c1", piece: "p11", at: "",
        kind: "comment", text: "brighter picture" }]);
      expect((await w.piece()).scripting).toMatchObject({ by: "edited" });
      for (let d = 0; d < 40 && w.left().length; d++) await w.go(24);
      expect(w.left()).toEqual([]);
      expect(await w.r.keys()).toContain("p11/revising");
    });
});
