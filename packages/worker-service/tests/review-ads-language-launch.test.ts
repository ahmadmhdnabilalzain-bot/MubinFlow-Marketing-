// Review of 5bf: an order in Arabic alone runs to the end and nothing
// of it reads an English text that was never written.
import { describe, expect, it } from "vitest";
import { MEMORY } from "../src/client-memory";
import { approved, world } from "./ads-switch-kit";
import { at, C, ORDER } from "./ads-kit";

const AR = "خبز طازج يخبز كل فجر في دبي. اطلبه اليوم.";

describe("an Arabic-only ads order", () => {
  it("launches and keeps what was delivered", async () => {
    const w = world(["meta"]);
    w.st.form = { ...w.st.form!,
      languages: ["modern-standard-arabic"] };
    const show = w.ports.preview.show;
    w.ports.preview.show = async (...a) => {
      const s = await show(...a);
      return { ...s, creatives: s.creatives.map((c) =>
        ({ ...c, text: { en: "", ar: AR } })) };
    };
    await approved(w, ["meta"]);
    await w.pass(at(4));
    const kept = await w.records.get<{ pieces: { idea: string;
      hook: string }[] }>(MEMORY, C);
    expect(kept?.pieces).toMatchObject([{ idea: AR }]);
    expect(kept!.pieces[0]!.hook).toBeTruthy();
    const order = await w.records.get<{ step: string }>("ads-order",
      `${C}/${ORDER}`);
    expect(order?.step).toBe("running");
  });
});
